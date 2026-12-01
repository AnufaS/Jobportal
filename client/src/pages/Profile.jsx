import React, { useState } from "react";
import { API } from "../services/api";

export default function Profile({ user, onUpdateUser }) {
  const [name, setName] = useState(user?.name || "");
  const [resumeUrls, setResumeUrls] = useState(user?.resumeUrls || "");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState({ type: "", text: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setNotice({ type: "", text: "" });
    try {
      const res = await API.patch("/profiles/me", { name, resumeUrls });
      onUpdateUser({ ...user, ...res.data });
      setNotice({ type: "success", text: "Profile updated!" });
    } catch (err) {
      setNotice({
        type: "error",
        text: err.response?.data?.error || "Failed to update profile",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container">
      <div className="form-panel">
        <h2>My Profile</h2>
        <p className="muted small" style={{ marginBottom: 16 }}>
          {user?.email} • Role: <strong>{user?.role}</strong>
        </p>

        {notice.text && (
          <div className={notice.type === "error" ? "alert-error" : "alert-success"}>
            {notice.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="form">
          <label className="field-label">
            Full Name
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>

          {user?.role === "APPLICANT" && (
            <label className="field-label">
              Default Resume URL
              <input
                type="url"
                placeholder="https://drive.google.com/..."
                value={resumeUrls}
                onChange={(e) => setResumeUrls(e.target.value)}
              />
            </label>
          )}

          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </form>
      </div>
    </div>
  );
}
