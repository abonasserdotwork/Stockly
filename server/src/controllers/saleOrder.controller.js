const mongoose = require("mongoose");
const SaleOrder = require("../models/saleOrder.model.js");
const Product = require("../models/product.model.js");
const { changeStock } = require("../services/stock.service.js");
const { notifyTeam } = require("../services/notification.service");

const fail = (status, message) => Object.assign(new Error(message), { status });

const nextInvoiceNumber = async () => {
  const prefix = "INV";
  const latest = await SaleOrder.findOne().sort({ createdAt: -1, _id: -1 }).select("invoiceNumber");
  const latestNumber = latest ? parseInt(String(latest.invoiceNumber).replace(/\D/g, ""), 10) : 1000;
  return `${prefix}-${Number.isFinite(latestNumber) ? latestNumber + 1 : 1001}`;
};

const createSaleOrder = async (req, res) => {
  const items = req.body.items || [];
  const discount = Number(req.body.discount) || 0;
  const paidAmount = Number(req.body.paidAmount) || 0;
  const paymentMethod = req.body.paymentMethod || "cash";

  const snapshots = [];
  let subtotal = 0;

  for (const item of items) {
    if (!mongoose.isValidObjectId(item.productId)) {
      throw fail(400, "Invalid product");
    }
    const quantity = Number(item.quantity);
    if (!Number.isSafeInteger(quantity) || quantity < 1) {
      throw fail(400, "Quantity must be a whole number greater than zero");
    }
    const product = await Product.findOne({ _id: item.productId, isArchived: false });
    if (!product) throw fail(404, "One of the selected products was not found or is archived");
    if (product.quantity < quantity) {
      throw fail(409, `Only ${product.quantity} units of ${product.name} are available`);
    }

    const duplicate = snapshots.find((snapshot) => snapshot.productId === item.productId);
    if (duplicate) throw fail(400, "The same product cannot be added twice");

    const lineTotal = Number(product.price) * quantity;
    subtotal += lineTotal;
    snapshots.push({
      productId: product.id,
      name: product.name,
      sku: product.sku,
      price: product.price,
      quantity,
      lineTotal,
    });
  }

  subtotal = Math.round(subtotal * 100) / 100;
  if (discount < 0) throw fail(400, "Discount must be 0 or more");
  if (discount > subtotal) throw fail(400, "Discount cannot exceed the subtotal");
  const total = Math.round((subtotal - discount) * 100) / 100;
  if (paidAmount < total && paymentMethod === "cash") {
    throw fail(400, `Paid amount must be at least ${total.toFixed(2)}`);
  }
  const changeAmount = paymentMethod === "cash" ? Math.round((paidAmount - total) * 100) / 100 : 0;

  const invoiceNumber = await nextInvoiceNumber();
  const order = await SaleOrder.create({
    invoiceNumber,
    customerName: req.body.customerName?.trim() || "",
    customerPhone: req.body.customerPhone?.trim() || "",
    paymentMethod,
    items: snapshots.map((item) => ({
      product: item.productId,
      name: item.name,
      sku: item.sku,
      price: item.price,
      quantity: item.quantity,
      lineTotal: item.lineTotal,
    })),
    subtotal,
    discount,
    total,
    paidAmount,
    changeAmount,
    createdBy: req.user._id,
  });

  const adjusted = [];
  try {
    for (const item of snapshots) {
      await changeStock({
        productId: item.productId,
        change: -item.quantity,
        type: "sale",
        reason: `Sale ${invoiceNumber}`,
        userId: req.user._id,
      });
      adjusted.push(item);
    }
  } catch (err) {
    for (const item of adjusted.reverse()) {
      await changeStock({
        productId: item.productId,
        change: item.quantity,
        type: "sale_cancel",
        reason: `Reversal for failed sale ${invoiceNumber}`,
        userId: req.user._id,
        allowArchived: true,
      });
    }
    await SaleOrder.deleteOne({ _id: order._id });
    if (err.status) {
      const statusCode = err.status === 400 ? 200 : err.status;
      return res.status(statusCode).json({ success: false, message: err.message });
    }
    throw err;
  }

  await notifyTeam({
    type: "salesActivity",
    title: "Sale completed",
    message: `Sale ${invoiceNumber} was completed. Total: ${total.toFixed(2)}.`,
  }).catch((error) => {
    console.error("Sales notification error:", error.message);
  });

  res.status(201).json({ success: true, message: "Sale completed", data: order });
};

const getSaleOrders = async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
  const status = req.query.status;
  const search = req.query.search?.trim();
  const filter = {};
  if (status === "completed" || status === "cancelled") filter.status = status;
  if (search) {
    const escape = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const rx = new RegExp(escape, "i");
    filter.$or = [
      { invoiceNumber: rx },
      { customerName: rx },
      { customerPhone: rx },
    ];
  }

  const [orders, total] = await Promise.all([
    SaleOrder.find(filter).populate("createdBy", "name").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    SaleOrder.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: orders,
    pagination: { page, limit, total, totalPages: Math.max(Math.ceil(total / limit), 1) },
  });
};

const cancelSaleOrder = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(200).json({ success: false, message: "Invalid sale order id" });
  }
  const order = await SaleOrder.findById(req.params.id);
  if (!order) return res.status(404).json({ success: false, message: "Sale order not found" });
  if (order.status === "cancelled") {
    return res.status(409).json({ success: false, message: "This sale order is already cancelled" });
  }

  for (const item of order.items) {
    await changeStock({
      productId: item.product,
      change: item.quantity,
      type: "sale_cancel",
      reason: `Cancelled sale ${order.invoiceNumber}`,
      userId: req.user._id,
      allowArchived: true,
    });
  }

  order.status = "cancelled";
  order.cancelledAt = new Date();
  await order.save();

  await notifyTeam({
    type: "salesActivity",
    title: "Sale cancelled",
    message: `Sale ${order.invoiceNumber} was cancelled.`,
  }).catch((error) => {
    console.error("Sales notification error:", error.message);
  });

  res.status(200).json({ success: true, message: "Sale order cancelled", data: order });
};

module.exports = { createSaleOrder, getSaleOrders, cancelSaleOrder };
