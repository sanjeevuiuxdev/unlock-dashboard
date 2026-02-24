import { useEffect, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import api from "../../api/client";

const INNOVATION_CATEGORIES = [
  "AI/ML",
  "Blockchain",
  "IoT",
  "Quantum Computing",
  "Biotech",
  "ClimaTech",
  "FinTech",
  "EdTech",
  "HealthTech",
  "DeepTech",
];

const PATENT_STATUS = [
  "Patent granted",
  "Patent pending",
  "Provisional patent",
  "Trade secret",
  "Open-source",
  "No protection",
];

const INNOVATION_STATUS = [
  "Commercialized",
  "Market-ready",
  "Pilot phase",
  "Research",
  "Seeking investment",
];

const PRODUCT_STATUS = ["Live", "Beta", "Coming Soon", "Prototype"];

export default function InnovationProducts() {
  const [products, setProducts] = useState([]);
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

  // Form fields
  const [formData, setFormData] = useState({
    companyName: "",
    establishedYear: "",
    brandName: "",
    productName: "",
    productLogo: "",
    innovationCategory: "AI/ML",
    technology: "",
    detailedDescription: "",
    keyFeatures: "",
    productDemoUrl: "",
    patentStatus: "Patent pending",
    targetIndustry: "",
    challengeSolved: "",
    companyInstitution: "",
    contactEmail: "",
    contactNumber: "",
    websiteUrl: "",
    innovationStatus: "Research",
    productStatus: "Prototype",
    founderName: "",
    disclosureConsent: true,
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (status !== "all") params.set("status", status);
      if (approvalStatus !== "all")
        params.set("approvalStatus", approvalStatus);
      if (category) params.set("category", category);
      if (q.trim()) params.set("q", q.trim());

      const res = await api.get(
        `/api/admin/innovation-products?${params.toString()}`,
      );
      setProducts(res.data?.products || []);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [status, approvalStatus, category]);

  const openCreate = () => {
    setEditId(null);
    setFormData({
      companyName: "",
      establishedYear: "",
      brandName: "",
      productName: "",
      productLogo: "",
      innovationCategory: "AI/ML",
      technology: "",
      detailedDescription: "",
      keyFeatures: "",
      productDemoUrl: "",
      patentStatus: "Patent pending",
      targetIndustry: "",
      challengeSolved: "",
      companyInstitution: "",
      contactEmail: "",
      contactNumber: "",
      websiteUrl: "",
      innovationStatus: "Research",
      productStatus: "Prototype",
      founderName: "",
      disclosureConsent: true,
    });
    setShowModal(true);
  };

  const openEdit = (p) => {
    setEditId(p._id);
    setFormData({
      companyName: p.companyName || "",
      establishedYear: p.establishedYear || "",
      brandName: p.brandName || "",
      productName: p.productName || "",
      productLogo: p.productLogo || "",
      innovationCategory: p.innovationCategory || "AI/ML",
      technology: p.technology || "",
      detailedDescription: p.detailedDescription || "",
      keyFeatures: p.keyFeatures || "",
      productDemoUrl: p.productDemoUrl || "",
      patentStatus: p.patentStatus || "Patent pending",
      targetIndustry: p.targetIndustry || "",
      challengeSolved: p.challengeSolved || "",
      companyInstitution: p.companyInstitution || "",
      contactEmail: p.contactEmail || "",
      contactNumber: p.contactNumber || "",
      websiteUrl: p.websiteUrl || "",
      innovationStatus: p.innovationStatus || "Research",
      productStatus: p.productStatus || "Prototype",
      founderName: p.founderName || "",
      disclosureConsent: p.disclosureConsent || false,
    });
    setShowModal(true);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const save = async () => {
    if (!formData.companyName.trim() || !formData.productName.trim()) {
      return toast.warn("Company name and product name are required");
    }
    if (!formData.contactEmail.trim()) {
      return toast.warn("Contact email is required");
    }

    try {
      if (editId) {
        await api.patch(`/api/admin/innovation-products/${editId}`, formData);
        toast.success("Product updated successfully");
      } else {
        await api.post("/api/admin/innovation-products", formData);
        toast.success("Product created successfully");
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Save failed");
    }
  };

  const toggleActive = async (p) => {
    try {
      await api.patch(`/api/admin/innovation-products/${p._id}`, {
        isActive: !p.isActive,
      });
      toast.success(!p.isActive ? "Activated" : "Deactivated");
      fetchData();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Update failed");
    }
  };

  const approve = async (id) => {
    if (!confirm("Approve this product?")) return;
    try {
      await api.patch(`/api/admin/innovation-products/${id}/approve`);
      toast.success("Product approved");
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

  const rejectProduct = async () => {
    if (!rejectionReason.trim()) {
      return toast.warn("Please provide a rejection reason");
    }
    try {
      await api.patch(`/api/admin/innovation-products/${rejectId}/reject`, {
        reason: rejectionReason,
      });
      toast.success("Product rejected");
      setShowRejectModal(false);
      fetchData();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Rejection failed");
    }
  };

  const remove = async (id) => {
    if (!confirm("Delete this product?")) return;
    try {
      await api.delete(`/api/admin/innovation-products/${id}`);
      toast.success("Product deleted");
      fetchData();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Delete failed");
    }
  };

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h3 className="mb-0">Innovation Products</h3>
          <small className="text-muted">
            Manage innovation product submissions
          </small>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          + Add Product
        </button>
      </div>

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
                {INNOVATION_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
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
                placeholder="Search by product, company, or brand"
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

      <div className="card shadow-sm">
        <div className="card-body">
          {loading ? (
            <div>Loading...</div>
          ) : products.length === 0 ? (
            <div className="text-muted">No products found.</div>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Company</th>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Approval</th>
                    <th>Status</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p, idx) => (
                    <tr key={p._id}>
                      <td>{idx + 1}</td>
                      <td>
                        <div className="fw-semibold">{p.companyName}</div>
                        <small className="text-muted">{p.brandName}</small>
                      </td>
                      <td>
                        <div className="fw-semibold">{p.productName}</div>
                        <small className="text-muted">
                          {p.innovationStatus}
                        </small>
                      </td>
                      <td>
                        <span className="badge bg-info">
                          {p.innovationCategory}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            p.approvalStatus === "approved"
                              ? "bg-success"
                              : p.approvalStatus === "rejected"
                                ? "bg-danger"
                                : "bg-warning"
                          }`}
                        >
                          {p.approvalStatus}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`badge ${p.isActive ? "bg-success" : "bg-secondary"}`}
                        >
                          {p.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="text-end">
                        <div className="btn-group btn-group-sm">
                          <button
                            className="btn btn-outline-primary"
                            onClick={() => openEdit(p)}
                          >
                            Edit
                          </button>
                          {p.approvalStatus === "pending" && (
                            <>
                              <button
                                className="btn btn-outline-success"
                                onClick={() => approve(p._id)}
                              >
                                Approve
                              </button>
                              <button
                                className="btn btn-outline-warning"
                                onClick={() => openRejectModal(p._id)}
                              >
                                Reject
                              </button>
                            </>
                          )}
                          <button
                            className="btn btn-outline-secondary"
                            onClick={() => toggleActive(p)}
                          >
                            {p.isActive ? "Deactivate" : "Activate"}
                          </button>
                          <button
                            className="btn btn-outline-danger"
                            onClick={() => remove(p._id)}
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
                  {editId
                    ? "Edit Innovation Product"
                    : "Add Innovation Product"}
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
                  {/* Company Information */}
                  <div className="col-12">
                    <h6 className="border-bottom pb-2">Company Information</h6>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">
                      Company Name <span className="text-danger">*</span>
                    </label>
                    <input
                      className="form-control"
                      name="companyName"
                      value={formData.companyName}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label">
                      Established Year <span className="text-danger">*</span>
                    </label>
                    <input
                      className="form-control"
                      name="establishedYear"
                      value={formData.establishedYear}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label">
                      Brand Name <span className="text-danger">*</span>
                    </label>
                    <input
                      className="form-control"
                      name="brandName"
                      value={formData.brandName}
                      onChange={handleChange}
                    />
                  </div>

                  {/* Product Details */}
                  <div className="col-12 mt-4">
                    <h6 className="border-bottom pb-2">Product Details</h6>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">
                      Product Name <span className="text-danger">*</span>
                    </label>
                    <input
                      className="form-control"
                      name="productName"
                      value={formData.productName}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Product Logo URL</label>
                    <input
                      className="form-control"
                      name="productLogo"
                      value={formData.productLogo}
                      onChange={handleChange}
                      placeholder="https://..."
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">
                      Innovation Category <span className="text-danger">*</span>
                    </label>
                    <select
                      className="form-select"
                      name="innovationCategory"
                      value={formData.innovationCategory}
                      onChange={handleChange}
                    >
                      {INNOVATION_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">
                      Technology <span className="text-danger">*</span>
                    </label>
                    <input
                      className="form-control"
                      name="technology"
                      value={formData.technology}
                      onChange={handleChange}
                      placeholder="e.g., Machine Learning, TensorFlow"
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label">
                      Detailed Description{" "}
                      <span className="text-danger">*</span>
                    </label>
                    <textarea
                      className="form-control"
                      name="detailedDescription"
                      value={formData.detailedDescription}
                      onChange={handleChange}
                      rows="3"
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label">
                      Key Features <span className="text-danger">*</span>
                    </label>
                    <textarea
                      className="form-control"
                      name="keyFeatures"
                      value={formData.keyFeatures}
                      onChange={handleChange}
                      rows="3"
                      placeholder="Enter bullet points or features"
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Product Demo URL</label>
                    <input
                      className="form-control"
                      name="productDemoUrl"
                      value={formData.productDemoUrl}
                      onChange={handleChange}
                      placeholder="https://youtube.com/..."
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">
                      Patent Status <span className="text-danger">*</span>
                    </label>
                    <select
                      className="form-select"
                      name="patentStatus"
                      value={formData.patentStatus}
                      onChange={handleChange}
                    >
                      {PATENT_STATUS.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Target Market */}
                  <div className="col-12 mt-4">
                    <h6 className="border-bottom pb-2">Target Market</h6>
                  </div>
                  <div className="col-12">
                    <label className="form-label">
                      Target Industry <span className="text-danger">*</span>
                    </label>
                    <input
                      className="form-control"
                      name="targetIndustry"
                      value={formData.targetIndustry}
                      onChange={handleChange}
                      placeholder="e.g., Pharmaceutical R&D, Biotech startups"
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label">
                      Challenge Solved <span className="text-danger">*</span>
                    </label>
                    <textarea
                      className="form-control"
                      name="challengeSolved"
                      value={formData.challengeSolved}
                      onChange={handleChange}
                      rows="3"
                    />
                  </div>

                  {/* Organization */}
                  <div className="col-12 mt-4">
                    <h6 className="border-bottom pb-2">
                      Organization & Contact
                    </h6>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">
                      Company/Institution <span className="text-danger">*</span>
                    </label>
                    <input
                      className="form-control"
                      name="companyInstitution"
                      value={formData.companyInstitution}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">
                      Contact Email <span className="text-danger">*</span>
                    </label>
                    <input
                      className="form-control"
                      type="email"
                      name="contactEmail"
                      value={formData.contactEmail}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Contact Number</label>
                    <input
                      className="form-control"
                      name="contactNumber"
                      value={formData.contactNumber}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Website URL</label>
                    <input
                      className="form-control"
                      name="websiteUrl"
                      value={formData.websiteUrl}
                      onChange={handleChange}
                      placeholder="https://..."
                    />
                  </div>

                  {/* Status */}
                  <div className="col-12 mt-4">
                    <h6 className="border-bottom pb-2">Status</h6>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">
                      Innovation Status <span className="text-danger">*</span>
                    </label>
                    <select
                      className="form-select"
                      name="innovationStatus"
                      value={formData.innovationStatus}
                      onChange={handleChange}
                    >
                      {INNOVATION_STATUS.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">
                      Product Status <span className="text-danger">*</span>
                    </label>
                    <select
                      className="form-select"
                      name="productStatus"
                      value={formData.productStatus}
                      onChange={handleChange}
                    >
                      {PRODUCT_STATUS.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">
                      Founder/Lead Innovator{" "}
                      <span className="text-danger">*</span>
                    </label>
                    <input
                      className="form-control"
                      name="founderName"
                      value={formData.founderName}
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

      {showRejectModal && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ background: "rgba(0,0,0,.35)" }}
        >
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Reject Product</h5>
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
                <button className="btn btn-danger" onClick={rejectProduct}>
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
