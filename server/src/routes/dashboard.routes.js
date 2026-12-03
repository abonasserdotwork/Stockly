const express = require("express");
const router = express.Router();
const { getOverview } = require("../controllers/dashboard.controller.js");
const { protect } = require("../middlewares/auth.middleware.js");

router.use(protect);

router.get("/overview", getOverview);

module.exports = router;
