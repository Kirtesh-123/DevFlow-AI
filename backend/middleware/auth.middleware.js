const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  // Step 1: Request se authorization header lena
  const authHeader = req.headers.authorization;

  // Step 2: Check karna ki Bearer token mila hai ya nahi
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Authorization token is required",
    });
  }

  // Step 3: Header se actual token nikalna
  const token = authHeader.split(" ")[1];

  try {
    // Step 4: Token verify karna
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Step 5: User ID request ke andar store karna
    req.user = {
      id: decoded.userId,
    };

    // Step 6: Next middleware ya controller par jaana
    next();
  } catch (error) {
    // Token invalid ya expired hai
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};

module.exports = authMiddleware;
