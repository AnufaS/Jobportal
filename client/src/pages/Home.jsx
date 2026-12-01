import React, { useEffect, useMemo, useState } from "react";
import { API } from "../services/api";
import JobCard from "../components/JobCard";
import ApplyModal from "../components/ApplyModal";

export default function Home({ user }) {
  const [jobs, setJobs] = useState([]);
  const [appliedJobIds, setAppliedJobIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedJob, setSelectedJob] = useState(null);
  const [toast, setToast] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [levelFilter, setLevelFilter] = useState("");

  const fetchJobs = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await API.get("/jobs");
      setJobs(res.data || []);
    } catch {
      setError("Could not load jobs. Make sure the backend server is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  useEffect(() => {
    if (user?.role !== "APPLICANT" || !user?.token) {
      setAppliedJobIds(new Set());
      return;
    }
    API.get("/applications")
      .then((res) => {
        const ids = new Set((res.data || []).map((app) => app.jobId));
        setAppliedJobIds(ids);
      })
      .catch(() => {});
  }, [user]);

  const filterOptions = useMemo(() => {
    const categories = [...new Set(jobs.map((j) => j.category).filter(Boolean))].sort();
    const locations = [...new Set(jobs.map((j) => j.location).filter(Boolean))].sort();
    const levels = [...new Set(jobs.map((j) => j.level).filter(Boolean))].sort();
    return { categories, locations, levels };
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    const term = search.trim().toLowerCase();
    return jobs.filter((job) => {
      if (categoryFilter && job.category !== categoryFilter) return false;
      if (locationFilter && job.location !== locationFilter) return false;
      if (levelFilter && job.level !== levelFilter) return false;
      if (!term) return true;
      return [job.title, job.company, job.category, job.location, job.description]
        .filter(Boolean)
        .some((val) => val.toLowerCase().includes(term));
    });
  }, [jobs, search, categoryFilter, locationFilter, levelFilter]);

  const handleApplySuccess = (jobId) => {
    setAppliedJobIds((prev) => new Set(prev).add(jobId));
    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? { ...j, _count: { ...j._count, applications: (j._count?.applications ?? 0) + 1 } }
          : j
      )
    );
    setSelectedJob(null);
    setToast("Application submitted successfully!");
    setTimeout(() => setToast(""), 3500);
  };

  const hasActiveFilters = search || categoryFilter || locationFilter || levelFilter;

  const clearFilters = () => {
    setSearch("");
    setCategoryFilter("");
    setLocationFilter("");
    setLevelFilter("");
  };

  return (
    <div className="container">
      <section className="hero">
        <h1>Find bright opportunities ✨</h1>
        <p className="muted">Jobs curated for you — apply fast, get noticed.</p>
      </section>

      {toast && <div className="alert-success">{toast}</div>}
      {error && <div className="alert-error">{error}</div>}

      <section className="filter-bar">
        <input
          type="search"
          placeholder="Search by title, company, or keyword..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          <option value="">All Categories</option>
          {filterOptions.categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)}>
          <option value="">All Locations</option>
          {filterOptions.locations.map((l) => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>
        <select value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)}>
          <option value="">All Levels</option>
          {filterOptions.levels.map((lv) => (
            <option key={lv} value={lv}>{lv}</option>
          ))}
        </select>
        {hasActiveFilters && (
          <button type="button" className="btn-secondary" onClick={clearFilters}>
            Clear
          </button>
        )}
      </section>

      <section className="latest-jobs">
        <div className="section-header">
          <h2>Latest Jobs</h2>
          <span className="muted small">
            {filteredJobs.length} job{filteredJobs.length === 1 ? "" : "s"} found
          </span>
        </div>

        {loading ? (
          <p>Loading...</p>
        ) : filteredJobs.length === 0 ? (
          <p className="muted">No matching jobs available</p>
        ) : (
          <div className="jobs-grid">
            {filteredJobs.map((j) => (
              <JobCard
                key={j.id}
                job={j}
                showApply={user?.role === "APPLICANT"}
                hasApplied={appliedJobIds.has(j.id)}
                onApply={(job) => setSelectedJob(job)}
              />
            ))}
          </div>
        )}
      </section>

      {selectedJob && (
        <ApplyModal
          job={selectedJob}
          user={user}
          onClose={() => setSelectedJob(null)}
          onSuccess={handleApplySuccess}
        />
      )}
    </div>
  );
}
