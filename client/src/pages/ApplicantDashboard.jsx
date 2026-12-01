import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { API } from "../services/api";

const STATUS_CLASS = {
  PENDING: "status-pending",
  ACCEPTED: "status-accepted",
  REJECTED: "status-rejected",
};

export default function ApplicantDashboard({ user }) {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [error, setError] = useState("");

  const fetchApplications = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await API.get("/applications");
      setApps(res.data || []);
    } catch {
      setError("Failed to load your applications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchApplications();
  }, [user]);

  const handleWithdraw = async (id) => {
    if (!window.confirm("Withdraw this pending application?")) return;
    try {
      await API.delete(`/applications/${id}`);
      setApps((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      setError(err.response?.data?.error || "Failed to withdraw application");
    }
  };

  const stats = useMemo(() => ({
    ALL: apps.length,
    PENDING: apps.filter((a) => a.status === "PENDING").length,
    ACCEPTED: apps.filter((a) => a.status === "ACCEPTED").length,
    REJECTED: apps.filter((a) => a.status === "REJECTED").length,
  }), [apps]);

  const visibleApps = useMemo(() => (
    filter === "ALL" ? apps : apps.filter((a) => a.status === filter)
  ), [apps, filter]);

  return (
    <div className="container">
      <div className="section-header">
        <h2>My Applications</h2>
        <Link to="/jobs" className="btn-sm">Browse Jobs</Link>
      </div>

      {error && <div className="alert-error">{error}</div>}

      <div className="filter-tabs">
        {["ALL", "PENDING", "ACCEPTED", "REJECTED"].map((status) => (
          <button
            key={status}
            type="button"
            className={`tab-btn ${filter === status ? "active" : ""}`}
            onClick={() => setFilter(status)}
          >
            {status} ({stats[status]})
          </button>
        ))}
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : visibleApps.length === 0 ? (
        <p className="muted">No applications found.</p>
      ) : (
        visibleApps.map((a) => (
          <div key={a.id} className="app-card">
            <div className="app-card-header">
              <div>
                <h3>
                  <Link to={`/jobs/${a.jobId}`} className="job-link">
                    {a.job?.title || "Unknown job"}
                  </Link>
                </h3>
                <p className="muted small">
                  {a.job?.company || "Company"}
                  {a.job?.location ? ` • ${a.job.location}` : ""}
                  {a.createdAt ? ` • Applied ${new Date(a.createdAt).toLocaleDateString()}` : ""}
                </p>
              </div>
              <span className={`status-badge ${STATUS_CLASS[a.status] || ""}`}>
                {a.status}
              </span>
            </div>

            {a.coverLetter && (
              <p className="desc" style={{ marginTop: 10 }}>
                <strong>Cover Letter:</strong> {a.coverLetter}
              </p>
            )}
            {a.resumeUrl && (
              <p className="small" style={{ marginTop: 6 }}>
                <strong>Resume:</strong>{" "}
                <a href={a.resumeUrl} target="_blank" rel="noreferrer" className="job-link">
                  View Resume
                </a>
              </p>
            )}

            {a.status === "PENDING" && (
              <div style={{ marginTop: 10 }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => handleWithdraw(a.id)}
                >
                  Withdraw Application
                </button>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
