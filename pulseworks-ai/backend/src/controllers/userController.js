const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt
  };
}

exports.getUsers = asyncHandler(async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 }).limit(100);
  res.json({ success: true, count: users.length, data: users.map(publicUser) });
});

exports.getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: "User not found" });
  res.json({ success: true, data: publicUser(user) });
});

exports.updateUser = asyncHandler(async (req, res) => {
  const allowed = ["name", "email", "role", "isActive"];
  const data = Object.fromEntries(Object.entries(req.body || {}).filter(([key]) => allowed.includes(key)));
  if (!Object.keys(data).length) {
    return res.status(400).json({ success: false, message: "Provide name, email, role or isActive" });
  }
  if (data.role && !["admin", "member"].includes(data.role)) {
    return res.status(400).json({ success: false, message: "Role must be admin or member" });
  }

  const user = await User.findByIdAndUpdate(req.params.id, data, {
    new: true,
    runValidators: true,
    context: "query"
  });
  if (!user) return res.status(404).json({ success: false, message: "User not found" });
  res.json({ success: true, message: "User updated", data: publicUser(user) });
});

exports.deleteUser = asyncHandler(async (req, res) => {
  if (req.params.id === req.user.id) {
    return res.status(400).json({ success: false, message: "You cannot delete your own admin account" });
  }
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: "User not found" });
  res.json({ success: true, message: "User deleted", data: { id: user._id } });
});
