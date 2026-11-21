const express = require("express");
const router = express.Router();
const {
  getProducts, getProduct, createProduct, updateProduct, archiveProduct, restoreProduct,
} = require("../controllers/product.controller.js");
const { createProductValidator, updateProductValidator } = require("../validators/product.validator.js");
const { validate } = require("../middlewares/validate.middleware.js");
const { protect } = require("../middlewares/auth.middleware.js");

router.use(protect); // contract: Products = any logged-in user

router.get("/", getProducts);
router.post("/", createProductValidator, validate, createProduct);
router.get("/:id", getProduct);
router.put("/:id", updateProductValidator, validate, updateProduct);
router.patch("/:id/archive", archiveProduct);
router.patch("/:id/restore", restoreProduct);

module.exports = router;