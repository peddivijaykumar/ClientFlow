
import { useEffect, useState } from "react";
import {
  Plus,
  Trash2,
  RefreshCw,
  CheckCircle,
  Clock,
  X
} from "lucide-react";

import api from "../services/api";

function Followups() {
  const [followups, setFollowups] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  const initialForm = {
    client_id: "",
    title: "",
    notes: "",
    followup_date: ""
  };

  const [form, setForm] = useState(initialForm);

  // Fetch follow-ups and clients
  const fetchData = async () => {
    try {
      setError("");

      const [followupRes, clientRes] = await Promise.all([
        api.get("/followups/"),
        api.get("/clients/")
      ]);

      setFollowups(followupRes.data);
      setClients(clientRes.data);

    } catch (err) {
      console.error(err);
      setError("Unable to load follow-ups. Check your backend connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handle form changes
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Add follow-up
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await api.post("/followups/", {
        ...form,
        client_id: Number(form.client_id),
        followup_date: new Date(form.followup_date).toISOString()
      });

      alert("Follow-up created successfully!");

      setForm(initialForm);
      setShowForm(false);

      await fetchData();

    } catch (err) {
      console.error(err);
      alert(
        err.response?.data?.detail || "Unable to create follow-up."
      );
    }
  };

  // Mark follow-up as completed
  const handleComplete = async (item) => {
    try {
      await api.put(`/followups/${item.id}`, {
        is_completed: true
      });

      await fetchData();

    } catch (err) {
      console.error(err);
      alert(
        err.response?.data?.detail || "Unable to update follow-up."
      );
    }
  };

  // Delete follow-up
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this follow-up?")) return;

    try {
      await api.delete(`/followups/${id}`);
      await fetchData();

    } catch (err) {
      console.error(err);
      alert(
        err.response?.data?.detail || "Unable to delete follow-up."
      );
    }
  };

  const getClientName = (clientId) => {
    const client = clients.find(c => c.id === clientId);
    return client ? client.name : "Unknown client";
  };

  return (
    <div className="followups-page">

      {/* HEADER */}

      <div className="page-heading">
        <div>
          <h1>Follow-up Management</h1>
          <p>Schedule and manage your client follow-up activities.</p>
        </div>

        <div className="client-actions">
          <button
            className="refresh-button"
            onClick={fetchData}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            className="primary-button"
            onClick={() => setShowForm(true)}
            disabled={clients.length === 0}
          >
            <Plus size={17} />
            Add Follow-up
          </button>
        </div>
      </div>

      {/* ADD FOLLOW-UP FORM */}

      {showForm && (
        <div className="client-form-panel">

          <div className="panel-heading">
            <div>
              <h3>Schedule Follow-up</h3>
              <p>Enter the follow-up details.</p>
            </div>

            <button
              className="close-button"
              onClick={() => setShowForm(false)}
              type="button"
            >
              <X size={19} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="client-form">

            <div className="form-grid">

              <div className="form-group">
                <label>Select Client *</label>

                <select
                  name="client_id"
                  value={form.client_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Choose a client</option>

                  {clients.map(client => (
                    <option key={client.id} value={client.id}>
                      {client.name} - {client.company || "Individual"}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Follow-up Title *</label>

                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Example: Project discussion"
                  required
                />
              </div>

              <div className="form-group">
                <label>Follow-up Date and Time *</label>

                <input
                  type="datetime-local"
                  name="followup_date"
                  value={form.followup_date}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group full-width">
                <label>Notes</label>

                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  placeholder="Add follow-up notes..."
                  rows="3"
                />
              </div>

            </div>

            <div className="form-buttons">
              <button
                type="button"
                className="cancel-button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button type="submit" className="primary-button">
                Save Follow-up
              </button>
            </div>

          </form>
        </div>
      )}

      {/* FOLLOW-UP TABLE */}

      <div className="dashboard-panel">

        <div className="panel-heading">
          <div>
            <h3>All Follow-ups</h3>
            <p>{followups.length} scheduled activities</p>
          </div>
        </div>

        {loading ? (
          <p className="dashboard-message">Loading follow-ups...</p>
        ) : error ? (
          <div className="dashboard-error">
            <p>{error}</p>
            <button onClick={fetchData}>Try again</button>
          </div>
        ) : (
          <div className="table-wrapper">

            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Activity</th>
                  <th>Client</th>
                  <th>Scheduled Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {followups.map(item => (
                  <tr key={item.id}>

                    <td>
                      <strong>{item.title}</strong>
                      <small>{item.notes || "No notes"}</small>
                    </td>

                    <td>{getClientName(item.client_id)}</td>

                    <td>
                      {new Date(item.followup_date).toLocaleString()}
                    </td>

                    <td>
                      <span className="status-badge">
                        {item.is_completed ? "Completed" : "Pending"}
                      </span>
                    </td>

                    <td>
                      <div className="table-actions">

                        {!item.is_completed && (
                          <button
                            className="icon-button"
                            title="Mark completed"
                            onClick={() => handleComplete(item)}
                          >
                            <CheckCircle size={16} />
                          </button>
                        )}

                        <button
                          className="icon-button delete-button"
                          title="Delete follow-up"
                          onClick={() => handleDelete(item.id)}
                        >
                          <Trash2 size={16} />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))}

                {followups.length === 0 && (
                  <tr>
                    <td colSpan="5" className="empty-state">
                      No follow-ups found. Schedule your first follow-up.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

          </div>
        )}

      </div>

    </div>
  );
}

export default Followups;
