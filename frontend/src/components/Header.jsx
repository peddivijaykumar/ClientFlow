
import { Bell, Search } from "lucide-react";

function Header() {
  return (
    <header className="header">
      <div className="header-search">
        <Search size={18} />
        <input
          type="text"
          placeholder="Search your workspace..."
        />
      </div>

      <div className="header-actions">
        <button className="icon-button" aria-label="Notifications">
          <Bell size={19} />
        </button>

        <div className="header-user">
          <div className="profile-avatar">A</div>
          <span>Admin</span>
        </div>
      </div>
    </header>
  );
}

export default Header;
