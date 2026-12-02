const express = require("express");
const controller = require("../controllers/taskController");
const upload = require("../middleware/upload");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();
router.use(protect);

router.route("/")
  .get(controller.getTasks)
  .post(upload.single("attachment"), controller.createTask);

router.route("/:id")
  .get(controller.getTaskById)
  .patch(upload.single("attachment"), controller.updateTask)
  .put(upload.single("attachment"), controller.updateTask)
  .delete(controller.deleteTask);

module.exports = router;
