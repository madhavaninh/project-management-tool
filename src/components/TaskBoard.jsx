
import { useEffect, useState, useCallback } from "react";

import socket from "../services/socket";

import {
  Plus,
  CalendarDays,
  Trash2,
  Users,
  MessageCircle
} from "lucide-react";

import {
  getProjectTasks,
  createTask,
  updateTask,
  deleteTask
} from "../services/taskService";

import CreateTaskModal from "./CreateTaskModal";
import TaskComments from "./TaskComments";

const TaskBoard = ({ projects }) => {
  const [selectedProject, setSelectedProject] = useState("");
  const [tasks, setTasks] = useState([]);

  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [error, setError] = useState("");

  // Select first project automatically
  useEffect(() => {
    if (projects.length > 0 && !selectedProject) {
      setSelectedProject(projects[0]._id);
    }
  }, [projects, selectedProject]);

  // Fetch tasks
  const fetchTasks = useCallback(async () => {
    if (!selectedProject) {
      setTasks([]);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await getProjectTasks(selectedProject);

      setTasks(data || []);

    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load tasks"
      );
    } finally {
      setLoading(false);
    }
  }, [selectedProject]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Join project room and listen for real-time events
  useEffect(() => {
    if (!selectedProject) return;

    const joinProject = () => {
      socket.emit("join_project", selectedProject);
    };

    const handleTaskCreated = ({ task }) => {
      if (task.project !== selectedProject &&
          task.project?._id !== selectedProject) return;

      setTasks((previous) => {
        const exists = previous.some(
          (item) => item._id === task._id
        );

        if (exists) return previous;

        return [task, ...previous];
      });
    };

    const handleTaskUpdated = ({ task }) => {
      if (task.project !== selectedProject &&
          task.project?._id !== selectedProject) return;

      setTasks((previous) =>
        previous.map((item) =>
          item._id === task._id ? task : item
        )
      );
    };

    const handleTaskDeleted = ({ taskId, projectId }) => {
      if (projectId !== selectedProject) return;

      setTasks((previous) =>
        previous.filter((item) => item._id !== taskId)
      );

      setSelectedTask((previous) =>
        previous?._id === taskId ? null : previous
      );
    };

    const handleSocketError = (data) => {
      setError(data.message);
    };

    socket.on("connect", joinProject);

    socket.on("task_created", handleTaskCreated);
    socket.on("task_updated", handleTaskUpdated);
    socket.on("task_deleted", handleTaskDeleted);
    socket.on("socket_error", handleSocketError);

    if (socket.connected) {
      joinProject();
    }

    return () => {
      if (socket.connected) {
        socket.emit("leave_project", selectedProject);
      }

      socket.off("connect", joinProject);
      socket.off("task_created", handleTaskCreated);
      socket.off("task_updated", handleTaskUpdated);
      socket.off("task_deleted", handleTaskDeleted);
      socket.off("socket_error", handleSocketError);
    };
  }, [selectedProject]);

  // Create task
  const handleCreateTask = async (taskData) => {
    try {
      setCreating(true);
      setError("");

      const newTask = await createTask(taskData);

      // Add locally without waiting for socket event
      setTasks((previous) => {
        const exists = previous.some(
          (item) => item._id === newTask._id
        );

        return exists ? previous : [newTask, ...previous];
      });

      setShowModal(false);

    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to create task"
      );
    } finally {
      setCreating(false);
    }
  };

  // Update task status
  const handleStatusChange = async (taskId, status) => {
    try {
      setError("");

      const updatedTask = await updateTask(taskId, { status });

      setTasks((previous) =>
        previous.map((task) =>
          task._id === taskId ? updatedTask : task
        )
      );

    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update task"
      );
    }
  };

  // Delete task
  const handleDeleteTask = async (taskId) => {
    if (!window.confirm("Delete this task?")) return;

    try {
      setError("");

      await deleteTask(taskId);

      setTasks((previous) =>
        previous.filter((task) => task._id !== taskId)
      );

    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete task"
      );
    }
  };

  // Kanban columns
  const columns = [
    { status: "todo", title: "To Do", color: "todo-dot" },
    { status: "progress", title: "In Progress", color: "progress-dot" },
    { status: "done", title: "Completed", color: "done-dot" }
  ];

  return (
    <section className="section task-section">

      <div className="section-heading">
        <div>
          <h2>Task Board</h2>
          <p>Manage your project tasks in real time</p>
        </div>

        <button
          className="create-project-btn"
          onClick={() => setShowModal(true)}
          disabled={projects.length === 0}
        >
          <Plus size={18} />
          New Task
        </button>
      </div>

      {/* Project Selector */}
      <div className="task-toolbar">
        <select
          value={selectedProject}
          onChange={(e) => setSelectedProject(e.target.value)}
        >
          {projects.map((project) => (
            <option key={project._id} value={project._id}>
              {project.name}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p className="project-error">{error}</p>
      )}

      {loading ? (
        <p className="project-message">Loading tasks...</p>
      ) : (
        <div className="kanban-board">

          {columns.map((column) => {
            const columnTasks = tasks.filter(
              (task) => task.status === column.status
            );

            return (
              <div className="kanban-column" key={column.status}>

                <div className="column-heading">
                  <span className={`status-dot ${column.color}`}></span>
                  <h3>{column.title}</h3>

                  <span className="task-count">
                    {columnTasks.length}
                  </span>
                </div>

                {columnTasks.map((task) => (
                  <div className="live-task-card" key={task._id}>

                    <div className="live-task-top">
                      <span className={`priority ${task.priority}`}>
                        {task.priority}
                      </span>

                      <button
                        className="project-delete-btn"
                        onClick={() => handleDeleteTask(task._id)}
                        title="Delete task"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <h4>{task.title}</h4>

                    <p>
                      {task.description || "No description"}
                    </p>

                    <div className="assigned-member">
                      <Users size={14} />
                      <span>
                        {task.assignedTo?.name || "Unassigned"}
                      </span>
                    </div>

                    {task.dueDate && (
                      <div className="task-due-date">
                        <CalendarDays size={14} />
                        {new Date(task.dueDate).toLocaleDateString()}
                      </div>
                    )}

                    <select
                      className="task-status-select"
                      value={task.status}
                      onChange={(e) =>
                        handleStatusChange(task._id, e.target.value)
                      }
                    >
                      <option value="todo">To Do</option>
                      <option value="progress">In Progress</option>
                      <option value="done">Completed</option>
                    </select>

                    <button
                      className="task-comments-btn"
                      onClick={() => setSelectedTask(task)}
                    >
                      <MessageCircle size={15} />
                      Comments
                    </button>

                  </div>
                ))}

                {columnTasks.length === 0 && (
                  <p className="empty-column">
                    No tasks here
                  </p>
                )}

              </div>
            );
          })}

        </div>
      )}

      {/* Create Task Modal */}
      {showModal && (
        <CreateTaskModal
          projects={projects}
          onClose={() => setShowModal(false)}
          onCreate={handleCreateTask}
          loading={creating}
        />
      )}

      {/* Comments Modal */}
      {selectedTask && (
        <TaskComments
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
        />
      )}

    </section>
  );
};

export default TaskBoard;
