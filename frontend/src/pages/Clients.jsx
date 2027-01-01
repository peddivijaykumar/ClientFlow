
import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, RefreshCw } from "lucide-react";
import api from "../services/api";

function Clients() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const initialForm = {
    name: "",
    email: "",
    phone: "",
    company: "",
    requirements: "",
    status: "New Lead"
  };

  const [form, setForm] = useState(initialForm);

  // Fetch clients
  const fetchClients = async () => {
    try {
      setError("");
      const response = await api.get("/clients/");
      setClients(response.data);
    } catch (err) {
      console.error(err);
      setError("Unable to load clients. Check your backend connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  // Handle form input
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Open add form
  const handleAdd = () => {
    setForm(initialForm);
    setEditingId(null);
    setShowForm(true);
  };

  // Open edit form
  const handleEdit = (client) => {
    setForm({
      name: client.name || "",
      email: client.email || "",
      phone: client.phone || "",
      company: client.company || "",
      requirements: client.requirements || "",
      status: client.status || "New Lead"
    });

    setEditingId(client.id);
    setShowForm(true);
  };

  // Add or update client
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await api.put(`/clients/${editingId}`, form);
        alert("Client updated successfully!");
      } else {
        await api.post("/clients/", form);
        alert("Client added successfully!");
      }

      setShowForm(false);
      setForm(initialForm);
      setEditingId(null);

      await fetchClients();

    } catch (err) {
      console.error(err);
      alert(
        err.response?.data?.detail || "Unable to save client."
      );
    }
  };

  // Delete client
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this client?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/clients/${id}`);
      alert("Client deleted successfully!");
      await fetchClients();
    } catch (err) {
      console.error(err);
      alert(
        err.response?.data?.detail || "Unable to delete client."
      );
    }
  };

  return (
    <div className="clients-page">

      <div className="page-heading">
        <div>
          <h1>Client Management</h1>
          <p>Manage your clients and business relationships.</p>
        </div>

        <div className="client-actions">
          <button
            className="refresh-button"
            onClick={fetchClients}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            className="primary-button"
            onClick={handleAdd}
          >
            <Plus size={17} />
            Add Client
          </button>
        </div>
      </div>

      {/* CLIENT FORM */}

      {showForm && (
        <div className="client-form-panel">

          <div className="panel-heading">
            <div>
              <h3>{editingId ? "Edit Client" : "Add New Client"}</h3>
              <p>Enter the client's information below.</p>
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
                <label>Client Name *</label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter client name"
                  required
                />
              </div>

              <div className="form-group">
                <label>Email Address *</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Enter email address"
                  required
                />
              </div>

              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="text"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                />
              </div>

              <div className="form-group">
                <label>Company</label>
                <input
                  type="text"
                  name="company"
                  value={form.company}
                  onChange={handleChange}
                  placeholder="Enter company name"
                />
              </div>

              <div className="form-group">
                <label>Status</label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  <option value="New Lead">New Lead</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Won">Won</option>
                  <option value="Lost">Lost</option>
                </select>
              </div>

              <div className="form-group full-width">
                <label>Requirements</label>
                <textarea
                  name="requirements"
                  value={form.requirements}
                  onChange={handleChange}
                  placeholder="Describe client requirements..."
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
                {editingId ? "Update Client" : "Save Client"}
              </button>
            </div>

          </form>
        </div>
      )}

      {/* CLIENT TABLE */}

      <div className="dashboard-panel">

        <div className="panel-heading">
          <div>
            <h3>All Clients</h3>
            <p>{clients.length} registered clients</p>
          </div>
        </div>

        {loading ? (
          <p className="dashboard-message">Loading clients...</p>
        ) : error ? (
          <div className="dashboard-error">
            <p>{error}</p>
            <button onClick={fetchClients}>Try again</button>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="dashboard-table">

              <thead>
                <tr>
                  <th>Client</th>
                  <th>Company</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {clients.map(client => (
                  <tr key={client.id}>

                    <td>
                      <strong>{client.name}</strong>
                      <small>{client.email}</small>
                    </td>

                    <td>{client.company || "—"}</td>

                    <td>{client.phone || "—"}</td>

                    <td>
                      <span className="status-badge">
                        {client.status}
                      </span>
                    </td>

                    <td>
                      <div className="table-actions">
                        <button
                          className="icon-button"
                          title="Edit client"
                          onClick={() => handleEdit(client)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="icon-button delete-button"
                          title="Delete client"
                          onClick={() => handleDelete(client.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>

                  </tr>
                ))}

                {clients.length === 0 && (
                  <tr>
                    <td colSpan="5" className="empty-state">
                      No clients found. Add your first client.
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

export default Clients;
