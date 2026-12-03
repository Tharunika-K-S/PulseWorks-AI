
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

const COOKIE_NAME = "pulseworks_token";
const TOKEN_TTL = "1d";

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 24 * 60 * 60 * 1000,
    path: "/"
  };
}

function createToken(userId) {
  if (!process.env.JWT_SECRET) {
    const error = new Error("JWT_SECRET is missing from the environment");
    error.statusCode = 500;
    throw error;
  }

  return jwt.sign(
    { sub: userId },
    process.env.JWT_SECRET,
    { expiresIn: TOKEN_TTL }
  );
}

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive
  };
}

// REGISTER
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body || {};

  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: "Name, email and password are required"
    });
  }

  if (typeof password !== "string" || password.length < 8) {
    return res.status(400).json({
      success: false,
      message: "Password must be at least 8 characters"
    });
  }

  const user = await User.create({
    name,
    email: String(email).toLowerCase().trim(),
    password,
    role: "member"
  });

  const token = createToken(user._id.toString());

  res.cookie(COOKIE_NAME, token, cookieOptions());

  res.status(201).json({
    success: true,
    message: "Registration successful",
    user: publicUser(user)
  });
});

// LOGIN
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required"
    });
  }

  const user = await User.findOne({
    email: String(email).toLowerCase().trim()
  }).select("+password");

  if (
    !user ||
    !user.isActive ||
    !user.password ||
    !(await user.comparePassword(password))
  ) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password"
    });
  }

  // Support old accounts created with role "user"
  if (user.role === "user") {
    user.role = "member";
    await user.save();
  }

  const token = createToken(user._id.toString());

  res.cookie(COOKIE_NAME, token, cookieOptions());

  res.json({
    success: true,
    message: "Login successful",
    user: publicUser(user)
  });
});

// LOGOUT
exports.logout = (req, res) => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/"
  });

  res.json({
    success: true,
    message: "Logged out successfully"
  });
};

// GET LOGGED-IN USER
exports.getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: publicUser(req.user)
  });
});

// RESET PASSWORD - LOCAL DEVELOPMENT ONLY
exports.resetPassword = asyncHandler(async (req, res) => {
  const { email, newPassword } = req.body || {};

  if (!email || !newPassword) {
    return res.status(400).json({
      success: false,
      message: "Email and new password are required"
    });
  }

  if (
    typeof newPassword !== "string" ||
    newPassword.length < 8
  ) {
    return res.status(400).json({
      success: false,
      message: "Password must be at least 8 characters"
    });
  }

  const user = await User.findOne({
    email: String(email).toLowerCase().trim()
  }).select("+password");

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found"
    });
  }

  // Fix legacy role before saving
  if (user.role === "user") {
    user.role = "member";
  }

  user.password = newPassword;

  await user.save();

  res.json({
    success: true,
    message: "Password reset successful. Please login again."
  });
});
