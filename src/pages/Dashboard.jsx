
import { useEffect, useState } from "react";

import {
  FolderKanban,
  CheckCircle2,
  Clock3,
  Users,
  LogOut,
  Plus,
  Trash2
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import StatCard from "../components/StatCard";
import CreateProjectModal from "../components/CreateProjectModal";
import TaskBoard from "../components/TaskBoard";

import {
  getProjects,
  createProject,
  deleteProject
} from "../services/projectService";

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState("");

  // Fetch projects
  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getProjects();
      setProjects(data || []);

    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load projects"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // Create project
  const handleCreateProject = async (projectData) => {
    try {
      setCreating(true);
      setError("");

      const newProject = await createProject(projectData);

      setProjects((previous) => [
        newProject,
        ...previous
      ]);

      setShowModal(false);

    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to create project"
      );
    } finally {
      setCreating(false);
    }
  };

  // Delete project
  const handleDeleteProject = async (projectId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this project?"
    );

    if (!confirmDelete) return;

    try {
      await deleteProject(projectId);

      setProjects((previous) =>
        previous.filter(
          (project) => project._id !== projectId
        )
      );

    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to delete project"
      );
    }
  };

  // Logout
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Statistics
  const statistics = [
    {
      title: "Total Projects",
      value: projects.length,
      change: "Live data",
      icon: FolderKanban
    },
    {
      title: "Completed Tasks",
      value: 0,
      change: "Coming soon",
      icon: CheckCircle2
    },
    {
      title: "Pending Tasks",
      value: 0,
      change: "Coming soon",
      icon: Clock3
    },
    {
      title: "Team Members",
      value: projects.reduce(
        (total, project) =>
          total + (project.members?.length || 0),
        0
      ),
      change: "Project members",
      icon: Users
    }
  ];

  return (
    <div className="app-layout">

      <Sidebar />

      <main className="main-content">

        <Navbar />

        <div className="dashboard-content">

          {/* Welcome Section */}

          <div className="section-heading">
            <div>
              <h2>Welcome back, {user?.name}!</h2>
              <p>Here's what's happening with your projects.</p>
            </div>

            <button
              onClick={handleLogout}
              className="logout-button"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>

          {/* Statistics */}

          <section className="stats-grid">
            {statistics.map((item) => (
              <StatCard
                key={item.title}
                title={item.title}
                value={item.value}
                change={item.change}
                icon={item.icon}
              />
            ))}
          </section>

          {/* Projects Section */}

          <section className="section">

            <div className="section-heading">
              <div>
                <h2>My Projects</h2>
                <p>Manage and track your team projects</p>
              </div>

              <button
                className="create-project-btn"
                onClick={() => setShowModal(true)}
              >
                <Plus size={18} />
                New Project
              </button>
            </div>

            {error && (
              <p className="project-error">{error}</p>
            )}

            {loading ? (
              <p className="project-message">
                Loading projects...
              </p>
            ) : projects.length === 0 ? (
              <div className="empty-projects">
                <FolderKanban size={35} />
                <h3>No projects yet</h3>
                <p>Create your first project to get started.</p>

                <button
                  className="create-project-btn"
                  onClick={() => setShowModal(true)}
                >
                  <Plus size={18} />
                  Create Project
                </button>
              </div>
            ) : (
              <div className="projects-grid">

                {projects.map((project) => (
                  <div
                    className="live-project-card"
                    key={project._id}
                  >

                    <div className="live-project-top">

                      <div className="live-project-icon">
                        <FolderKanban size={22} />
                      </div>

                      <button
                        className="project-delete-btn"
                        onClick={() =>
                          handleDeleteProject(project._id)
                        }
                        title="Delete project"
                      >
                        <Trash2 size={17} />
                      </button>

                    </div>

                    <h3>{project.name}</h3>

                    <p>
                      {project.description ||
                        "No description added yet."}
                    </p>

                    <div className="project-card-footer">

                      <span>
                        <Users size={15} />
                        {project.members?.length || 0} Members
                      </span>

                      <span>
                        {project.owner?.name || "Project"}
                      </span>

                    </div>

                  </div>
                ))}

              </div>
            )}

          </section>

          {/* REAL TASK BOARD */}

          <TaskBoard projects={projects} />

        </div>

      </main>

      {/* Create Project Modal */}

      {showModal && (
        <CreateProjectModal
          onClose={() => setShowModal(false)}
          onCreate={handleCreateProject}
          loading={creating}
        />
      )}

    </div>
  );
};

export default Dashboard;
