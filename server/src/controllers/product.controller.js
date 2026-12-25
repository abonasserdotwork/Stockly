const mongoose = require("mongoose");
const Product = require("../models/product.model.js");
const Category = require("../models/category.model.js");
const Supplier = require("../models/supplier.model.js");
const { recordInitialStock } = require("../services/stock.service.js");
const { notifyTeam } = require("../services/notification.service");

const SORTS = {
  name: { name: 1 }, "-name": { name: -1 },
  price: { price: 1 }, "-price": { price: -1 },
  quantity: { quantity: 1 }, "-quantity": { quantity: -1 },
  createdAt: { createdAt: 1 }, "-createdAt": { createdAt: -1 },
};

// Escapes regex metacharacters so user search text is matched literally.
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Sends a consistent conflict response when a product SKU is already in use.
const sendDuplicate = (res) =>
  res.status(409).json({ success: false, message: "A product with this SKU already exists." });

// Validates the route's product ID and sends a failure response when invalid.
const checkId = (req, res) => {
  if (mongoose.isValidObjectId(req.params.id)) return true;
  res.status(200).json({ success: false, message: "Invalid product id" });
  return false;
};

// Checks whether the requested category exists and reports an error if not.
const categoryExists = async (id, res) => {
  if (await Category.exists({ _id: id })) return true;
  res.status(200).json({ success: false, message: "Category not found" });
  return false;
};

const supplierExists = async (id, res) => {
  if (!id) return true;
  if (await Supplier.exists({ _id: id })) return true;
  res.status(200).json({ success: false, message: "Supplier not found" });
  return false;
};

// Only these fields can be written by create/update (quantity is create-only)
// Builds a product data object containing only allowed writable fields.
const pickFields = (body) => ({
  name: body.name,
  sku: body.sku,
  description: body.description ?? "",
  category: body.category,
  supplier: body.supplier || null,
  price: Number(body.price),
  cost: body.cost === undefined || body.cost === "" ? 0 : Number(body.cost),
  reorderLevel: body.reorderLevel === undefined || body.reorderLevel === "" ? 0 : Number(body.reorderLevel),
});

// Returns a filtered, sorted, and paginated list of products.
const getProducts = async (req, res) => {
  const { search, category, status = "active", stock, sort = "-createdAt" } = req.query;
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);

  const filter = {};
  if (status === "active") filter.isArchived = false;
  else if (status === "archived") filter.isArchived = true;

  if (search?.trim()) {
    const rx = new RegExp(escapeRegex(search.trim()), "i");
    filter.$or = [{ name: rx }, { sku: rx }];
  }
  if (category && mongoose.isValidObjectId(category)) filter.category = category;

  // Same rules as the stock badges: out = 0, low = 1..reorderLevel, in = above reorderLevel
  if (stock === "out") filter.quantity = 0;
  else if (stock === "low") filter.$expr = { $and: [{ $gt: ["$quantity", 0] }, { $lte: ["$quantity", "$reorderLevel"] }] };
  else if (stock === "in") filter.$expr = { $gt: ["$quantity", "$reorderLevel"] };

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate("category", "name")
      .populate("supplier", "name")
      .sort(SORTS[sort] ?? SORTS["-createdAt"])
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  return res.status(200).json({
    success: true,
    data: products,
    pagination: { page, limit, total, totalPages: Math.max(Math.ceil(total / limit), 1) },
  });
};

// Returns one product by ID, including its category name.
const getProduct = async (req, res) => {
  if (!checkId(req, res)) return;
  const product = await Product.findById(req.params.id)
    .populate("category", "name")
    .populate("supplier", "name");
  if (!product) return res.status(404).json({ success: false, message: "Product not found" });
  return res.status(200).json({ success: true, data: product });
};

// Creates a product after validating its category and handles duplicate SKUs.
const createProduct = async (req, res) => {
  if (!(await categoryExists(req.body.category, res))) return;
  if (!(await supplierExists(req.body.supplier, res))) return;
  try {
    const product = await Product.create({
      ...pickFields(req.body),
      quantity: Number(req.body.quantity) || 0,
      createdBy: req.user._id,
    });
    await recordInitialStock(product, req.user._id);
    await product.populate(["category", "supplier"]);

    await notifyTeam({
      type: "productActivity",
      title: "Product created",
      message: `${product.name} was added to your products.`,
    }).catch((error) => {
      console.error("Product notification error:", error.message);
    });

    if (product.quantity <= product.reorderLevel) {
      await notifyTeam({
        type: "lowStockAlerts",
        title: "Low stock alert",
        message: `${product.name} was created at or below its reorder level. Current quantity: ${product.quantity}.`,
      }).catch((error) => {
        console.error("Low-stock notification error:", error.message);
      });
    }

    return res.status(201).json({ success: true, message: "Product created", data: product });
  } catch (err) {
    if (err.code === 11000) return sendDuplicate(res);
    throw err;
  }
};

// Updates editable product fields without changing the product quantity.
const updateProduct = async (req, res) => {
  if (!checkId(req, res)) return;
  if (!(await categoryExists(req.body.category, res))) return;
  if (!(await supplierExists(req.body.supplier, res))) return;
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });

    product.set(pickFields(req.body)); // quantity is never touched here
    await product.save();

    await notifyTeam({
      type: "productActivity",
      title: "Product updated",
      message: `${product.name} was updated.`,
    }).catch((error) => {
      console.error("Product notification error:", error.message);
    });

    await product.populate(["category", "supplier"]);
    return res.status(200).json({ success: true, message: "Product updated", data: product });
  } catch (err) {
    if (err.code === 11000) return sendDuplicate(res);
    throw err;
  }
};

// Creates a handler that archives or restores a product based on the argument.
const setArchived = (archived) => async (req, res) => {
  if (!checkId(req, res)) return;
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ success: false, message: "Product not found" });

  product.isArchived = archived;
  product.archivedAt = archived ? new Date() : null;
  await product.save();
  await product.populate(["category", "supplier"]);

  await notifyTeam({
    type: "productActivity",
    title: archived ? "Product archived" : "Product restored",
    message: `${product.name} was ${archived ? "archived" : "restored"}.`,
  }).catch((error) => {
    console.error("Product notification error:", error.message);
  });

  return res.status(200).json({
    success: true,
    message: archived ? "Product archived" : "Product restored",
    data: product,
  });
};

module.exports = {
  getProducts, getProduct, createProduct, updateProduct,
  archiveProduct: setArchived(true),
  restoreProduct: setArchived(false),
};