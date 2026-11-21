const { body } = require("express-validator");

const baseRules = [
    body("name")
        .trim()
        .notEmpty()
        .withMessage("Product name is required")
        .isLength({ min: 2, max: 120 }).withMessage("Product name must be 2 to 120 characters"),
    body("sku")
        .trim()
        .notEmpty()
        .withMessage("SKU is required")
        .isLength({ max: 40 })
        .withMessage("SKU must be at most 40 characters"),
    body("description")
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage("Description must be at most 500 characters"),
    body("category")
    .notEmpty()
    .withMessage("Category is required")
        .isMongoId()
        .withMessage("Invalid category"),
    body("supplier")
        .optional({ values: "null" })
        .isMongoId()
        .withMessage("Invalid supplier"),
    body("price")
        .notEmpty()
        .withMessage("Price is required")
        .isFloat({ min: 0 })
        .withMessage("Price must be 0 or more"),
    body("cost")
        .optional()
        .isFloat({ min: 0 })
        .withMessage("Cost must be 0 or more"),
    body("reorderLevel")
        .optional()
        .isInt({ min: 0 })
        .withMessage("Reorder level must be a whole number, 0 or more"),
];

const createProductValidator = [
    ...baseRules,
    body("quantity").optional().isInt({ min: 0 }).withMessage("Quantity must be a whole number, 0 or more"),
];

// quantity is deliberately not validated here: update ignores it
const updateProductValidator = baseRules;

module.exports = { createProductValidator, updateProductValidator };