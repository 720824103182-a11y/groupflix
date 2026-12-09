import React, { useEffect, useMemo, useState } from "react";
import { Routes, Route, Navigate, Link, useNavigate } from "react-router-dom";
import { Film, Users, Ticket, LogOut, Clapperboard } from "lucide-react";
import api from "./api";
import Home from "./pages/Home";
import Auth from "./pages/Auth";
import Groups from "./pages/Groups";
import GroupRoom from "./pages/GroupRoom";
import Bookings from "./pages/Bookings";

export default function App() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("groupflix_token");

    if (!token) {
      setReady(true);
      return;
    }

    api.get("/auth/me")
      .then(r => setUser(r.data.user))
      .catch(() => localStorage.removeItem("groupflix_token"))
      .finally(() => setReady(true));
  }, []);

  const logout = () => {
    localStorage.removeItem("groupflix_token");
    setUser(null);
    navigate("/");
  };

  if (!ready) {
    return <div className="center-screen">Loading GroupFlix…</div>;
  }

  const Private = ({ children }) =>
    user ? children : <Navigate to="/login" replace />;

  return (
    <>
      <header className="topbar">
        <Link to="/" className="brand">
          <span className="brand-icon">
            <Clapperboard size={22} />
          </span>
          Group<span>Flix</span>
        </Link>

        <nav>
          <Link to="/">
            <Film size={17} /> Movies
          </Link>

          {user && (
            <>
              <Link to="/groups"><Users size={17} /> Groups</Link>
              <Link to="/bookings"><Ticket size={17} /> Bookings</Link>
            </>
          )}
        </nav>

        <div className="nav-right">
          {user ? (
            <>
              <span className="welcome">
                Hi, {user.name.split(" ")[0]}
              </span>
              <button className="icon-btn" onClick={logout} title="Logout">
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <>
              <Link className="nav-login" to="/login">Login</Link>
              <Link className="btn btn-small" to="/register">Join now</Link>
            </>
          )}
        </div>
      </header>

      <main className="app-main">
        <Routes>
          <Route path="/" element={<Home user={user} />} />
          <Route path="/login" element={<Auth mode="login" onAuth={setUser} />} />
          <Route path="/register" element={<Auth mode="register" onAuth={setUser} />} />
          <Route path="/groups" element={<Private><Groups /></Private>} />
          <Route path="/groups/:id" element={<Private><GroupRoom user={user} /></Private>} />
          <Route path="/bookings" element={<Private><Bookings /></Private>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer>
        © 2026 GroupFlix · Movie plans are better together.
      </footer>
    </>
  );
}
