const express = require("express");
const rateLimit = require("express-rate-limit");
const controller = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, message: "Too many authentication attempts. Try again later." }
});

router.post("/register", authLimiter, controller.register);
router.post("/login", authLimiter, controller.login);
router.post("/reset-password", authLimiter, controller.resetPassword);
router.post("/logout", controller.logout);
router.get("/me", protect, controller.getMe);

module.exports = router;
