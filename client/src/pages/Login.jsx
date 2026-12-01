import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API } from "../services/api";

export default function Login({ onLogin }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [err, setErr] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setSubmitting(true);
    try {
      const res = await API.post("/auth/login", form);
      const user = res.data;
      onLogin(user);
      nav(user.role === "RECRUITER" ? "/recruiter" : "/");
    } catch (error) {
      setErr(error.response?.data?.error || "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="form-panel">
        <h2>Login</h2>
        {err && <p className="error">{err}</p>}
        <form onSubmit={submit} className="form">
          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <input
            placeholder="Password"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
          <button type="submit" disabled={submitting}>
            {submitting ? "Logging in..." : "Login"}
          </button>
        </form>
        <p className="muted small" style={{ marginTop: 14 }}>
          Don&apos;t have an account? <Link to="/register" className="job-link">Sign up</Link>
        </p>
      </div>
    </div>
  );
}
