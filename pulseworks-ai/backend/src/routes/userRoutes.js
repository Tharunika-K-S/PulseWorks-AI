const express = require("express");
const controller = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");
const { allowRoles } = require("../middleware/authorize");

const router = express.Router();

// User administration is restricted to authenticated admins.
router.use(protect, allowRoles("admin"));
router.get("/", controller.getUsers);
router.get("/:id", controller.getUserById);
router.patch("/:id", controller.updateUser);
router.put("/:id", controller.updateUser);
router.delete("/:id", controller.deleteUser);

module.exports = router;
