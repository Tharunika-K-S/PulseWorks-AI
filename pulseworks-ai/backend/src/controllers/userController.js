const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

const allowedFields = ["name", "email", "role", "isActive"];
const pickUserFields = (body) =>
  Object.fromEntries(Object.entries(body).filter(([key]) => allowedFields.includes(key)));

exports.createUser = asyncHandler(async (req, res) => {
  const user = await User.create(pickUserFields(req.body || {}));
  res.status(201).json({ success: true, message: "User created", data: user });
});

exports.getUsers = asyncHandler(async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 }).limit(100);
  res.json({ success: true, count: users.length, data: users });
});

exports.getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: "User not found" });
  res.json({ success: true, data: user });
});

exports.updateUser = asyncHandler(async (req, res) => {
  const data = pickUserFields(req.body || {});
  if (!Object.keys(data).length) {
    return res.status(400).json({ success: false, message: "Provide at least one valid user field" });
  }

  const user = await User.findByIdAndUpdate(req.params.id, data, {
    new: true,
    runValidators: true,
    context: "query"
  });
  if (!user) return res.status(404).json({ success: false, message: "User not found" });
  res.json({ success: true, message: "User updated", data: user });
});

exports.deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: "User not found" });
  res.json({ success: true, message: "User deleted", data: { id: user._id } });
});
