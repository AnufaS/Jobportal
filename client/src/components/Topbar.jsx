import React from "react";
import { Link, useNavigate } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";

export default function Topbar({ user, onLogout, theme, toggleTheme }) {
  const nav = useNavigate();

  return (
    <header className="topbar">
      <div className="topbar-left" onClick={() => nav("/")}>
        <div className="logo">Workorbit</div>
        <div className="tag">jobs • bright careers</div>
      </div>

      <nav className="topbar-right">
        <Link to="/jobs" className="nav-link">Jobs</Link>

        {user?.role === "RECRUITER" && (
          <Link to="/recruiter" className="nav-link">Dashboard</Link>
        )}
        {user?.role === "APPLICANT" && (
          <Link to="/applicant" className="nav-link">My Applications</Link>
        )}

        {!user && <Link to="/login" className="nav-link">Login</Link>}
        {!user && <Link to="/register" className="btn-solid">Sign up</Link>}
        {user && (
          <Link to="/profile" className="user-badge">
            Hi, {user.name}
          </Link>
        )}
        {user && (
          <button className="btn-ghost" onClick={onLogout}>Logout</button>
        )}

        <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
      </nav>
    </header>
  );
}
