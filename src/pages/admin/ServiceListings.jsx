import { useEffect, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import api from "../../api/client";

const SERVICE_CATEGORIES = [
  "IT Services",
  "Marketing",
  "Legal",
  "Finance",
  "HR & Recruitment",
  "Design",
  "Consulting",
  "Education & Training",
  "Healthcare",
  "Logistics",
  "Other",
];
const SERVICE_MODES = ["Online", "Offline", "Hybrid"];
const PRICING_MODELS = [
  "Fixed Price",
  "Hourly Rate",
  "Subscription",
  "Custom Quote",
  "Free",
];
const AVAILABILITY = [
  "Available Now",
  "Available in 1 Week",
  "Available in 1 Month",
  "Booked",
];

const defaultForm = {
  companyName: "",
  serviceTitle: "",
  serviceCategory: "IT Services",
  serviceDescription: "",
  keyDeliverables: "",
  serviceMode: "Online",
  targetAudience: "",
  pricingModel: "Custom Quote",
  priceRange: "",
  duration: "",
  technologiesUsed: "",
  contactEmail: "",
  contactNumber: "",
  websiteUrl: "",
  portfolioUrl: "",
  location: "",
  experienceYears: "",
  certifications: "",
  availability: "Available Now",
  approvalStatus: "approved",
  isActive: true,
};

export default function ServiceListingsAdmin() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("all");
  const [approvalStatus, setApprovalStatus] = useState("all");
  const [category, setCategory] = useState("");
  const [q, setQ] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [rejectId, setRejectId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [form, setForm] = useState(defaultForm);

  const fetchData = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (status !== "all") params.set("status", status);
      if (approvalStatus !== "all")
        params.set("approvalStatus", approvalStatus);
      if (category) params.set("category", category);
      if (q.trim()) params.set("q", q.trim());
      const res = await api.get(`/api/admin/service-listings?${params}`);
      setListings(res.data?.listings || []);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to load listings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [status, approvalStatus, category]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const openCreate = () => {
    setEditId(null);
    setForm(defaultForm);
    setShowModal(true);
  };

  const openEdit = (l) => {
    setEditId(l._id);
    setForm({
      companyName: l.companyName || "",
      serviceTitle: l.serviceTitle || "",
      serviceCategory: l.serviceCategory || "IT Services",
      serviceDescription: l.serviceDescription || "",
      keyDeliverables: l.keyDeliverables || "",
      serviceMode: l.serviceMode || "Online",
      targetAudience: l.targetAudience || "",
      pricingModel: l.pricingModel || "Custom Quote",
      priceRange: l.priceRange || "",
      duration: l.duration || "",
      technologiesUsed: l.technologiesUsed || "",
      contactEmail: l.contactEmail || "",
      contactNumber: l.contactNumber || "",
      websiteUrl: l.websiteUrl || "",
      portfolioUrl: l.portfolioUrl || "",
      location: l.location || "",
      experienceYears: l.experienceYears || "",
      certifications: l.certifications || "",
      availability: l.availability || "Available Now",
      approvalStatus: l.approvalStatus || "pending",
      isActive: l.isActive ?? true,
    });
    setShowModal(true);
  };

  const save = async () => {
    if (!form.companyName.trim() || !form.serviceTitle.trim())
      return toast.warn("Company name and service title are required");
    if (!form.contactEmail.trim())
      return toast.warn("Contact email is required");
    try {
      if (editId) {
        await api.patch(`/api/admin/service-listings/${editId}`, form);
        toast.success("Listing updated");
      } else {
        await api.post("/api/admin/service-listings", form);
        toast.success("Listing created");
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Save failed");
    }
  };

  const toggleActive = async (l) => {
    try {
      await api.patch(`/api/admin/service-listings/${l._id}`, {
        isActive: !l.isActive,
      });
      toast.success(!l.isActive ? "Activated" : "Deactivated");
      fetchData();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Update failed");
    }
  };

  const approve = async (id) => {
    if (!confirm("Approve this listing?")) return;
    try {
      await api.patch(`/api/admin/service-listings/${id}/approve`);
      toast.success("Listing approved");
      fetchData();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Approval failed");
    }
  };

  const openRejectModal = (id) => {
    setRejectId(id);
    setRejectionReason("");
    setShowRejectModal(true);
  };

  const rejectListing = async () => {
    if (!rejectionReason.trim())
      return toast.warn("Please provide a rejection reason");
    try {
      await api.patch(`/api/admin/service-listings/${rejectId}/reject`, {
        reason: rejectionReason,
      });
      toast.success("Listing rejected");
      setShowRejectModal(false);
      fetchData();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Rejection failed");
    }
  };

  const remove = async (id) => {
    if (!confirm("Delete this listing?")) return;
    try {
      await api.delete(`/api/admin/service-listings/${id}`);
      toast.success("Listing deleted");
      fetchData();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Delete failed");
    }
  };

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h3 className="mb-0">Service Listings</h3>
          <small className="text-muted">
            Manage service listing submissions
          </small>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          + Add Listing
        </button>
      </div>

      {/* Filters */}
      <div className="card shadow-sm mb-3">
        <div className="card-body">
          <div className="row g-2 align-items-end">
            <div className="col-md-2">
              <label className="form-label mb-1">Status</label>
              <select
                className="form-select"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="all">All</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div className="col-md-2">
              <label className="form-label mb-1">Approval</label>
              <select
                className="form-select"
                value={approvalStatus}
                onChange={(e) => setApprovalStatus(e.target.value)}
              >
                <option value="all">All</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            <div className="col-md-2">
              <label className="form-label mb-1">Category</label>
              <select
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">All Categories</option>
                {SERVICE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label mb-1">Search</label>
              <input
                className="form-control"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search by title or company"
              />
            </div>
            <div className="col-md-2 d-flex gap-2">
              <button
                className="btn btn-outline-secondary w-100"
                onClick={fetchData}
              >
                Search
              </button>
              <button
                className="btn btn-outline-dark w-100"
                onClick={() => {
                  setQ("");
                  setStatus("all");
                  setApprovalStatus("all");
                  setCategory("");
                  setTimeout(fetchData, 0);
                }}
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
            <div className="text-muted">No service listings found.</div>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Company</th>
                    <th>Service</th>
                    <th>Category</th>
                    <th>Approval</th>
                    <th>Status</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {listings.map((l, idx) => (
                    <tr key={l._id}>
                      <td>{idx + 1}</td>
                      <td>
                        <div className="fw-semibold">{l.companyName}</div>
                        <small className="text-muted">{l.serviceMode}</small>
                      </td>
                      <td>
                        <div className="fw-semibold">{l.serviceTitle}</div>
                        <small className="text-muted">{l.availability}</small>
                      </td>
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
                          <button
                            className="btn btn-outline-primary"
                            onClick={() => openEdit(l)}
                          >
                            Edit
                          </button>
                          {l.approvalStatus === "pending" && (
                            <>
                              <button
                                className="btn btn-outline-success"
                                onClick={() => approve(l._id)}
                              >
                                Approve
                              </button>
                              <button
                                className="btn btn-outline-warning"
                                onClick={() => openRejectModal(l._id)}
                              >
                                Reject
                              </button>
                            </>
                          )}
                          <button
                            className="btn btn-outline-secondary"
                            onClick={() => toggleActive(l)}
                          >
                            {l.isActive ? "Deactivate" : "Activate"}
                          </button>
                          <button
                            className="btn btn-outline-danger"
                            onClick={() => remove(l._id)}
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

      {/* Edit/Create Modal */}
      {showModal && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ background: "rgba(0,0,0,.35)", overflowY: "auto" }}
        >
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  {editId ? "Edit Service Listing" : "Add Service Listing"}
                </h5>
                <button
                  className="btn-close"
                  onClick={() => setShowModal(false)}
                />
              </div>
              <div
                className="modal-body"
                style={{ maxHeight: "70vh", overflowY: "auto" }}
              >
                <div className="row g-3">
                  <div className="col-12">
                    <h6 className="border-bottom pb-2">Company & Service</h6>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">
                      Company Name <span className="text-danger">*</span>
                    </label>
                    <input
                      className="form-control"
                      name="companyName"
                      value={form.companyName}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">
                      Service Title <span className="text-danger">*</span>
                    </label>
                    <input
                      className="form-control"
                      name="serviceTitle"
                      value={form.serviceTitle}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">
                      Category <span className="text-danger">*</span>
                    </label>
                    <select
                      className="form-select"
                      name="serviceCategory"
                      value={form.serviceCategory}
                      onChange={handleChange}
                    >
                      {SERVICE_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">
                      Mode <span className="text-danger">*</span>
                    </label>
                    <select
                      className="form-select"
                      name="serviceMode"
                      value={form.serviceMode}
                      onChange={handleChange}
                    >
                      {SERVICE_MODES.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">
                      Availability <span className="text-danger">*</span>
                    </label>
                    <select
                      className="form-select"
                      name="availability"
                      value={form.availability}
                      onChange={handleChange}
                    >
                      {AVAILABILITY.map((a) => (
                        <option key={a} value={a}>
                          {a}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-12">
                    <label className="form-label">
                      Service Description <span className="text-danger">*</span>
                    </label>
                    <textarea
                      className="form-control"
                      name="serviceDescription"
                      value={form.serviceDescription}
                      onChange={handleChange}
                      rows="3"
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label">
                      Key Deliverables <span className="text-danger">*</span>
                    </label>
                    <textarea
                      className="form-control"
                      name="keyDeliverables"
                      value={form.keyDeliverables}
                      onChange={handleChange}
                      rows="3"
                    />
                  </div>

                  <div className="col-12 mt-3">
                    <h6 className="border-bottom pb-2">Pricing & Contact</h6>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Pricing Model</label>
                    <select
                      className="form-select"
                      name="pricingModel"
                      value={form.pricingModel}
                      onChange={handleChange}
                    >
                      {PRICING_MODELS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Price Range</label>
                    <input
                      className="form-control"
                      name="priceRange"
                      value={form.priceRange}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Duration</label>
                    <input
                      className="form-control"
                      name="duration"
                      value={form.duration}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label">
                      Target Audience <span className="text-danger">*</span>
                    </label>
                    <input
                      className="form-control"
                      name="targetAudience"
                      value={form.targetAudience}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">
                      Contact Email <span className="text-danger">*</span>
                    </label>
                    <input
                      type="email"
                      className="form-control"
                      name="contactEmail"
                      value={form.contactEmail}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Contact Number</label>
                    <input
                      className="form-control"
                      name="contactNumber"
                      value={form.contactNumber}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Website URL</label>
                    <input
                      className="form-control"
                      name="websiteUrl"
                      value={form.websiteUrl}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Location</label>
                    <input
                      className="form-control"
                      name="location"
                      value={form.location}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  className="btn btn-outline-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button className="btn btn-primary" onClick={save}>
                  {editId ? "Update" : "Save"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ background: "rgba(0,0,0,.35)" }}
        >
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Reject Listing</h5>
                <button
                  className="btn-close"
                  onClick={() => setShowRejectModal(false)}
                />
              </div>
              <div className="modal-body">
                <label className="form-label">Rejection Reason</label>
                <textarea
                  className="form-control"
                  rows="3"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Provide a reason for rejection..."
                />
              </div>
              <div className="modal-footer">
                <button
                  className="btn btn-outline-secondary"
                  onClick={() => setShowRejectModal(false)}
                >
                  Cancel
                </button>
                <button className="btn btn-danger" onClick={rejectListing}>
                  Reject
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ToastContainer position="top-center" />
    </div>
  );
}
