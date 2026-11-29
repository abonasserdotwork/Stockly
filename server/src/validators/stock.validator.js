const { body } = require("express-validator");

const adjustStockValidator = [
  body("productId")
    .notEmpty().withMessage("Product is required")
    .isMongoId().withMessage("Invalid product"),
  body("change")
    .notEmpty().withMessage("Change is required")
    .isInt({ min: -1000000, max: 1000000 }).withMessage("Change must be a whole number")
    .bail()
    .custom((value) => Number(value) !== 0).withMessage("Change can't be zero"),
  body("reason")
    .trim()
    .notEmpty().withMessage("Reason is required")
    .isLength({ max: 100 }).withMessage("Reason must be at most 100 characters"),
];

module.exports = { adjustStockValidator };