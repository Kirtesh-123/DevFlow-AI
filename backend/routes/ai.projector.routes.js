const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");

const {
  generateProjectorPlan,
} = require("../controllers/ai.projector.controller");

// GENERATE AI PROJECTOR PLAN
router.post("/generate", authMiddleware, generateProjectorPlan);

module.exports = router;
