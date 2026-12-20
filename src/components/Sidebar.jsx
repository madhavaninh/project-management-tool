
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Users,
  Settings,
  HelpCircle,
  Plus,
  LogOut
} from "lucide-react";

const Sidebar = () => {
  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "My Projects", icon: FolderKanban },
    { name: "My Tasks", icon: CheckSquare },
    { name: "Team Members", icon: Users }
  ];

  return (
    <aside className="sidebar">
      <div className="logo">
        <div className="logo-icon">T</div>
        <h2>TaskFlow</h2>
      </div>

      <div className="workspace">
        <div className="workspace-avatar">W</div>
        <div>
          <h4>Workspace</h4>
          <p>Personal Team</p>
        </div>
      </div>

      <p className="menu-heading">MENU</p>

      <nav className="sidebar-menu">
        {menuItems.map((item, index) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              className={`menu-item ${index === 0 ? "active" : ""}`}
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      <button className="create-project-btn">
        <Plus size={18} />
        Create Project
      </button>

      <div className="sidebar-bottom">
        <button className="menu-item">
          <Settings size={19} />
          <span>Settings</span>
        </button>

        <button className="menu-item">
          <HelpCircle size={19} />
          <span>Help Center</span>
        </button>

        <div className="profile">
          <div className="profile-avatar">M</div>

          <div className="profile-info">
            <h4>Madhavan</h4>
            <p>Administrator</p>
          </div>

          <LogOut size={17} className="logout-icon" />
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
