
import { useState } from "react";
import { X, ClipboardPlus } from "lucide-react";

const CreateTaskModal = ({
  onClose,
  onCreate,
  loading,
  projects
}) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [projectId, setProjectId] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");

  const selectedProject = projects.find(
    (project) => project._id === projectId
  );

  const members = selectedProject?.members || [];

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!title.trim() || !projectId) return;

    onCreate({
      title: title.trim(),
      description: description.trim(),
      projectId,
      assignedTo: assignedTo || null,
      priority,
      dueDate: dueDate || null
    });
  };

  return (
    <div className="modal-overlay">
      <div className="project-modal">

        <div className="modal-header">
          <div>
            <div className="modal-icon">
              <ClipboardPlus size={22} />
            </div>
            <h2>Create New Task</h2>
            <p>Assign work to your project team.</p>
          </div>

          <button
            type="button"
            className="modal-close"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>

          <label>Task Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter task title"
            required
          />

          <label>Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe this task"
            rows={3}
          />

          <label>Project</label>
          <select
            value={projectId}
            onChange={(e) => {
              setProjectId(e.target.value);
              setAssignedTo("");
            }}
            required
          >
            <option value="">Select project</option>

            {projects.map((project) => (
              <option key={project._id} value={project._id}>
                {project.name}
              </option>
            ))}
          </select>

          <label>Assign To</label>
          <select
            value={assignedTo}
            onChange={(e) => setAssignedTo(e.target.value)}
            disabled={!projectId}
          >
            <option value="">Unassigned</option>

            {members.map((member) => (
              <option key={member._id} value={member._id}>
                {member.name} ({member.email})
              </option>
            ))}
          </select>

          <label>Priority</label>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>

          <label>Due Date</label>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />

          <div className="modal-actions">
            <button
              type="button"
              className="modal-cancel"
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="modal-submit"
              disabled={loading || !projects.length}
            >
              {loading ? "Creating..." : "Create Task"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default CreateTaskModal;
