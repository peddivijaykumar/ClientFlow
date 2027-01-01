
import { TrendingUp } from "lucide-react";

function StatCard({ title, value, description, icon: Icon }) {
  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <span>{title}</span>
        <div className="stat-icon">
          <Icon size={20} />
        </div>
      </div>

      <h2>{value}</h2>

      <div className="stat-description">
        <TrendingUp size={14} />
        <span>{description}</span>
      </div>
    </div>
  );
}

export default StatCard;
