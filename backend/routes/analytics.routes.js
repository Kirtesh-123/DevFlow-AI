const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");

const { getAnalyticsOverview } = require("../controllers/analytics.controller");

// Protected Analytics Dashboard API
router.get("/overview", authMiddleware, getAnalyticsOverview);

module.exports = router;
