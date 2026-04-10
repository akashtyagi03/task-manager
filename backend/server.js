const express = require("express");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// In-memory task storage
let tasks = [
  { id: uuidv4(), title: "Read the project brief", completed: false, createdAt: new Date().toISOString() },
  { id: uuidv4(), title: "Set up development environment", completed: true, createdAt: new Date().toISOString() },
];

// GET /tasks - Return all tasks
app.get("/tasks", (req, res) => {
  res.json({ success: true, data: tasks });
});

// POST /tasks - Create a new task
app.post("/tasks", (req, res) => {
  const { title } = req.body;

  if (!title || typeof title !== "string" || title.trim() === "") {
    return res.status(400).json({ success: false, error: "Title is required and must be a non-empty string." });
  }

  const newTask = {
    id: uuidv4(),
    title: title.trim(),
    completed: false,
    createdAt: new Date().toISOString(),
  };

  tasks.push(newTask);
  res.status(201).json({ success: true, data: newTask });
});

// PATCH /tasks/:id - Update a task (toggle completed or update title)
app.patch("/tasks/:id", (req, res) => {
  const { id } = req.params;
  const { completed, title } = req.body;

  const task = tasks.find((t) => t.id === id);
  if (!task) {
    return res.status(404).json({ success: false, error: "Task not found." });
  }

  if (typeof completed === "boolean") task.completed = completed;
  if (title !== undefined) {
    if (typeof title !== "string" || title.trim() === "") {
      return res.status(400).json({ success: false, error: "Title must be a non-empty string." });
    }
    task.title = title.trim();
  }

  res.json({ success: true, data: task });
});

// DELETE /tasks/:id - Delete a task
app.delete("/tasks/:id", (req, res) => {
  const { id } = req.params;
  const index = tasks.findIndex((t) => t.id === id);

  if (index === -1) {
    return res.status(404).json({ success: false, error: "Task not found." });
  }

  tasks.splice(index, 1);
  res.json({ success: true, message: "Task deleted." });
});

app.listen(PORT, () => {
  console.log(`Task Manager API running on http://localhost:${PORT}`);
});
