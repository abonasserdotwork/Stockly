const express = require("express");
const router = express.Router();
const {
  getCategories, createCategory, updateCategory, deleteCategory,
} = require("../controllers/category.controller.js");
const { categoryValidator } = require("../validators/category.validator.js");
const { validate } = require("../middlewares/validate.middleware.js");
const { protect, adminOnly } = require("../middlewares/auth.middleware.js");

router.use(protect);

router.get("/", getCategories);
router.post("/", adminOnly, categoryValidator, validate, createCategory);
router.put("/:id", adminOnly, categoryValidator, validate, updateCategory);
router.delete("/:id", adminOnly, deleteCategory);

module.exports = router;