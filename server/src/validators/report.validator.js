const { query } = require("express-validator");

const dateRule = (name) =>
  query(name)
    .optional()
    .matches(/^\d{4}-\d{2}-\d{2}$/).withMessage(`${name} must look like YYYY-MM-DD`)
    .bail()
    .isISO8601({ strict: true }).withMessage(`${name} is not a valid date`);

const salesReportValidator = [
  dateRule("from"),
  dateRule("to"),
  query("page").optional().isInt({ min: 1 }).withMessage("Page must be 1 or more"),
  query("limit").optional().isInt({ min: 1, max: 100 }).withMessage("Limit must be 1 to 100"),
];

module.exports = { salesReportValidator };