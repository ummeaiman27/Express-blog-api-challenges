
const express = require("express");
const router = express.Router();

const {
  createTask,
  getTasksByAssignee,
  getHighPriorityTasks,
  getTasksWithHistory,
  countTasksByStatus,
  getOverdueTasks
} = require("../controllers/taskController");

router.post("/", createTask);

router.get("/assignee/:assignee", getTasksByAssignee);
router.get("/high-priority", getHighPriorityTasks);
router.get("/history", getTasksWithHistory);
router.get("/status-count", countTasksByStatus);
router.get("/overdue", getOverdueTasks);

module.exports = router;
