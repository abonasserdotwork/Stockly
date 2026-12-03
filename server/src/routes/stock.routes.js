const express = require("express");
const router = express.Router();
const { adjustStock, getMovements } = require("../controllers/stock.controller.js");
const { adjustStockValidator } = require("../validators/stock.validator.js");
const { validate } = require("../middlewares/validate.middleware.js");
const { protect, adminOnly } = require("../middlewares/auth.middleware.js");

router.use(protect); // contract: Stock = any logged-in user'

router.get("/movements", getMovements);
router.post("/adjust", adjustStockValidator, validate, adminOnly, adjustStock);

module.exports = router;