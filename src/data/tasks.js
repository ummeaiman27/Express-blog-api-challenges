
const tasks = [
  {
    title: "Complete API development",
    assignee: "Alice",
    priority: "high",
    status: "in-progress",
    dueDate: "2026-11-25",
    history: [
      {
        taskId: 1,
        action: "Task created",
        timestamp: "2026-11-20",
        user: "Admin"
      },
      {
        taskId: 1,
        action: "Task assigned to Alice",
        timestamp: "2026-11-21",
        user: "Admin"
      }
    ]
  },
  {
    title: "Fix login bugs",
    assignee: "Bob",
    priority: "high",
    status: "completed",
    dueDate: "2026-12-05",
    history: [
      {
        taskId: 2,
        action: "Task created",
        timestamp: "2026-11-22",
        user: "Admin"
      }
    ]
  },
  {
    title: "Write documentation",
    assignee: "Alice",
    priority: "medium",
    status: "todo",
    dueDate: "2026-12-10",
    history: [
      {
        taskId: 3,
        action: "Task created",
        timestamp: "2026-11-23",
        user: "Admin"
      }
    ]
  },
  {
    title: "Test payment API",
    assignee: "Charlie",
    priority: "high",
    status: "in-progress",
    dueDate: "2026-11-27",
    history: [
      {
        taskId: 4,
        action: "Task created",
        timestamp: "2026-11-24",
        user: "Admin"
      }
    ]
  }
];

module.exports = tasks;
