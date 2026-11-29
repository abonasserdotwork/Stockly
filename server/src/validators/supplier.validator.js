const { body } = require("express-validator");

const supplierValidator = [
  body("name")
    .trim()
    .notEmpty().withMessage("Supplier name is required")
    .isLength({ min: 2, max: 100 }).withMessage("Supplier name must be 2 to 100 characters"),
  body("contactName").optional().trim().isLength({ max: 100 }),
  body("email").optional({ values: "falsy" }).trim().isEmail().withMessage("Enter a valid email")
    .isLength({ max: 150 }),
  body("phone").optional().trim().isLength({ max: 30 }),
  body("address").optional().trim().isLength({ max: 300 }),
  body("isActive").optional().isBoolean().withMessage("Status must be active or inactive"),
];

module.exports = { supplierValidator };
