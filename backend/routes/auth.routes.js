const express = require("express");

const router = express.Router();

const {
  signup,
  login,
  ownerLogin,
  getProfile,
} = require("../controllers/auth.controller");

const authMiddleware = require("../middleware/auth.middleware");

// Signup
router.post("/signup", signup);

// Normal User Login
router.post("/login", login);

// Owner Login
router.post("/owner-login", ownerLogin);

// Protected Profile
router.get("/me", authMiddleware, getProfile);

module.exports = router;
