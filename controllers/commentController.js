
import mongoose from "mongoose";
import Comment from "../models/Comment.js";
import Task from "../models/Task.js";
import Project from "../models/Project.js";

// Check whether user belongs to the project
const checkProjectAccess = (project, userId) => {
  return (
    project.owner.toString() === userId.toString() ||
    project.members.some(
      (member) => member.toString() === userId.toString()
    )
  );
};

// ADD COMMENT
export const addComment = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { message } = req.body;

    if (!mongoose.isValidObjectId(taskId)) {
      return res.status(400).json({
        message: "Invalid task ID"
      });
    }

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        message: "Comment message is required"
      });
    }

    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    const project = await Project.findById(task.project);

    if (!project || !checkProjectAccess(project, req.user._id)) {
      return res.status(403).json({
        message: "You do not have access to this task"
      });
    }

    const comment = await Comment.create({
      task: task._id,
      user: req.user._id,
      message: message.trim()
    });

    const populatedComment = await Comment.findById(comment._id)
      .populate("user", "name email");

    // REAL-TIME COMMENT EVENT
    const io = req.app.get("io");

    io?.to(`project:${project._id}`).emit("comment_created", {
      taskId: task._id.toString(),
      comment: populatedComment
    });

    res.status(201).json({
      message: "Comment added successfully",
      comment: populatedComment
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to add comment",
      error: error.message
    });
  }
};

// GET ALL COMMENTS FOR A TASK
export const getTaskComments = async (req, res) => {
  try {
    const { taskId } = req.params;

    if (!mongoose.isValidObjectId(taskId)) {
      return res.status(400).json({
        message: "Invalid task ID"
      });
    }

    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    const project = await Project.findById(task.project);

    if (!project || !checkProjectAccess(project, req.user._id)) {
      return res.status(403).json({
        message: "You do not have access to this task"
      });
    }

    const comments = await Comment.find({
      task: task._id
    })
      .populate("user", "name email")
      .sort({ createdAt: 1 });

    res.status(200).json({
      count: comments.length,
      comments
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch comments",
      error: error.message
    });
  }
};

// DELETE COMMENT
export const deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;

    if (!mongoose.isValidObjectId(commentId)) {
      return res.status(400).json({
        message: "Invalid comment ID"
      });
    }

    const comment = await Comment.findById(commentId);

    if (!comment) {
      return res.status(404).json({
        message: "Comment not found"
      });
    }

    const task = await Task.findById(comment.task);

    if (!task) {
      return res.status(404).json({
        message: "Related task not found"
      });
    }

    const project = await Project.findById(task.project);

    if (!project || !checkProjectAccess(project, req.user._id)) {
      return res.status(403).json({
        message: "You do not have access to this comment"
      });
    }

    const isCommentOwner =
      comment.user.toString() === req.user._id.toString();

    const isProjectOwner =
      project.owner.toString() === req.user._id.toString();

    if (!isCommentOwner && !isProjectOwner) {
      return res.status(403).json({
        message: "You cannot delete this comment"
      });
    }

    // SAVE IDS BEFORE DELETING
    const taskId = task._id.toString();
    const projectId = project._id.toString();
    const deletedCommentId = comment._id.toString();

    await comment.deleteOne();

    // REAL-TIME DELETE EVENT
    const io = req.app.get("io");

    io?.to(`project:${projectId}`).emit("comment_deleted", {
      taskId,
      commentId: deletedCommentId,
      projectId
    });

    res.status(200).json({
      message: "Comment deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to delete comment",
      error: error.message
    });
  }
};
