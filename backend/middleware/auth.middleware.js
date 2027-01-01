const jwt = require("jsonwebtoken");
const User = require("../models/User");

// AUTHENTICATION
const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Authorization token is required",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Database se current user check karna
    const user = await User.findById(decoded.userId).select("-password");

    if (!user) {
      return res.status(401).json({
        message: "User not found",
      });
    }

    // Current user details request mein store karna
    req.user = {
      id: user._id,
      role: user.role,
    };

    next();
  } catch (error) {
    console.log("Authentication Error:", error.message);

    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};

// OWNER ONLY ACCESS
const ownerMiddleware = (req, res, next) => {
  if (!req.user || req.user.role !== "owner") {
    return res.status(403).json({
      message: "Owner access only",
    });
  }

  next();
};

module.exports = authMiddleware;
module.exports.ownerMiddleware = ownerMiddleware;
