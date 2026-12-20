
import { MoreHorizontal, Folder } from "lucide-react";

const ProjectCard = ({ project }) => {
  return (
    <div className="project-card">
      <div className="project-card-top">
        <div className={`project-icon ${project.color}`}>
          <Folder size={21} />
        </div>

        <button className="more-btn">
          <MoreHorizontal size={20} />
        </button>
      </div>

      <h3>{project.name}</h3>

      <p className="project-description">
        {project.description}
      </p>

      <div className="project-progress-info">
        <span>Progress</span>
        <strong>{project.progress}%</strong>
      </div>

      <div className="progress-bar">
        <div
          className={`progress-fill ${project.color}`}
          style={{ width: `${project.progress}%` }}
        ></div>
      </div>

      <div className="project-footer">
        <div className="member-list">
          {project.members.map((member, index) => (
            <div key={index} className="member-avatar">
              {member}
            </div>
          ))}
        </div>

        <span>{project.tasks} Tasks</span>
      </div>
    </div>
  );
};

export default ProjectCard;
