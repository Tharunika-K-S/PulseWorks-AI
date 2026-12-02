const mongoose = require("mongoose");
const Task = require("../models/Task");
const asyncHandler = require("../utils/asyncHandler");
const uploadToCloudinary = require("../utils/uploadToCloudinary");

const allowedFields = ["title", "description", "status", "priority", "dueDate"];
const pickTaskFields = (body) =>
  Object.fromEntries(Object.entries(body || {}).filter(([key]) => allowedFields.includes(key)));

exports.createTask = asyncHandler(async (req, res) => {
  const data = pickTaskFields(req.body);
  // Ownership is always taken from the authenticated session, never from request JSON.
  data.owner = req.user._id;
  if (req.file) data.attachmentUrl = await uploadToCloudinary(req.file.buffer);

  const task = await Task.create(data);
  res.status(201).json({ success: true, message: "Task created", data: task });
});

exports.getTasks = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.user.role !== "admin") filter.owner = req.user._id;
  else if (req.query.owner && mongoose.isValidObjectId(req.query.owner)) filter.owner = req.query.owner;

  if (req.query.status && ["Pending", "In Progress", "Completed"].includes(req.query.status)) filter.status = req.query.status;
  if (req.query.priority && ["Low", "Medium", "High"].includes(req.query.priority)) filter.priority = req.query.priority;

  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
  const [tasks, total] = await Promise.all([
    Task.find(filter).populate("owner", "name email role").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Task.countDocuments(filter)
  ]);

  res.json({ success: true, data: tasks, pagination: { total, page, limit, pages: Math.ceil(total / limit) } });
});

exports.getTaskById = asyncHandler(async (req, res) => {
  const filter = { _id: req.params.id };
  if (req.user.role !== "admin") filter.owner = req.user._id;
  const task = await Task.findOne(filter).populate("owner", "name email role");
  if (!task) return res.status(404).json({ success: false, message: "Task not found" });
  res.json({ success: true, data: task });
});

exports.updateTask = asyncHandler(async (req, res) => {
  const data = pickTaskFields(req.body);
  if (req.file) data.attachmentUrl = await uploadToCloudinary(req.file.buffer);
  if (!Object.keys(data).length) {
    return res.status(400).json({ success: false, message: "Provide at least one valid task field or an attachment" });
  }

  const filter = { _id: req.params.id };
  if (req.user.role !== "admin") filter.owner = req.user._id;
  const task = await Task.findOneAndUpdate(filter, data, { new: true, runValidators: true, context: "query" })
    .populate("owner", "name email role");
  if (!task) return res.status(404).json({ success: false, message: "Task not found" });
  res.json({ success: true, message: "Task updated", data: task });
});

exports.deleteTask = asyncHandler(async (req, res) => {
  const filter = { _id: req.params.id };
  if (req.user.role !== "admin") filter.owner = req.user._id;
  const task = await Task.findOneAndDelete(filter);
  if (!task) return res.status(404).json({ success: false, message: "Task not found" });
  res.json({ success: true, message: "Task deleted", data: { id: task._id } });
});
