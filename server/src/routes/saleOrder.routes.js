const express = require("express");
const router = express.Router();
const { saleItemValidator } = require("../validators/saleOrder.validator.js");
const { validate } = require("../middlewares/validate.middleware.js");
const { protect, adminOnly } = require("../middlewares/auth.middleware.js");
const {
  createSaleOrder,
  getSaleOrders,
  cancelSaleOrder,
} = require("../controllers/saleOrder.controller.js");

router.use(protect);

router.get("/", getSaleOrders);
router.post("/", saleItemValidator, validate, createSaleOrder);
router.patch("/:id/cancel", adminOnly, cancelSaleOrder);

module.exports = router;
