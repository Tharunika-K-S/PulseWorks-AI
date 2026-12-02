const express = require("express");
const controller = require("../controllers/taskController");
const upload = require("../middleware/upload");

const router = express.Router();

router.route("/")
  .get(controller.getTasks)
  .post(upload.single("attachment"), controller.createTask);

router.route("/:id")
  .get(controller.getTaskById)
  .patch(controller.updateTask)
  .put(controller.updateTask)
  .delete(controller.deleteTask);

module.exports = router;
