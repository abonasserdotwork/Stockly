const express = require("express");
const router = express.Router();
const { adjustStock, getMovements } = require("../controllers/stock.controller.js");
const { adjustStockValidator } = require("../validators/stock.validator.js");
const { validate } = require("../middlewares/validate.middleware.js");
const { protect } = require("../middlewares/auth.middleware.js");

router.use(protect); // contract: Stock = any logged-in user'

router.post("/adjust", adjustStockValidator, validate, adjustStock);
router.get("/movements", getMovements);

module.exports = router;