
import { useState } from "react";
import { X, FolderPlus } from "lucide-react";

const CreateProjectModal = ({ onClose, onCreate, loading }) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!name.trim()) return;

    onCreate({
      name: name.trim(),
      description: description.trim()
    });
  };

  return (
    <div className="modal-overlay">
      <div className="project-modal">

        <div className="modal-header">
          <div>
            <div className="modal-icon">
              <FolderPlus size={22} />
            </div>
            <h2>Create New Project</h2>
            <p>Start organizing your team's work.</p>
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

          <label>Project Name</label>
          <input
            type="text"
            placeholder="Enter project name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <label>Description</label>
          <textarea
            placeholder="Describe your project..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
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
              disabled={loading}
            >
              {loading ? "Creating..." : "Create Project"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default CreateProjectModal;
