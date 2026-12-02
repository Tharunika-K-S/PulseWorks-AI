const jwt = require("jsonwebtoken");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

exports.protect = asyncHandler(async (req, res, next) => {
  const token = req.cookies && req.cookies.pulseworks_token;
  if (!token) {
    return res.status(401).json({ success: false, message: "Authentication required. Please log in." });
  }
  if (!process.env.JWT_SECRET) {
    return res.status(500).json({ success: false, message: "JWT_SECRET is not configured" });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({ success: false, message: "Invalid or expired session. Please log in again." });
  }

  const user = await User.findById(decoded.sub);
  if (!user || !user.isActive) {
    return res.status(401).json({ success: false, message: "User account is unavailable" });
  }

  req.user = user;
  next();
});
