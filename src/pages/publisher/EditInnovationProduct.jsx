import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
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

export default function EditInnovationProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [productLogo, setProductLogo] = useState(null);
  const [formData, setFormData] = useState({
    companyName: "",
    establishedYear: "",
    brandName: "",
    productName: "",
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
    disclosureConsent: false,
  });

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      setFetching(true);
      const res = await api.get(`/api/publisher/innovation-products/${id}`);
      const p = res.data.product;
      setFormData({
        companyName: p.companyName || "",
        establishedYear: p.establishedYear || "",
        brandName: p.brandName || "",
        productName: p.productName || "",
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
      setProductLogo(p.productLogo || null);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to load product");
      navigate("/publisher/innovation-products");
    } finally {
      setFetching(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const uploadImage = async (file) => {
    if (!file) return;
    const fd = new FormData();
    fd.append("files", file);
    try {
      setUploadingImage(true);
      const res = await api.post("/api/uploads", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const uploaded = res.data?.files?.[0];
      if (uploaded) {
        setProductLogo({
          url: uploaded.url,
          publicId: uploaded.publicId,
          resourceType: uploaded.resourceType || "image",
        });
        toast.success("Logo uploaded");
      } else {
        toast.error("Upload failed");
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Upload failed");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.companyName.trim()) {
      return toast.warn("Company name is required");
    }
    if (!formData.productName.trim()) {
      return toast.warn("Product name is required");
    }
    if (!formData.contactEmail.trim()) {
      return toast.warn("Contact email is required");
    }
    if (!formData.disclosureConsent) {
      return toast.warn("You must provide consent to submit");
    }

    try {
      setLoading(true);
      const payload = { ...formData, productLogo };
      await api.patch(`/api/publisher/innovation-products/${id}`, payload);
      toast.success("Product updated successfully (pending re-approval)");
      setTimeout(() => {
        navigate("/publisher/innovation-products");
      }, 1500);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="container-fluid">
        <div className="text-center py-5">Loading...</div>
      </div>
    );
  }

  return (
    <div className="container-fluid">
      <div className="mb-3">
        <button
          className="btn btn-outline-secondary btn-sm"
          onClick={() => navigate(-1)}
        >
          ← Back
        </button>
      </div>

      <div className="card shadow-sm">
        <div className="card-header bg-primary text-white">
          <h4 className="mb-0">Edit Innovation Product</h4>
          <small>
            All fields marked with * are required. Update will be pending admin
            re-approval.
          </small>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              {/* Company Information */}
              <div className="col-12">
                <h5 className="border-bottom pb-2 text-primary">
                  Company Information
                </h5>
              </div>
              <div className="col-md-4">
                <label className="form-label">
                  Company Name <span className="text-danger">*</span>
                </label>
                <input
                  className="form-control"
                  name="companyName"
                  value={formData.companyName}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">
                  Established Year <span className="text-danger">*</span>
                </label>
                <input
                  className="form-control"
                  name="establishedYear"
                  value={formData.establishedYear}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">
                  Brand Name <span className="text-danger">*</span>
                </label>
                <input
                  className="form-control"
                  name="brandName"
                  value={formData.brandName}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Product Details */}
              <div className="col-12 mt-4">
                <h5 className="border-bottom pb-2 text-primary">
                  Product Details
                </h5>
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
                  required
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
                  required
                >
                  {INNOVATION_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-12">
                <label className="form-label">Product Logo/Icon</label>
                <div className="d-flex gap-3 align-items-center">
                  <input
                    type="file"
                    accept="image/*"
                    className="form-control"
                    onChange={(e) => uploadImage(e.target.files?.[0])}
                    disabled={uploadingImage}
                  />
                  {productLogo?.url && (
                    <img
                      src={productLogo.url}
                      alt="logo"
                      style={{
                        width: 70,
                        height: 70,
                        objectFit: "cover",
                        borderRadius: 8,
                      }}
                    />
                  )}
                </div>
                <div className="text-muted small mt-1">
                  Uploads to Cloudinary via backend.
                </div>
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
                  required
                  placeholder="e.g., Machine Learning, TensorFlow"
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">
                  Patent/IP Status <span className="text-danger">*</span>
                </label>
                <select
                  className="form-select"
                  name="patentStatus"
                  value={formData.patentStatus}
                  onChange={handleChange}
                  required
                >
                  {PATENT_STATUS.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-12">
                <label className="form-label">
                  Detailed Description <span className="text-danger">*</span>
                </label>
                <textarea
                  className="form-control"
                  name="detailedDescription"
                  value={formData.detailedDescription}
                  onChange={handleChange}
                  rows="4"
                  required
                  placeholder="Comprehensive innovation details"
                />
              </div>
              <div className="col-12">
                <label className="form-label">
                  Key Features/Innovations{" "}
                  <span className="text-danger">*</span>
                </label>
                <textarea
                  className="form-control"
                  name="keyFeatures"
                  value={formData.keyFeatures}
                  onChange={handleChange}
                  rows="4"
                  required
                  placeholder="Breakthrough features (bullet points)"
                />
              </div>
              <div className="col-12">
                <label className="form-label">Product Demo/Video URL</label>
                <input
                  type="url"
                  className="form-control"
                  name="productDemoUrl"
                  value={formData.productDemoUrl}
                  onChange={handleChange}
                  placeholder="https://youtube.com/"
                />
              </div>

              {/* Target Market */}
              <div className="col-12 mt-4">
                <h5 className="border-bottom pb-2 text-primary">
                  Target Market
                </h5>
              </div>
              <div className="col-12">
                <label className="form-label">
                  Target Industry/Market <span className="text-danger">*</span>
                </label>
                <textarea
                  className="form-control"
                  name="targetIndustry"
                  value={formData.targetIndustry}
                  onChange={handleChange}
                  rows="2"
                  required
                  placeholder="Primary industry/customer segments"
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
                  required
                  placeholder="Critical pain points addressed"
                />
              </div>

              {/* Organization & Contact */}
              <div className="col-12 mt-4">
                <h5 className="border-bottom pb-2 text-primary">
                  Organization & Contact
                </h5>
              </div>
              <div className="col-md-6">
                <label className="form-label">
                  Company/Research Institution{" "}
                  <span className="text-danger">*</span>
                </label>
                <input
                  className="form-control"
                  name="companyInstitution"
                  value={formData.companyInstitution}
                  onChange={handleChange}
                  required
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
                  required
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
                  type="url"
                  className="form-control"
                  name="websiteUrl"
                  value={formData.websiteUrl}
                  onChange={handleChange}
                />
              </div>

              {/* Status */}
              <div className="col-12 mt-4">
                <h5 className="border-bottom pb-2 text-primary">
                  Product Status
                </h5>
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
                  required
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
                  required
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
                  Founder/Lead Innovator <span className="text-danger">*</span>
                </label>
                <input
                  className="form-control"
                  name="founderName"
                  value={formData.founderName}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Consent */}
              <div className="col-12 mt-4">
                <div className="alert alert-info">
                  <h6>Use & Disclosure Consent</h6>
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      name="disclosureConsent"
                      checked={formData.disclosureConsent}
                      onChange={handleChange}
                      id="disclosureConsent"
                      required
                    />
                    <label
                      className="form-check-label"
                      htmlFor="disclosureConsent"
                    >
                      I/We confirm that all information submitted in this
                      application is non-confidential and may be reviewed,
                      shared, or published for evaluation and listing purposes.{" "}
                      <span className="text-danger">*</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="col-12 mt-4">
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => navigate(-1)}
                    disabled={loading}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={loading || uploadingImage}
                  >
                    {loading ? "Updating..." : "Update Product"}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>

      <ToastContainer position="top-center" />
    </div>
  );
}
