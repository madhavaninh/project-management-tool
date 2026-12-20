
import express from "express";

import {
  addComment,
  getTaskComments,
  deleteComment
} from "../controllers/commentController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// All comment APIs require login
router.use(protect);

// Add comment to a task
router.post("/task/:taskId", addComment);

// Get comments for a task
router.get("/task/:taskId", getTaskComments);

// Delete comment
router.delete("/:commentId", deleteComment);

export default router;
