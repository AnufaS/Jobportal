import React, { useEffect, useMemo, useState } from "react";
import { API } from "../services/api";

const EMPTY_FORM = {
  title: "",
  company: "",
  category: "",
  location: "",
  level: "",
  description: "",
};

const STATUS_CLASS = {
  PENDING: "status-pending",
  ACCEPTED: "status-accepted",
  REJECTED: "status-rejected",
};

export default function RecruiterDashboard({ user }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingJobId, setEditingJobId] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [apps, setApps] = useState([]);
  const [appFilter, setAppFilter] = useState("ALL");
  const [message, setMessage] = useState({ type: "", text: "" });
  const [submitting, setSubmitting] = useState(false);

  const fetchJobs = async () => {
    try {
      const r = await API.get("/jobs", {
        params: { postedById: user.id, includeInactive: "true" },
      });
      setJobs(r.data || []);
    } catch {
      setMessage({ type: "error", text: "Failed to load your posted jobs." });
    }
  };

  const fetchApps = async () => {
    try {
      const r = await API.get("/applications");
      setApps(r.data || []);
    } catch {
      setMessage({ type: "error", text: "Failed to load applications." });
    }
  };

  useEffect(() => {
    if (user) {
      fetchJobs();
      fetchApps();
    }
  }, [user]);

  const showNotice = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: "", text: "" }), 3500);
  };

  const handleSubmitJob = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingJobId) {
        await API.patch(`/jobs/${editingJobId}`, form);
        showNotice("success", "Job updated successfully!");
      } else {
        await API.post("/jobs", form);
        showNotice("success", "Job posted successfully!");
      }
      setForm(EMPTY_FORM);
      setEditingJobId(null);
      fetchJobs();
    } catch (err) {
      showNotice("error", err.response?.data?.error || "Failed to save job");
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (job) => {
    setEditingJobId(job.id);
    setForm({
      title: job.title || "",
      company: job.company || "",
      category: job.category || "",
      location: job.location || "",
      level: job.level || "",
      description: job.description || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditingJobId(null);
    setForm(EMPTY_FORM);
  };

  const toggleJobActive = async (job) => {
    try {
      await API.patch(`/jobs/${job.id}`, { isActive: !job.isActive });
      fetchJobs();
      showNotice("success", job.isActive ? "Job closed." : "Job reopened.");
    } catch (err) {
      showNotice("error", err.response?.data?.error || "Failed to update job status");
    }
  };

  const deleteJob = async (jobId) => {
    if (!window.confirm("Delete this job and all its applications?")) return;
    try {
      await API.delete(`/jobs/${jobId}`);
      fetchJobs();
      fetchApps();
      showNotice("success", "Job deleted.");
    } catch (err) {
      showNotice("error", err.response?.data?.error || "Failed to delete job");
    }
  };

  const changeStatus = async (id, status) => {
    try {
      await API.patch(`/applications/${id}`, { status });
      fetchApps();
      showNotice("success", `Application marked ${status}.`);
    } catch (err) {
      showNotice("error", err.response?.data?.error || "Failed to update application status");
    }
  };

  const visibleApps = useMemo(() => (
    appFilter === "ALL" ? apps : apps.filter((a) => a.status === appFilter)
  ), [apps, appFilter]);

  return (
    <div className="container">
      {message.text && (
        <div className={message.type === "error" ? "alert-error" : "alert-success"}>
          {message.text}
        </div>
      )}

      <h2>{editingJobId ? "Edit Job" : "Post a Job"}</h2>
      <form className="form" onSubmit={handleSubmitJob} style={{ maxWidth: 700 }}>
        <input
          placeholder="Title *"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
        />
        <input
          placeholder="Company"
          value={form.company}
          onChange={(e) => setForm({ ...form, company: e.target.value })}
        />
        <input
          placeholder="Category (e.g. Web Development, Data Science)"
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
        />
        <input
          placeholder="Location (e.g. Bangalore, Remote)"
          value={form.location}
          onChange={(e) => setForm({ ...form, location: e.target.value })}
        />
        <input
          placeholder="Level (e.g. Beginner, Intermediate, Senior)"
          value={form.level}
          onChange={(e) => setForm({ ...form, level: e.target.value })}
        />
        <textarea
          rows={4}
          placeholder="Description *"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          required
        />
        <div className="actions">
          <button type="submit" disabled={submitting}>
            {submitting ? "Saving..." : editingJobId ? "Update Job" : "Post Job"}
          </button>
          {editingJobId && (
            <button type="button" className="btn-secondary" onClick={cancelEdit}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <h2 style={{ marginTop: 32 }}>Your Jobs ({jobs.length})</h2>
      {jobs.length === 0 ? (
        <p className="muted">No jobs posted yet</p>
      ) : (
        jobs.map((j) => (
          <div key={j.id} className="app-card">
            <div className="app-card-header">
              <div>
                <h3>{j.title}</h3>
                <p className="muted small">
                  {j.company || "Company"} {j.location ? `• ${j.location}` : ""} •{" "}
                  {j._count?.applications ?? 0} applicant(s)
                </p>
              </div>
              <span className={`status-badge ${j.isActive ? "status-accepted" : "status-rejected"}`}>
                {j.isActive ? "Active" : "Closed"}
              </span>
            </div>
            <div className="actions" style={{ marginTop: 10 }}>
              <button type="button" className="btn-secondary" onClick={() => startEdit(j)}>
                Edit
              </button>
              <button type="button" className="btn-secondary" onClick={() => toggleJobActive(j)}>
                {j.isActive ? "Close Job" : "Reopen Job"}
              </button>
              <button type="button" className="reject-btn" onClick={() => deleteJob(j.id)}>
                Delete
              </button>
            </div>
          </div>
        ))
      )}

      <div className="section-header" style={{ marginTop: 32 }}>
        <h2>Applications ({apps.length})</h2>
      </div>

      <div className="filter-tabs">
        {["ALL", "PENDING", "ACCEPTED", "REJECTED"].map((status) => (
          <button
            key={status}
            type="button"
            className={`tab-btn ${appFilter === status ? "active" : ""}`}
            onClick={() => setAppFilter(status)}
          >
            {status}
          </button>
        ))}
      </div>

      {visibleApps.length === 0 ? (
        <p className="muted">No applications to display</p>
      ) : (
        visibleApps.map((a) => (
          <div key={a.id} className="app-card">
            <div className="app-card-header">
              <div>
                <p><strong>{a.job?.title}</strong></p>
                <p className="muted small">
                  Applicant: {a.applicant?.name} ({a.applicant?.email})
                </p>
              </div>
              <span className={`status-badge ${STATUS_CLASS[a.status] || ""}`}>
                {a.status}
              </span>
            </div>

            {a.coverLetter && (
              <p className="desc" style={{ marginTop: 8 }}>
                <strong>Cover Letter:</strong> {a.coverLetter}
              </p>
            )}
            {a.resumeUrl && (
              <p className="small" style={{ marginTop: 6 }}>
                <strong>Resume:</strong>{" "}
                <a href={a.resumeUrl} target="_blank" rel="noreferrer" className="job-link">
                  Open Resume
                </a>
              </p>
            )}

            {a.status === "PENDING" && (
              <div className="actions" style={{ marginTop: 10 }}>
                <button
                  type="button"
                  className="accept-btn"
                  onClick={() => changeStatus(a.id, "ACCEPTED")}
                >
                  Accept
                </button>
                <button
                  type="button"
                  className="reject-btn"
                  onClick={() => changeStatus(a.id, "REJECTED")}
                >
                  Reject
                </button>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
