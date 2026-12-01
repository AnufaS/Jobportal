import React, { useState } from "react";
import { API } from "../services/api";

export default function ApplyModal({ job, user, onClose, onSuccess }) {
  const [resumeUrl, setResumeUrl] = useState(user?.resumeUrls || "");
  const [coverLetter, setCoverLetter] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!job) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await API.post("/applications", {
        jobId: job.id,
        resumeUrl,
        coverLetter,
      });
      onSuccess(job.id);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to submit application");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3>Apply for {job.title}</h3>
            <p className="muted small">
              {job.company || "Company"} {job.location ? `• ${job.location}` : ""}
            </p>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        {error && <p className="error">{error}</p>}

        <form onSubmit={handleSubmit} className="form">
          <label className="field-label">
            Resume URL
            <input
              type="url"
              placeholder="https://drive.google.com/..."
              value={resumeUrl}
              onChange={(e) => setResumeUrl(e.target.value)}
            />
          </label>
          <label className="field-label">
            Cover Letter
            <textarea
              rows={4}
              placeholder="Briefly explain why you're a great fit for this role..."
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              required
            />
          </label>
          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit Application"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
