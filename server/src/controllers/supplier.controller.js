const mongoose = require("mongoose");
const Supplier = require("../models/supplier.model.js");

const checkId = (req, res) => {
  if (mongoose.isValidObjectId(req.params.id)) return true;
  res.status(400).json({ success: false, message: "Invalid supplier id" });
  return false;
};

const getSupplierCounts = async (ids) => {
  const Product = mongoose.models.Product;
  if (!Product) return new Map();

  const rows = await Product.aggregate([
    { $match: { supplier: { $in: ids } } },
    { $group: { _id: "$supplier", count: { $sum: 1 } } },
  ]);
  return new Map(rows.map((row) => [String(row._id), row.count]));
};

const withCount = (supplier, counts) => ({
  ...supplier.toJSON(),
  products_count: counts.get(String(supplier._id)) ?? 0,
});

const sendDuplicate = (res) =>
  res.status(409).json({ success: false, message: "A supplier with this name already exists." });

const getSuppliers = async (req, res) => {
  const suppliers = await Supplier.find().sort({ createdAt: -1 });
  const counts = await getSupplierCounts(suppliers.map((supplier) => supplier._id));
  res.status(200).json({
    success: true,
    data: suppliers.map((supplier) => withCount(supplier, counts)),
  });
};

const createSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.create({
      ...req.body,
      createdBy: req.user._id,
    });
    res.status(201).json({
      success: true,
      message: "Supplier created",
      data: { ...supplier.toJSON(), products_count: 0 },
    });
  } catch (err) {
    if (err.code === 11000) return sendDuplicate(res);
    throw err;
  }
};

const updateSupplier = async (req, res) => {
  if (!checkId(req, res)) return;

  try {
    const supplier = await Supplier.findById(req.params.id);
    if (!supplier) return res.status(404).json({ success: false, message: "Supplier not found" });

    ["name", "contactName", "email", "phone", "address", "isActive"].forEach((field) => {
      if (req.body[field] !== undefined) supplier[field] = req.body[field];
    });
    await supplier.save();

    const counts = await getSupplierCounts([supplier._id]);
    res.status(200).json({
      success: true,
      message: "Supplier updated",
      data: withCount(supplier, counts),
    });
  } catch (err) {
    if (err.code === 11000) return sendDuplicate(res);
    throw err;
  }
};

const deleteSupplier = async (req, res) => {
  if (!checkId(req, res)) return;

  const supplier = await Supplier.findById(req.params.id);
  if (!supplier) return res.status(404).json({ success: false, message: "Supplier not found" });

  const counts = await getSupplierCounts([supplier._id]);
  const count = counts.get(String(supplier._id)) ?? 0;
  if (count > 0) {
    return res.status(409).json({
      success: false,
      message: `"${supplier.name}" is used by ${count} products. Move or delete them first.`,
    });
  }

  await supplier.deleteOne();
  res.status(200).json({ success: true, message: "Supplier deleted" });
};

module.exports = { getSuppliers, createSupplier, updateSupplier, deleteSupplier };
