
import express from "express";

import {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  addProjectMember
} from "../controllers/projectController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// All project routes require login
router.use(protect);

router.route("/")
  .post(createProject)
  .get(getProjects);

router.route("/:projectId")
  .get(getProjectById)
  .put(updateProject)
  .delete(deleteProject);

router.post("/:projectId/members", addProjectMember);

export default router;
