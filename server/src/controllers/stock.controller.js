const mongoose = require("mongoose");
const StockMovement = require("../models/stockMovement.model.js");
const { changeStock } = require("../services/stock.service.js");

const TYPES = StockMovement.schema.path("type").enumValues;

const adjustStock = async (req, res) => {
  const { productId, change, reason } = req.body;
  try {
    const { product, movement } = await changeStock({
      productId,
      change: Number(change),
      type: "adjustment",
      reason,
      userId: req.user._id,
    });
    await product.populate("category", "name");
    await movement.populate("product", "name sku");
    return res.status(201).json({ success: true, message: "Stock updated", data: { product, movement } });
  } catch (err) {
    if (err.status) {
      const statusCode = err.status === 400 ? 200 : err.status;
      return res.status(statusCode).json({ success: false, message: err.message });
    }
    throw err;
  }
};

const getMovements = async (req, res) => {
  const { productId, type } = req.query;
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);

  const filter = {};
  if (productId && mongoose.isValidObjectId(productId)) filter.product = productId;
  if (type && TYPES.includes(type)) filter.type = type;

  const [movements, total] = await Promise.all([
    StockMovement.find(filter)
      .populate("product", "name sku")
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    StockMovement.countDocuments(filter),
  ]);

  return res.status(200).json({
    success: true,
    data: movements,
    pagination: { page, limit, total, totalPages: Math.max(Math.ceil(total / limit), 1) },
  });
};

module.exports = { adjustStock, getMovements };