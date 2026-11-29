const mongoose = require("mongoose");

const supplierSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Supplier name is required"],
      trim: true,
      minlength: [2, "Supplier name must be at least 2 characters"],
      maxlength: [100, "Supplier name must be at most 100 characters"],
    },
    contactName: {
      type: String,
      trim: true,
      maxlength: [100, "Contact name must be at most 100 characters"],
      default: "",
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: [150, "Email must be at most 150 characters"],
      default: "",
    },
    phone: {
      type: String,
      trim: true,
      maxlength: [30, "Phone must be at most 30 characters"],
      default: "",
    },
    address: {
      type: String,
      trim: true,
      maxlength: [300, "Address must be at most 300 characters"],
      default: "",
    },
    isActive: { type: Boolean, default: true },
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

supplierSchema.index(
  { name: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } }
);

module.exports = mongoose.model("Supplier", supplierSchema);
