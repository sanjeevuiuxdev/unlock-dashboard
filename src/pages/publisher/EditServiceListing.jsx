import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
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

export default function EditServiceListing() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [serviceBanner, setServiceBanner] = useState(null);
  const [form, setForm] = useState({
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
    disclosureConsent: false,
  });

  useEffect(() => {
    fetchListing();
  }, [id]);

  const fetchListing = async () => {
    try {
      setFetching(true);
      const res = await api.get(`/api/publisher/service-listings/${id}`);
      const l = res.data.listing;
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
        disclosureConsent: l.disclosureConsent || false,
      });
      setServiceBanner(l.serviceBanner || null);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to load listing");
      navigate("/publisher/service-listings");
    } finally {
      setFetching(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const uploadBanner = async (file) => {
    if (!file) return;
    const fd = new FormData();
    fd.append("files", file);
    try {
      setUploadingBanner(true);
      const res = await api.post("/api/uploads", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const uploaded = res.data?.files?.[0];
      if (uploaded) {
        setServiceBanner({
          url: uploaded.url,
          publicId: uploaded.publicId,
          resourceType: uploaded.resourceType || "image",
        });
        toast.success("Banner uploaded");
      } else toast.error("Upload failed");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Upload failed");
    } finally {
      setUploadingBanner(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.companyName.trim()) return toast.warn("Company name is required");
    if (!form.serviceTitle.trim())
      return toast.warn("Service title is required");
    if (!form.contactEmail.trim())
      return toast.warn("Contact email is required");
    if (!form.disclosureConsent)
      return toast.warn("You must provide consent to submit");

    try {
      setLoading(true);
      await api.patch(`/api/publisher/service-listings/${id}`, {
        ...form,
        serviceBanner,
      });
      toast.success("Listing updated successfully (pending re-approval)");
      setTimeout(() => navigate("/publisher/service-listings"), 1500);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  if (fetching)
    return <div className="container-fluid text-center py-5">Loading...</div>;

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
          <h4 className="mb-0">Edit Service Listing</h4>
          <small>
            Fields marked * are required. Update will be pending admin
            re-approval.
          </small>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              {/* Company & Service */}
              <div className="col-12">
                <h5 className="border-bottom pb-2 text-primary">
                  Company & Service Info
                </h5>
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
                  required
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
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">
                  Service Category <span className="text-danger">*</span>
                </label>
                <select
                  className="form-select"
                  name="serviceCategory"
                  value={form.serviceCategory}
                  onChange={handleChange}
                  required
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
                  Service Mode <span className="text-danger">*</span>
                </label>
                <select
                  className="form-select"
                  name="serviceMode"
                  value={form.serviceMode}
                  onChange={handleChange}
                  required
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
                  required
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
                  rows="4"
                  required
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
                  required
                />
              </div>

              {/* Pricing */}
              <div className="col-12 mt-4">
                <h5 className="border-bottom pb-2 text-primary">
                  Pricing & Details
                </h5>
              </div>
              <div className="col-md-4">
                <label className="form-label">
                  Pricing Model <span className="text-danger">*</span>
                </label>
                <select
                  className="form-select"
                  name="pricingModel"
                  value={form.pricingModel}
                  onChange={handleChange}
                  required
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
                  placeholder="e.g. ₹5,000 - ₹50,000"
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Duration / Timeline</label>
                <input
                  className="form-control"
                  name="duration"
                  value={form.duration}
                  onChange={handleChange}
                  placeholder="e.g. 2–4 weeks"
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
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Technologies Used</label>
                <input
                  className="form-control"
                  name="technologiesUsed"
                  value={form.technologiesUsed}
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
              <div className="col-md-6">
                <label className="form-label">Years of Experience</label>
                <input
                  className="form-control"
                  name="experienceYears"
                  value={form.experienceYears}
                  onChange={handleChange}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Certifications</label>
                <input
                  className="form-control"
                  name="certifications"
                  value={form.certifications}
                  onChange={handleChange}
                />
              </div>

              {/* Banner */}
              <div className="col-12">
                <label className="form-label">Service Image / Banner</label>
                <div className="d-flex gap-3 align-items-center">
                  <input
                    type="file"
                    accept="image/*"
                    className="form-control"
                    onChange={(e) => uploadBanner(e.target.files?.[0])}
                    disabled={uploadingBanner}
                  />
                  {serviceBanner?.url && (
                    <img
                      src={serviceBanner.url}
                      alt="banner"
                      style={{
                        width: 80,
                        height: 60,
                        objectFit: "cover",
                        borderRadius: 6,
                      }}
                    />
                  )}
                </div>
              </div>

              {/* Contact */}
              <div className="col-12 mt-4">
                <h5 className="border-bottom pb-2 text-primary">
                  Contact & Links
                </h5>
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
                  required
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
                  type="url"
                  className="form-control"
                  name="websiteUrl"
                  value={form.websiteUrl}
                  onChange={handleChange}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Portfolio / Case Study URL</label>
                <input
                  type="url"
                  className="form-control"
                  name="portfolioUrl"
                  value={form.portfolioUrl}
                  onChange={handleChange}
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
                      checked={form.disclosureConsent}
                      onChange={handleChange}
                      id="consent"
                      required
                    />
                    <label className="form-check-label" htmlFor="consent">
                      I/We confirm that all information submitted is
                      non-confidential and may be reviewed, shared, or
                      published. <span className="text-danger">*</span>
                    </label>
                  </div>
                </div>
              </div>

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
                    disabled={loading || uploadingBanner}
                  >
                    {loading ? "Updating..." : "Update Listing"}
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
