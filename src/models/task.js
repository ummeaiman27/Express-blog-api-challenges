
const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  assignee: {
    type: String,
    required: true
  },
  priority: {
    type: String,
    required: true
  },
  status: {
    type: String,
    required: true
  },
  dueDate: {
    type: String,
    required: true
  },
  history: {
    type: [
      {
        taskId: Number,
        action: String,
        timestamp: String,
        user: String
      }
    ],
    default: []
  }
});

module.exports = mongoose.model("Task", taskSchema);
