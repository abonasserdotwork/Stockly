const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      minlength: [2, "Product name must be at least 2 characters"],
      maxlength: [120, "Product name must be at most 120 characters"],
    },
    sku: {
      type: String,
      required: [true, "SKU is required"],
      trim: true,
      uppercase: true,
      maxlength: [40, "SKU must be at most 40 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description must be at most 500 characters"],
      default: "",
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Category is required"],
    },
    supplier: { type: mongoose.Schema.Types.ObjectId, ref: "Supplier", default: null },
    price: { type: Number, required: [true, "Price is required"], min: [0, "Price cannot be negative"] },
    cost: { type: Number, default: 0, min: [0, "Cost cannot be negative"] },
    quantity: {
      type: Number,
      default: 0,
      min: [0, "Quantity cannot be negative"],
      validate: { validator: Number.isInteger, message: "Quantity must be a whole number" },
    },
    reorderLevel: {
      type: Number,
      default: 0,
      min: [0, "Reorder level cannot be negative"],
      validate: { validator: Number.isInteger, message: "Reorder level must be a whole number" },
    },
    isArchived: { type: Boolean, default: false },
    archivedAt: { type: Date, default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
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

productSchema.index({ sku: 1 }, { unique: true, collation: { locale: "en", strength: 2 } });
productSchema.index({ isArchived: 1, category: 1 });

module.exports = mongoose.model("Product", productSchema);