const express = require("express");
const mongoose = require("mongoose");
const Task = require("../models/Task");

const router = express.Router();

function isValidTaskId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

// GET /tasks?status=all|completed|active
router.get("/", async (req, res) => {
  try {
    const { status } = req.query;
    let filter = {};
    if (status === "completed") filter.completed = true;
    if (status === "active") filter.completed = false;

    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, data: tasks });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to fetch tasks" });
  }
});

// POST /tasks
router.post("/", async (req, res) => {
  try {
    const { title } = req.body;

    if (!title || typeof title !== "string" || !title.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Title is required" });
    }

    const task = await Task.create({ title: title.trim() });
    res.status(201).json({ success: true, data: task });
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ success: false, message: err.message });
    }

    res.status(500).json({ success: false, message: "Failed to create task" });
  }
});

// PATCH /tasks/:id
router.patch("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { completed, title } = req.body;

    if (!isValidTaskId(id)) {
      return res.status(400).json({ success: false, message: "Invalid task id" });
    }

    const update = {};
    if (typeof completed === "boolean") update.completed = completed;
    if (typeof title === "string" && title.trim()) update.title = title.trim();

    if (Object.keys(update).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one field to update",
      });
    }

    const task = await Task.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    });

    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }

    res.json({ success: true, data: task });
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ success: false, message: err.message });
    }

    res.status(500).json({ success: false, message: "Failed to update task" });
  }
});

// DELETE /tasks/:id
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidTaskId(id)) {
      return res.status(400).json({ success: false, message: "Invalid task id" });
    }

    const task = await Task.findByIdAndDelete(id);

    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }

    res.json({ success: true, data: task });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to delete task" });
  }
});

module.exports = router;
