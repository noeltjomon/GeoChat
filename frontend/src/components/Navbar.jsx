import React from "react";
import { Link } from "react-router-dom";
import "../styles/navbar.css";

export default function Navbar({ username=Noel,locality, onLogout }) {

  return (
    <nav className="navbar">
      {/* Left side → App name */}
      <div className="navbar-left">
        <Link to="/" className="navbar-logo">
          LocalLink
        </Link>
      </div>
      <span className="navbar-username-locality">{locality}</span>  
      {/* Right side → Username & Logout */}
      <div className="navbar-right">
        <span className="navbar-username-locality">{username}</span>
        <button className="navbar-logout" onClick={onLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
}
