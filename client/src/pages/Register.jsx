import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API } from "../services/api";

export default function Register({ onRegister }) {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "APPLICANT" });
  const [err, setErr] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setSubmitting(true);
    try {
      const res = await API.post("/auth/register", form);
      const user = res.data;
      onRegister(user);
      nav(user.role === "RECRUITER" ? "/recruiter" : "/");
    } catch (error) {
      setErr(error.response?.data?.error || "Register failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="form-panel">
        <h2>Create account</h2>
        {err && <p className="error">{err}</p>}
        <form onSubmit={submit} className="form">
          <input
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <input
            placeholder="Password (min 6 characters)"
            type="password"
            minLength={6}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            <option value="APPLICANT">Applicant</option>
            <option value="RECRUITER">Recruiter</option>
          </select>
          <button type="submit" disabled={submitting}>
            {submitting ? "Creating account..." : "Create account"}
          </button>
        </form>
        <p className="muted small" style={{ marginTop: 14 }}>
          Already have an account? <Link to="/login" className="job-link">Login</Link>
        </p>
      </div>
    </div>
  );
}
