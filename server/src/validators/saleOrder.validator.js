const { body } = require("express-validator");

const saleItemValidator = [
  body("items").isArray({ min: 1 }).withMessage("Add at least one product"),
  body("items.*.productId").isMongoId().withMessage("Invalid product"),
  body("items.*.quantity")
    .isInt({ min: 1 })
    .withMessage("Quantity must be a whole number greater than zero"),
  body("customerName").optional().trim().isLength({ max: 100 }),
  body("customerPhone").optional().trim().isLength({ max: 30 }),
  body("paymentMethod")
    .optional()
    .isIn(["cash", "card", "bank_transfer"])
    .withMessage("Invalid payment method"),
  body("discount").optional().isFloat({ min: 0 }).withMessage("Discount must be 0 or more"),
  body("paidAmount").optional().isFloat({ min: 0 }).withMessage("Paid amount must be 0 or more"),
];

module.exports = { saleItemValidator };
