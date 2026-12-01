
const Task = require("../models/task");

const createTask = async (req, res) => {
  try {
    const { title, assignee, priority, status, dueDate, history } = req.body;

    if (!title || !assignee || !priority || !status || !dueDate) {
      return res.status(400).json({
        success: false,
        message: "Title, assignee, priority, status and dueDate are required"
      });
    }

    const newTask = await Task.create({
      title,
      assignee,
      priority,
      status,
      dueDate,
      history
    });

    res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: newTask
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


const getTasksByAssignee = async (req, res) => {
  try {
    const { assignee } = req.params;

    const tasks = await Task.find({
      assignee: { $regex: `^${assignee}$`, $options: "i" }
    });

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


const getHighPriorityTasks = async (req, res) => {
  try {
    const tasks = await Task.find({
      priority: "high",
      status: { $ne: "completed" }
    });

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


const getTasksWithHistory = async (req, res) => {
  try {
    const tasks = await Task.find();

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


const countTasksByStatus = async (req, res) => {
  try {
    const tasks = await Task.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 }
        }
      }
    ]);

    const statusCounts = {};

    tasks.forEach(task => {
      statusCounts[task._id] = task.count;
    });

    res.status(200).json({
      success: true,
      data: statusCounts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


const getOverdueTasks = async (req, res) => {
  try {
    const today = new Date().toISOString().split("T")[0];

    const tasks = await Task.find({
      dueDate: { $lt: today }
    });

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  createTask,
  getTasksByAssignee,
  getHighPriorityTasks,
  getTasksWithHistory,
  countTasksByStatus,
  getOverdueTasks
};
