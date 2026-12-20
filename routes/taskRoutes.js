
import express from "express";

import {
  createTask,
  getProjectTasks,
  getTaskById,
  updateTask,
  deleteTask
} from "../controllers/taskController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Every task API requires authentication
router.use(protect);

// Create task
router.post("/", createTask);

// Get all tasks in a project
router.get("/project/:projectId", getProjectTasks);

// Get one task
router.get("/:taskId", getTaskById);

// Update task
router.put("/:taskId", updateTask);

// Delete task
router.delete("/:taskId", deleteTask);

export default router;
