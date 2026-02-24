import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import api from "../../api/client";

export default function InnovationProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("all");
  const [q, setQ] = useState("");
  const navigate = useNavigate();

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (status !== "all") params.append("status", status);
      if (q.trim()) params.append("q", q.trim());

      const res = await api.get(`/api/publisher/innovation-products?${params}`);
      setProducts(res.data?.products || []);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [status]);

  const applySearch = () => {
    fetchProducts();
  };

  const resetFilters = () => {
    setStatus("all");
    setQ("");
    setTimeout(() => {
      fetchProducts();
    }, 0);
  };

  const deleteProduct = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await api.delete(`/api/publisher/innovation-products/${id}`);
      toast.success("Product deleted");
      fetchProducts();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Delete failed");
    }
  };

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h2 className="mb-0">Innovation Products</h2>
          <div className="text-muted">
            Submit and manage your innovation products
          </div>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => navigate("/publisher/innovation-products/add")}
        >
          <i className="bi bi-plus-lg me-2" />
          Submit Product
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
                placeholder="Search by product, company, or brand..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => (e.key === "Enter" ? applySearch() : null)}
              />
            </div>

            <div className="col-12 col-md-3 d-flex gap-2">
              <button
                className="btn btn-success w-100"
                onClick={applySearch}
                disabled={loading}
              >
                Search
              </button>
              <button
                className="btn btn-outline-secondary w-100"
                onClick={resetFilters}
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
          ) : products.length === 0 ? (
            <div className="text-center py-5">
              <i className="bi bi-lightbulb display-1 text-muted" />
              <h4 className="text-muted mt-3">No innovation products yet</h4>
              <button
                className="btn btn-primary mt-3"
                onClick={() => navigate("/publisher/innovation-products/add")}
              >
                <i className="bi bi-plus-lg me-2" />
                Submit First Product
              </button>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Product Name</th>
                    <th>Company</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Active</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((prod, idx) => (
                    <tr key={prod._id}>
                      <td>{idx + 1}</td>
                      <td className="fw-semibold">{prod.productName}</td>
                      <td>{prod.companyName || "-"}</td>
                      <td>{prod.innovationCategory || "-"}</td>
                      <td>
                        <span
                          className={`badge ${
                            prod.approvalStatus === "approved"
                              ? "bg-success"
                              : prod.approvalStatus === "rejected"
                                ? "bg-danger"
                                : "bg-warning"
                          }`}
                        >
                          {prod.approvalStatus}
                        </span>
                        {prod.approvalStatus === "rejected" &&
                          prod.rejectionReason && (
                            <div className="text-danger small mt-1">
                              {prod.rejectionReason}
                            </div>
                          )}
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            prod.isActive ? "bg-success" : "bg-secondary"
                          }`}
                        >
                          {prod.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="text-end">
                        <div className="btn-group btn-group-sm">
                          {(prod.approvalStatus === "pending" ||
                            prod.approvalStatus === "rejected") && (
                            <button
                              className="btn btn-outline-primary"
                              onClick={() =>
                                navigate(
                                  `/publisher/innovation-products/edit/${prod._id}`,
                                )
                              }
                            >
                              Edit
                            </button>
                          )}
                          <button
                            className="btn btn-outline-danger"
                            onClick={() => deleteProduct(prod._id)}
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
