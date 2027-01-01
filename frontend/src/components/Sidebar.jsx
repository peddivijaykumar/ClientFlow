
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  FileText,
  BriefcaseBusiness
} from "lucide-react";

function Sidebar() {
  const menuItems = [
    {
      name: "Dashboard",
      path: "/",
      icon: LayoutDashboard
    },
    {
      name: "Clients",
      path: "/clients",
      icon: Users
    },
    {
      name: "Follow-ups",
      path: "/followups",
      icon: CalendarCheck
    },
    {
      name: "Proposals",
      path: "/proposals",
      icon: FileText
    }
  ];

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <BriefcaseBusiness size={23} />
        </div>
        <div>
          <h2>ClientFlow</h2>
          <span>BUSINESS MANAGEMENT</span>
        </div>
      </div>

      <div className="sidebar-section">
        <p className="sidebar-label">WORKSPACE</p>

        <nav>
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                className={({ isActive }) =>
                  isActive ? "nav-item active" : "nav-item"
                }
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-footer">
        <div className="profile-avatar">A</div>
        <div>
          <strong>Admin</strong>
          <span>Workspace Owner</span>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
