const Product = require("../models/product.model.js");
const StockMovement = require("../models/stockMovement.model.js");
const { notifyTeam } = require("./notification.service");

const fail = (status, message) => Object.assign(new Error(message), { status });

// The ONE place where stock changes. Sales and cancellations will call this too.
// change > 0 adds stock, change < 0 removes it.
async function changeStock({ productId, change, type, reason = "", userId, allowArchived = false }) {
  if (!Number.isInteger(change) || change === 0) {
    throw fail(400, "Change must be a non-zero whole number");
  }

  // One atomic update: a removal only matches if enough stock is left,
  // so two people can never push stock below zero.
  const filter = { _id: productId };
  if (!allowArchived) filter.isArchived = false;
  if (change < 0) filter.quantity = { $gte: -change };

  const product = await Product.findOneAndUpdate(filter, { $inc: { quantity: change } }, { new: true });

  if (!product) {
    const existing = await Product.findById(productId).select("quantity isArchived");
    if (!existing) throw fail(404, "Product not found");
    if (existing.isArchived && !allowArchived) {
      throw fail(409, "Archived products can't be adjusted. Restore the product first.");
    }
    throw fail(409, `Only ${existing.quantity} units are available to remove.`);
  }

  try {
    const movement = await StockMovement.create({
      product: product._id,
      type,
      change,
      quantityBefore: product.quantity - change,
      quantityAfter: product.quantity,
      reason,
      createdBy: userId,
    });

    const previousQuantity = product.quantity - change;

    await notifyTeam({
      type: "stockActivity",
      title: "Stock updated",
      message: `${product.name}: ${change > 0 ? "+" : ""}${change} units. Current stock: ${product.quantity}.`,
    }).catch((error) => {
      console.error("Stock notification error:", error.message);
    });

    if (
      previousQuantity > product.reorderLevel &&
      product.quantity <= product.reorderLevel
    ) {
      await notifyTeam({
        type: "lowStockAlerts",
        title: "Low stock alert",
        message: `${product.name} has reached its reorder level. Current quantity: ${product.quantity}.`,
      }).catch((error) => {
        console.error("Low-stock notification error:", error.message);
      });
    }

    return { product, movement };
  } catch (err) {
    // Undo, so stock never changes without a history record
    await Product.updateOne({ _id: product._id }, { $inc: { quantity: -change } });
    throw err;
  }
}

// Called when a product is created with starting stock
async function recordInitialStock(product, userId) {
  if (product.quantity <= 0) return null;
  return StockMovement.create({
    product: product._id,
    type: "initial",
    change: product.quantity,
    quantityBefore: 0,
    quantityAfter: product.quantity,
    reason: "Initial stock",
    createdBy: userId,
  });
}

module.exports = { changeStock, recordInitialStock };