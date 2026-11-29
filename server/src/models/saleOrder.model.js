const mongoose = require("mongoose");

const saleItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true, trim: true },
    sku: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      validate: { validator: Number.isInteger, message: "Quantity must be a whole number" },
    },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const saleOrderSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, required: true, trim: true, uppercase: true },
    customerName: { type: String, trim: true, maxlength: 100, default: "" },
    customerPhone: { type: String, trim: true, maxlength: 30, default: "" },
    paymentMethod: {
      type: String,
      enum: ["cash", "card", "bank_transfer"],
      default: "cash",
    },
    items: { type: [saleItemSchema], required: true, validate: (items) => items.length > 0 },
    subtotal: { type: Number, required: true, min: 0 },
    discount: { type: Number, required: true, min: 0, default: 0 },
    total: { type: Number, required: true, min: 0 },
    paidAmount: { type: Number, required: true, min: 0, default: 0 },
    changeAmount: { type: Number, required: true, min: 0, default: 0 },
    status: { type: String, enum: ["completed", "cancelled"], default: "completed" },
    cancelledAt: { type: Date, default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

saleOrderSchema.index({ invoiceNumber: 1 }, { unique: true });
saleOrderSchema.index({ createdAt: -1 });

module.exports = mongoose.model("SaleOrder", saleOrderSchema);
