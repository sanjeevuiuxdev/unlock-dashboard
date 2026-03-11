import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import api from "../../api/client";

export default function ServiceListings() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("all");
  const [q, setQ] = useState("");
  const navigate = useNavigate();

  const fetchListings = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (status !== "all") params.append("status", status);
      if (q.trim()) params.append("q", q.trim());
      const res = await api.get(`/api/publisher/service-listings?${params}`);
      setListings(res.data?.listings || []);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to load listings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, [status]);

  const deleteListing = async (id) => {
    if (!window.confirm("Delete this service listing?")) return;
    try {
      await api.delete(`/api/publisher/service-listings/${id}`);
      toast.success("Listing deleted");
      fetchListings();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Delete failed");
    }
  };

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h2 className="mb-0">Service Listings</h2>
          <div className="text-muted">
            Submit and manage your service offerings
          </div>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => navigate("/publisher/service-listings/add")}
        >
          <i className="bi bi-plus-lg me-2" />
          Add Service
        </button>
      </div>

      {/* Filters */}
      <div className="card shadow-sm mb-3">
        <div className="card-body">
          <div className="row g-2 align-items-end">
            <div className="col-12 col-md-3">
              <label className="form-label">Approval Status</label>
              <select
                className="form-select"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="all">All</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            <div className="col-12 col-md-6">
              <label className="form-label">Search</label>
              <input
                className="form-control"
                placeholder="Search by title or company..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && fetchListings()}
              />
            </div>
            <div className="col-12 col-md-3 d-flex gap-2">
              <button
                className="btn btn-success w-100"
                onClick={fetchListings}
                disabled={loading}
              >
                Search
              </button>
              <button
                className="btn btn-outline-secondary w-100"
                onClick={() => {
                  setStatus("all");
                  setQ("");
                  setTimeout(fetchListings, 0);
                }}
                disabled={loading}
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card shadow-sm">
        <div className="card-body">
          {loading ? (
            <div>Loading...</div>
          ) : listings.length === 0 ? (
            <div className="text-center py-5">
              <i className="bi bi-briefcase display-1 text-muted" />
              <h4 className="text-muted mt-3">No service listings yet</h4>
              <button
                className="btn btn-primary mt-3"
                onClick={() => navigate("/publisher/service-listings/add")}
              >
                <i className="bi bi-plus-lg me-2" />
                Add Your First Service
              </button>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Service Title</th>
                    <th>Company</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Active</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {listings.map((l, idx) => (
                    <tr key={l._id}>
                      <td>{idx + 1}</td>
                      <td>
                        <div className="fw-semibold">{l.serviceTitle}</div>
                        <small className="text-muted">
                          {l.serviceMode} · {l.pricingModel}
                        </small>
                      </td>
                      <td>{l.companyName || "-"}</td>
                      <td>
                        <span className="badge bg-info text-dark">
                          {l.serviceCategory}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`badge ${l.approvalStatus === "approved" ? "bg-success" : l.approvalStatus === "rejected" ? "bg-danger" : "bg-warning"}`}
                        >
                          {l.approvalStatus}
                        </span>
                        {l.approvalStatus === "rejected" &&
                          l.rejectionReason && (
                            <div className="text-danger small mt-1">
                              {l.rejectionReason}
                            </div>
                          )}
                      </td>
                      <td>
                        <span
                          className={`badge ${l.isActive ? "bg-success" : "bg-secondary"}`}
                        >
                          {l.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="text-end">
                        <div className="btn-group btn-group-sm">
                          {(l.approvalStatus === "pending" ||
                            l.approvalStatus === "rejected") && (
                            <button
                              className="btn btn-outline-primary"
                              onClick={() =>
                                navigate(
                                  `/publisher/service-listings/edit/${l._id}`,
                                )
                              }
                            >
                              Edit
                            </button>
                          )}
                          <button
                            className="btn btn-outline-danger"
                            onClick={() => deleteListing(l._id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      <ToastContainer position="top-center" />
    </div>
  );
}
