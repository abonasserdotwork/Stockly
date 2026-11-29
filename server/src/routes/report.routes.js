const express = require("express");
const router = express.Router();
const { getSalesReport } = require("../controllers/report.controller.js");
const { salesReportValidator } = require("../validators/report.validator.js");
const { validate } = require("../middlewares/validate.middleware.js");
const { protect } = require("../middlewares/auth.middleware.js");

router.use(protect); // contract: Reports = any logged-in user

router.get("/sales", salesReportValidator, validate, getSalesReport);

module.exports = router;