
import Task from "../models/Task.js";
import Project from "../models/Project.js";
import Comment from "../models/Comment.js";

// Check project access
const checkProjectAccess = (project, userId) => {
  return (
    project.owner.toString() === userId.toString() ||
    project.members.some(
      (member) => member.toString() === userId.toString()
    )
  );
};

// CREATE TASK
export const createTask = async (req, res) => {
  try {
    const {
      title,
      description,
      projectId,
      assignedTo,
      priority,
      dueDate
    } = req.body;

    if (!title || !title.trim() || !projectId) {
      return res.status(400).json({
        message: "Task title and project ID are required"
      });
    }

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        message: "Project not found"
      });
    }

    if (!checkProjectAccess(project, req.user._id)) {
      return res.status(403).json({
        message: "You do not have access to this project"
      });
    }

    if (assignedTo) {
      const isMember = project.members.some(
        (member) => member.toString() === assignedTo
      );

      if (!isMember) {
        return res.status(400).json({
          message: "Assigned user must be a project member"
        });
      }
    }

    const task = await Task.create({
      title: title.trim(),
      description: description || "",
      project: projectId,
      assignedTo: assignedTo || null,
      createdBy: req.user._id,
      priority: priority || "medium",
      dueDate: dueDate || null
    });

    const populatedTask = await Task.findById(task._id)
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email");

    // REAL-TIME EVENT
    const io = req.app.get("io");

    io?.to(`project:${projectId}`).emit("task_created", {
      task: populatedTask
    });

    res.status(201).json({
      message: "Task created successfully",
      task: populatedTask
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to create task",
      error: error.message
    });
  }
};

// GET ALL PROJECT TASKS
export const getProjectTasks = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);

    if (!project) {
      return res.status(404).json({
        message: "Project not found"
      });
    }

    if (!checkProjectAccess(project, req.user._id)) {
      return res.status(403).json({
        message: "You do not have access to this project"
      });
    }

    const tasks = await Task.find({
      project: project._id
    })
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: tasks.length,
      tasks
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch tasks",
      error: error.message
    });
  }
};

// GET ONE TASK
export const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId)
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email");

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

    res.status(200).json({ task });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch task",
      error: error.message
    });
  }
};

// UPDATE TASK
export const updateTask = async (req, res) => {
  try {
    const {
      title,
      description,
      assignedTo,
      status,
      priority,
      dueDate
    } = req.body;

    const task = await Task.findById(req.params.taskId);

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

    const isOwner =
      project.owner.toString() === req.user._id.toString();

    const isCreator =
      task.createdBy.toString() === req.user._id.toString();

    const isAssignedUser =
      task.assignedTo &&
      task.assignedTo.toString() === req.user._id.toString();

    if (!isOwner && !isCreator && !isAssignedUser) {
      return res.status(403).json({
        message: "You cannot update this task"
      });
    }

    // Assigned user can only update status
    if (!isOwner && !isCreator) {
      if (
        title !== undefined ||
        description !== undefined ||
        assignedTo !== undefined ||
        priority !== undefined ||
        dueDate !== undefined
      ) {
        return res.status(403).json({
          message: "Assigned users can only update task status"
        });
      }
    }

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({
          message: "Task title cannot be empty"
        });
      }

      task.title = title.trim();
    }

    if (description !== undefined) {
      task.description = description;
    }

    if (status !== undefined) {
      if (!["todo", "progress", "done"].includes(status)) {
        return res.status(400).json({
          message: "Invalid task status"
        });
      }

      task.status = status;
    }

    if (priority !== undefined) {
      if (!["low", "medium", "high"].includes(priority)) {
        return res.status(400).json({
          message: "Invalid task priority"
        });
      }

      task.priority = priority;
    }

    if (assignedTo !== undefined) {
      if (assignedTo === null || assignedTo === "") {
        task.assignedTo = null;
      } else {
        const isMember = project.members.some(
          (member) => member.toString() === assignedTo
        );

        if (!isMember) {
          return res.status(400).json({
            message: "Assigned user must be a project member"
          });
        }

        task.assignedTo = assignedTo;
      }
    }

    if (dueDate !== undefined) {
      task.dueDate = dueDate || null;
    }

    await task.save();

    const populatedTask = await Task.findById(task._id)
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email");

    // REAL-TIME EVENT
    const io = req.app.get("io");

    io?.to(`project:${project._id}`).emit("task_updated", {
      task: populatedTask
    });

    res.status(200).json({
      message: "Task updated successfully",
      task: populatedTask
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to update task",
      error: error.message
    });
  }
};

// DELETE TASK
export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);

    if (!task) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    const project = await Project.findById(task.project);

    if (!project) {
      return res.status(404).json({
        message: "Project not found"
      });
    }

    const isOwner =
      project.owner.toString() === req.user._id.toString();

    const isCreator =
      task.createdBy.toString() === req.user._id.toString();

    if (!isOwner && !isCreator) {
      return res.status(403).json({
        message: "You cannot delete this task"
      });
    }

    const taskId = task._id.toString();
    const projectId = project._id.toString();

    await Comment.deleteMany({ task: task._id });
    await task.deleteOne();

    // REAL-TIME EVENT
    const io = req.app.get("io");

    io?.to(`project:${projectId}`).emit("task_deleted", {
      taskId,
      projectId
    });

    res.status(200).json({
      message: "Task deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to delete task",
      error: error.message
    });
  }
};
