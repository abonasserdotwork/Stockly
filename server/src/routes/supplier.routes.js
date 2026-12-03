const express = require("express");
const router = express.Router();
const {
  getSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
} = require("../controllers/supplier.controller.js");
const { supplierValidator } = require("../validators/supplier.validator.js");
const { validate } = require("../middlewares/validate.middleware.js");
const { protect, adminOnly } = require("../middlewares/auth.middleware.js");

router.use(protect);

router.get("/", getSuppliers);
router.post("/", supplierValidator, validate, adminOnly, createSupplier);
router.put("/:id", supplierValidator, validate, adminOnly, updateSupplier);
router.delete("/:id", adminOnly, deleteSupplier);

module.exports = router;
