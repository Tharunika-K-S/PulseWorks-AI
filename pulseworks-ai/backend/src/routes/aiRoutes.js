const express = require("express");
const rateLimit = require("express-rate-limit");
const { protect } = require("../middleware/authMiddleware");
const { summarizeTask } = require("../controllers/aiController");

const router = express.Router();

const summarizeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many AI summary requests. Please try again in 15 minutes."
  }
});

router.post("/tasks/:id/summarize", protect, summarizeLimiter, summarizeTask);

module.exports = router;
