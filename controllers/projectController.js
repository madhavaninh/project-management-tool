
import Project from "../models/Project.js";
import User from "../models/User.js";
import Task from "../models/Task.js";
import Comment from "../models/Comment.js";

// Check whether the logged-in user belongs to this project
const hasProjectAccess = (project, userId) => {
  return (
    project.owner.toString() === userId.toString() ||
    project.members.some(
      (member) => member.toString() === userId.toString()
    )
  );
};

// CREATE PROJECT
export const createProject = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Project name is required"
      });
    }

    const project = await Project.create({
      name: name.trim(),
      description: description || "",
      owner: req.user._id,
      members: [req.user._id]
    });

    res.status(201).json({
      message: "Project created successfully",
      project
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to create project",
      error: error.message
    });
  }
};

// GET ALL PROJECTS FOR LOGGED-IN USER
export const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      $or: [
        { owner: req.user._id },
        { members: req.user._id }
      ]
    })
      .populate("owner", "name email")
      .populate("members", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: projects.length,
      projects
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch projects",
      error: error.message
    });
  }
};

// GET ONE PROJECT
export const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId)
      .populate("owner", "name email")
      .populate("members", "name email");

    if (!project) {
      return res.status(404).json({
        message: "Project not found"
      });
    }

    const userId = req.user._id.toString();

    const isOwner = project.owner._id.toString() === userId;
    const isMember = project.members.some(
      (member) => member._id.toString() === userId
    );

    if (!isOwner && !isMember) {
      return res.status(403).json({
        message: "You do not have access to this project"
      });
    }

    res.status(200).json({ project });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch project",
      error: error.message
    });
  }
};

// UPDATE PROJECT
export const updateProject = async (req, res) => {
  try {
    const { name, description } = req.body;

    const project = await Project.findById(req.params.projectId);

    if (!project) {
      return res.status(404).json({
        message: "Project not found"
      });
    }

    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "Only the project owner can update this project"
      });
    }

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          message: "Project name cannot be empty"
        });
      }

      project.name = name.trim();
    }

    if (description !== undefined) {
      project.description = description;
    }

    await project.save();

    res.status(200).json({
      message: "Project updated successfully",
      project
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to update project",
      error: error.message
    });
  }
};

// DELETE PROJECT
export const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);

    if (!project) {
      return res.status(404).json({
        message: "Project not found"
      });
    }

    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "Only the project owner can delete this project"
      });
    }

    // Find all tasks belonging to this project
    const tasks = await Task.find({ project: project._id });
    const taskIds = tasks.map((task) => task._id);

    // Delete comments linked to those tasks
    await Comment.deleteMany({ task: { $in: taskIds } });

    // Delete project tasks
    await Task.deleteMany({ project: project._id });

    // Delete project
    await project.deleteOne();

    res.status(200).json({
      message: "Project and its tasks deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to delete project",
      error: error.message
    });
  }
};

// ADD TEAM MEMBER
export const addProjectMember = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: "Member email is required"
      });
    }

    const project = await Project.findById(req.params.projectId);

    if (!project) {
      return res.status(404).json({
        message: "Project not found"
      });
    }

    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "Only the project owner can add members"
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim()
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found. Ask them to register first."
      });
    }

    const alreadyMember = project.members.some(
      (member) => member.toString() === user._id.toString()
    );

    if (alreadyMember) {
      return res.status(400).json({
        message: "User is already a project member"
      });
    }

    project.members.push(user._id);
    await project.save();

    res.status(200).json({
      message: "Team member added successfully",
      project
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to add team member",
      error: error.message
    });
  }
};
