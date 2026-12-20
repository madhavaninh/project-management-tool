
import { MoreHorizontal, Calendar } from "lucide-react";

const TaskCard = ({ task }) => {
  return (
    <div className="task-card">
      <div className="task-card-top">
        <span className={`priority ${task.priority.toLowerCase()}`}>
          {task.priority}
        </span>

        <button className="more-btn">
          <MoreHorizontal size={18} />
        </button>
      </div>

      <h4>{task.title}</h4>

      <p className="task-project">
        {task.project}
      </p>

      <div className="task-card-footer">
        <div className="task-date">
          <Calendar size={14} />
          <span>Dec 12</span>
        </div>

        <div className="member-avatar">
          {task.assignee}
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
