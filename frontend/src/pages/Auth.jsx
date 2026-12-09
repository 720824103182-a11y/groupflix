import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Clapperboard } from "lucide-react";
import api from "../api";

export default function Auth({ mode, onAuth }) {
  const register = mode === "register";
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const submit = async e => {
    e.preventDefault(); setError("");
    if (!form.email.includes("@")) return setError("Enter a valid email address.");
    if (form.password.length < 6) return setError("Password must contain at least 6 characters.");
    if (register && !form.name.trim()) return setError("Enter your name.");
    try {
      setBusy(true);
      const { data } = await api.post(`/auth/${mode}`, form);
      localStorage.setItem("groupflix_token", data.token);
      onAuth(data.user);
      navigate("/groups");
    } catch (err) { setError(err.response?.data?.message || "Something went wrong."); }
    finally { setBusy(false); }
  };

  return <div className="auth-layout"><div className="auth-card"><div className="auth-logo"><Clapperboard size={25}/></div>
    <div className="eyebrow">{register ? "WELCOME TO THE CREW" : "GOOD TO SEE YOU AGAIN"}</div>
    <h1>{register ? "Create your account" : "Welcome back"}</h1><p className="muted">{register ? "Your next movie night starts here." : "Log in and get your movie plans rolling."}</p>
    <form onSubmit={submit} className="stack-form">
      {register && <label>Full name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Your name"/></label>}
      <label>Email address<input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com"/></label>
      <label>Password<input type="password" minLength="6" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="At least 6 characters"/></label>
      {error && <p className="error-text">{error}</p>}
      <button className="btn full-btn" disabled={busy}>{busy ? "Please wait…" : register ? "Create account" : "Login"}</button>
    </form>
    <p className="auth-switch">{register ? "Already a member?" : "New to GroupFlix?"} <Link to={register?"/login":"/register"}>{register?"Login":"Create an account"}</Link></p>
  </div></div>;
}
