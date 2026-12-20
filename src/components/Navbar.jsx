
import {
  Search,
  Bell,
  ChevronDown,
  Plus
} from "lucide-react";

const Navbar = () => {
  return (
    <header className="navbar">
      <div className="page-title">
        <h2>Dashboard</h2>
        <p>Welcome back! Here's your project overview.</p>
      </div>

      <div className="navbar-actions">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search anything..."
          />
          <span>⌘ K</span>
        </div>

        <button className="notification-btn">
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        <button className="new-task-btn">
          <Plus size={18} />
          New Task
        </button>
      </div>
    </header>
  );
};

export default Navbar;
