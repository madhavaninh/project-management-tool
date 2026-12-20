
import api from "./api";

// Get all projects
export const getProjects = async () => {
  const response = await api.get("/projects");
  return response.data.projects;
};

// Create a new project
export const createProject = async (projectData) => {
  const response = await api.post("/projects", projectData);
  return response.data.project;
};

// Delete a project
export const deleteProject = async (projectId) => {
  const response = await api.delete(`/projects/${projectId}`);
  return response.data;
};

export default {
  getProjects,
  createProject,
  deleteProject
};
