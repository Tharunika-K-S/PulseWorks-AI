const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Task title is required"],
      trim: true,
      minlength: [3, "Title must contain at least 3 characters"],
      maxlength: [80, "Title cannot exceed 80 characters"]
    },
    description: {
      type: String,
      required: [true, "Task description is required"],
      trim: true,
      minlength: [5, "Description must contain at least 5 characters"],
      maxlength: [500, "Description cannot exceed 500 characters"]
    },
    status: {
      type: String,
      enum: ["Pending", "In Progress", "Completed"],
      default: "Pending"
    },
    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium"
    },
    dueDate: { type: Date, default: null },
    aiSummary: {
      type: String,
      default: null,
      maxlength: [1200, "AI summary cannot exceed 1200 characters"]
    },
    aiSummaryUpdatedAt: {
      type: Date,
      default: null
    },
    attachmentUrl: {
      type: String,
      default: null,
      validate: {
        validator: (value) => value === null || /^https:\/\//i.test(value),
        message: "Attachment URL must use HTTPS"
      }
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    }
  },
  { timestamps: true, versionKey: false, strict: "throw" }
);

taskSchema.index({ status: 1, priority: 1, createdAt: -1 });
taskSchema.index({ owner: 1, createdAt: -1 });

module.exports = mongoose.model("Task", taskSchema);
