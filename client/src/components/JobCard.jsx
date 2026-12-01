import React from "react";
import { Link } from "react-router-dom";

export default function JobCard({ job, onApply, showApply = false, hasApplied = false }) {
  const applicantCount = job._count?.applications ?? 0;

  return (
    <article className="job-card">
      <div className="job-card-left">
        <div className="job-card-title-row">
          <h3>{job.title}</h3>
          {!job.isActive && <span className="status-badge status-rejected">Closed</span>}
        </div>
        <p className="muted">
          {job.company || "Company"} {job.location ? `• ${job.location}` : ""}
        </p>
        <p className="muted small">
          {[job.category, job.level].filter(Boolean).join(" • ") || "General"} • {applicantCount} applicant{applicantCount === 1 ? "" : "s"}
        </p>
        <p className="desc">
          {job.description?.length > 140
            ? `${job.description.slice(0, 140)}...`
            : job.description}
        </p>
      </div>
      <div className="job-card-right">
        <Link className="btn-sm" to={`/jobs/${job.id}`}>
          View
        </Link>
        {showApply && job.isActive && (
          hasApplied ? (
            <span className="applied-pill">Applied ✓</span>
          ) : (
            <button className="apply-btn" onClick={() => onApply(job)}>
              Apply Now
            </button>
          )
        )}
      </div>
    </article>
  );
}
