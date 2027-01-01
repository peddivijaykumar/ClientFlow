
import { useEffect, useState } from "react";
import {
  Users,
  UserPlus,
  CalendarClock,
  AlertCircle,
  RefreshCw,
  FileText
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

import api from "../services/api";
import StatCard from "../components/StatCard";

const COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ef4444"];

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [clients, setClients] = useState([]);
  const [followups, setFollowups] = useState([]);
  const [proposals, setProposals] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
    try {
      setError("");

      const [statsRes, clientsRes, followupsRes, proposalsRes] =
        await Promise.all([
          api.get("/dashboard/stats"),
          api.get("/clients/"),
          api.get("/followups/"),
          api.get("/proposals/")
        ]);

      setStats(statsRes.data);
      setClients(clientsRes.data);
      setFollowups(followupsRes.data);
      setProposals(proposalsRes.data);
    } catch (err) {
      console.error("Dashboard error:", err);
      setError("Unable to load dashboard data. Check your backend connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    const interval = setInterval(fetchDashboardData, 30000);

    return () => clearInterval(interval);
  }, []);

  const proposalChartData = [
    {
      name: "Total",
      amount: Number(stats?.total_proposal_value || 0)
    },
    {
      name: "Accepted",
      amount: Number(stats?.accepted_proposal_value || 0)
    }
  ];

  const pipelineData = [
    {
      name: "New Lead",
      value: clients.filter(
        c => c.status?.toLowerCase() === "new lead"
      ).length
    },
    {
      name: "In Progress",
      value: clients.filter(
        c => c.status?.toLowerCase() === "in progress"
      ).length
    },
    {
      name: "Won",
      value: clients.filter(
        c => c.status?.toLowerCase() === "won"
      ).length
    },
    {
      name: "Lost",
      value: clients.filter(
        c => c.status?.toLowerCase() === "lost"
      ).length
    }
  ].filter(item => item.value > 0);

  const pendingTasks = followups
    .filter(item => !item.is_completed)
    .sort(
      (a, b) =>
        new Date(a.followup_date) - new Date(b.followup_date)
    )
    .slice(0, 5);

  const formatCurrency = value =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(value || 0);

  if (loading) {
    return <div className="dashboard-message">Loading dashboard...</div>;
  }

  if (error) {
    return (
      <div className="dashboard-error">
        <AlertCircle size={22} />
        <p>{error}</p>
        <button onClick={fetchDashboardData}>Try again</button>
      </div>
    );
  }

  return (
    <div className="dashboard">

      <div className="page-heading">
        <div>
          <h1>Business Overview</h1>
          <p>Monitor your clients, opportunities and business activities.</p>
        </div>

        <button
          className="refresh-button"
          onClick={fetchDashboardData}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* KPI CARDS */}

      <div className="stats-grid">

        <StatCard
          title="Total Clients"
          value={stats.total_clients}
          description="Registered clients"
          icon={Users}
        />

        <StatCard
          title="New Leads"
          value={stats.new_leads}
          description="New opportunities"
          icon={UserPlus}
        />

        <StatCard
          title="Pending Follow-ups"
          value={stats.pending_followups}
          description="Tasks awaiting completion"
          icon={CalendarClock}
        />

        <StatCard
          title="Overdue Follow-ups"
          value={stats.overdue_followups}
          description="Require attention"
          icon={AlertCircle}
        />

      </div>

      {/* CHARTS */}

      <div className="dashboard-charts">

        <div className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>Proposal Performance</h3>
              <p>Proposal values in Indian Rupees</p>
            </div>
          </div>

          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={proposalChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip
                  formatter={value => formatCurrency(value)}
                />
                <Bar
                  dataKey="amount"
                  fill="#6366f1"
                  radius={[6, 6, 0, 0]}
                  barSize={65}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>Client Pipeline</h3>
              <p>Distribution by client status</p>
            </div>
          </div>

          <div className="chart-container">
            {pipelineData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pipelineData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    label
                  >
                    {pipelineData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>

                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-chart">
                No client pipeline data available.
              </div>
            )}
          </div>
        </div>

      </div>

      {/* LOWER SECTION */}

      <div className="dashboard-bottom">

        <div className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>Recent Clients</h3>
              <p>Your latest registered clients</p>
            </div>
          </div>

          <div className="table-wrapper">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Company</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {clients.slice(0, 5).map(client => (
                  <tr key={client.id}>
                    <td>
                      <strong>{client.name}</strong>
                      <small>{client.email}</small>
                    </td>

                    <td>{client.company || "—"}</td>

                    <td>
                      <span className="status-badge">
                        {client.status}
                      </span>
                    </td>
                  </tr>
                ))}

                {clients.length === 0 && (
                  <tr>
                    <td colSpan="3">No clients found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>Upcoming Follow-ups</h3>
              <p>Pending client activities</p>
            </div>
            <CalendarClock size={19} />
          </div>

          <div className="task-list">
            {pendingTasks.map(task => {
              const overdue =
                new Date(task.followup_date) < new Date();

              return (
                <div className="task-item" key={task.id}>
                  <div className="task-icon">
                    <FileText size={17} />
                  </div>

                  <div className="task-details">
                    <strong>{task.title}</strong>
                    <span>
                      {new Date(task.followup_date).toLocaleString()}
                    </span>
                    {overdue && (
                      <small className="overdue-label">Overdue</small>
                    )}
                  </div>
                </div>
              );
            })}

            {pendingTasks.length === 0 && (
              <p className="empty-chart">No pending follow-ups.</p>
            )}
          </div>
        </div>

      </div>

      {/* PROPOSAL SUMMARY */}

      <div className="proposal-summary">
        <div>
          <span>Total Proposal Value</span>
          <h2>{formatCurrency(stats.total_proposal_value)}</h2>
        </div>

        <div>
          <span>Accepted Proposals</span>
          <h2>{stats.accepted_proposals}</h2>
        </div>

        <div>
          <span>Accepted Proposal Value</span>
          <h2>{formatCurrency(stats.accepted_proposal_value)}</h2>
        </div>

        <div>
          <span>Total Proposals</span>
          <h2>{proposals.length}</h2>
        </div>
      </div>

    </div>
  );
}

export default Dashboard;
