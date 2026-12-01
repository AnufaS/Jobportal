import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { API } from "../services/api";
import ApplyModal from "../components/ApplyModal";

export default function JobDetails({ user }) {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasApplied, setHasApplied] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    setLoading(true);
    API.get(`/jobs/${id}`)
      .then((res) => setJob(res.data))
      .catch(() => setJob(null))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (user?.role !== "APPLICANT" || !user?.token) {
      setHasApplied(false);
      return;
    }
    API.get("/applications")
      .then((res) => {
        const applied = (res.data || []).some((app) => app.jobId === Number(id));
        setHasApplied(applied);
      })
      .catch(() => {});
  }, [id, user]);

  if (loading) return <div className="container"><p>Loading job...</p></div>;
  if (!job) {
    return (
      <div className="container">
        <p>Job not found.</p>
        <Link to="/jobs" className="btn-sm">Back to Jobs</Link>
      </div>
    );
  }

  const applicantCount = job._count?.applications ?? 0;

  return (
    <div className="container">
      <Link to="/jobs" className="back-link">← Back to all jobs</Link>

      {toast && <div className="alert-success">{toast}</div>}

      <div className="job-details-card">
        <div className="job-card-title-row">
          <h2>{job.title}</h2>
          <span className={`status-badge ${job.isActive ? "status-accepted" : "status-rejected"}`}>
            {job.isActive ? "Open" : "Closed"}
          </span>
        </div>

        <p className="muted">
          {job.company || "Company"} {job.location ? `• ${job.location}` : ""}
        </p>

        <div className="details-meta">
          {job.category && <span><strong>Category:</strong> {job.category}</span>}
          {job.level && <span><strong>Level:</strong> {job.level}</span>}
          <span><strong>Applicants:</strong> {applicantCount}</span>
          <span><strong>Posted:</strong> {new Date(job.createdAt).toLocaleDateString()}</span>
        </div>

        <p className="desc" style={{ marginTop: 16, whiteSpace: "pre-line" }}>
          {job.description}
        </p>

        {job.postedBy && (
          <p className="muted small" style={{ marginTop: 20 }}>
            Posted by: {job.postedBy.name} ({job.postedBy.email})
          </p>
        )}

        <div style={{ marginTop: 20 }}>
          {!user && job.isActive && (
            <Link to="/login" className="btn-sm">Login to Apply</Link>
          )}
          {user?.role === "APPLICANT" && job.isActive && (
            hasApplied ? (
              <span className="applied-pill">Applied ✓</span>
            ) : (
              <button className="apply-btn" style={{ marginLeft: 0 }} onClick={() => setShowModal(true)}>
                Apply Now
              </button>
            )
          )}
        </div>
      </div>

      {showModal && (
        <ApplyModal
          job={job}
          user={user}
          onClose={() => setShowModal(false)}
          onSuccess={() => {
            setHasApplied(true);
            setShowModal(false);
            setJob((prev) => ({
              ...prev,
              _count: { ...prev._count, applications: (prev._count?.applications ?? 0) + 1 },
            }));
            setToast("Application submitted successfully!");
          }}
        />
      )}
    </div>
  );
}
