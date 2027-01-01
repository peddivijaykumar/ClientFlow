
import { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  X,
  FileText
} from "lucide-react";

import api from "../services/api";

function Proposals() {
  const [proposals, setProposals] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const initialForm = {
    client_id: "",
    title: "",
    description: "",
    amount: "",
    status: "Draft"
  };

  const [form, setForm] = useState(initialForm);

  // Fetch proposals and clients
  const fetchData = async () => {
    try {
      setError("");

      const [proposalRes, clientRes] = await Promise.all([
        api.get("/proposals/"),
        api.get("/clients/")
      ]);

      setProposals(proposalRes.data);
      setClients(clientRes.data);

    } catch (err) {
      console.error(err);
      setError("Unable to load proposals. Check your backend connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handle form inputs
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
  const handleEdit = (proposal) => {
    setForm({
      client_id: String(proposal.client_id),
      title: proposal.title || "",
      description: proposal.description || "",
      amount: String(proposal.amount || ""),
      status: proposal.status || "Draft"
    });

    setEditingId(proposal.id);
    setShowForm(true);
  };

  // Create or update proposal
  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      ...form,
      client_id: Number(form.client_id),
      amount: Number(form.amount)
    };

    try {
      if (editingId) {
        await api.put(`/proposals/${editingId}`, payload);
        alert("Proposal updated successfully!");
      } else {
        await api.post("/proposals/", payload);
        alert("Proposal created successfully!");
      }

      setForm(initialForm);
      setEditingId(null);
      setShowForm(false);

      await fetchData();

    } catch (err) {
      console.error(err);
      alert(
        err.response?.data?.detail || "Unable to save proposal."
      );
    }
  };

  // Delete proposal
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this proposal?")) {
      return;
    }

    try {
      await api.delete(`/proposals/${id}`);
      alert("Proposal deleted successfully!");
      await fetchData();

    } catch (err) {
      console.error(err);
      alert(
        err.response?.data?.detail || "Unable to delete proposal."
      );
    }
  };

  // Find client name
  const getClientName = (clientId) => {
    const client = clients.find(c => c.id === clientId);
    return client ? client.name : "Unknown client";
  };

  // Currency format
  const formatCurrency = (value) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(value || 0);

  return (
    <div className="proposals-page">

      {/* HEADER */}

      <div className="page-heading">
        <div>
          <h1>Proposal Management</h1>
          <p>Create and manage business proposals for your clients.</p>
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
            onClick={handleAdd}
            disabled={clients.length === 0}
          >
            <Plus size={17} />
            Create Proposal
          </button>
        </div>
      </div>

      {/* PROPOSAL FORM */}

      {showForm && (
        <div className="client-form-panel">

          <div className="panel-heading">
            <div>
              <h3>{editingId ? "Edit Proposal" : "Create Proposal"}</h3>
              <p>Enter proposal information below.</p>
            </div>

            <button
              className="close-button"
              type="button"
              onClick={() => setShowForm(false)}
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
                      {client.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Proposal Title *</label>

                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Example: Website Development"
                  required
                />
              </div>

              <div className="form-group">
                <label>Proposal Amount (₹) *</label>

                <input
                  type="number"
                  name="amount"
                  value={form.amount}
                  onChange={handleChange}
                  placeholder="Enter amount"
                  min="0.01"
                  step="0.01"
                  required
                />
              </div>

              <div className="form-group">
                <label>Proposal Status</label>

                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  <option value="Draft">Draft</option>
                  <option value="Sent">Sent</option>
                  <option value="Accepted">Accepted</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <div className="form-group full-width">
                <label>Description</label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe the proposal..."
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
                {editingId ? "Update Proposal" : "Save Proposal"}
              </button>
            </div>

          </form>
        </div>
      )}

      {/* PROPOSAL TABLE */}

      <div className="dashboard-panel">

        <div className="panel-heading">
          <div>
            <h3>All Proposals</h3>
            <p>{proposals.length} business proposals</p>
          </div>

          <FileText size={19} />
        </div>

        {loading ? (
          <p className="dashboard-message">Loading proposals...</p>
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
                  <th>Proposal</th>
                  <th>Client</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {proposals.map(proposal => (
                  <tr key={proposal.id}>

                    <td>
                      <strong>{proposal.title}</strong>
                      <small>{proposal.description || "No description"}</small>
                    </td>

                    <td>{getClientName(proposal.client_id)}</td>

                    <td>{formatCurrency(proposal.amount)}</td>

                    <td>
                      <span className="status-badge">
                        {proposal.status}
                      </span>
                    </td>

                    <td>
                      <div className="table-actions">

                        <button
                          className="icon-button"
                          title="Edit proposal"
                          onClick={() => handleEdit(proposal)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="icon-button delete-button"
                          title="Delete proposal"
                          onClick={() => handleDelete(proposal.id)}
                        >
                          <Trash2 size={16} />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))}

                {proposals.length === 0 && (
                  <tr>
                    <td colSpan="5" className="empty-state">
                      No proposals found. Create your first proposal.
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

export default Proposals;
