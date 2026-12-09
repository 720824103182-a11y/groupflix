import React, { useEffect, useState } from "react";
import { Users, Plus, LogIn, Copy, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../api";

export default function Groups() {
  const [groups, setGroups] = useState([]);
  const [name, setName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const load = () => api.get("/groups").then(r=>setGroups(r.data.groups)).catch(()=>setError("Could not load groups."));
  useEffect(()=>{load();},[]);
  const create = async e => { e.preventDefault(); setError(""); setMessage(""); try { await api.post("/groups",{name}); setName(""); setMessage("Group created! Share its invite code with your friends."); load(); } catch(err){setError(err.response?.data?.message||"Could not create group.");} };
  const join = async e => { e.preventDefault(); setError(""); setMessage(""); try { await api.post("/groups/join",{inviteCode}); setInviteCode(""); setMessage("You joined the group!"); load(); } catch(err){setError(err.response?.data?.message||"Could not join group.");} };
  return <section className="section page-section"><div className="eyebrow">YOUR MOVIE CREW</div><h1 className="page-title">Groups & <span>friends</span></h1><p className="muted">Create a crew or join your friends with an invite code.</p>
    <div className="group-actions">
      <form className="panel action-panel" onSubmit={create}><div className="panel-icon"><Plus/></div><h3>Create a group</h3><p className="muted">Start a new movie plan and invite your friends.</p><input required value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Friday Night Crew"/><button className="btn full-btn">Create group</button></form>
      <form className="panel action-panel" onSubmit={join}><div className="panel-icon"><LogIn/></div><h3>Join a group</h3><p className="muted">Enter the invite code shared by your friend.</p><input required value={inviteCode} onChange={e=>setInviteCode(e.target.value)} placeholder="e.g. A1B2C3"/><button className="btn btn-outline full-btn">Join group</button></form>
    </div>
    {error&&<p className="error-text">{error}</p>}{message&&<p className="success-text">{message}</p>}
    <h2 className="subheading">Your groups</h2><div className="group-grid">{groups.map(g=><div className="panel group-card" key={g._id}><div className="group-card-top"><div className="panel-icon"><Users/></div><span className="member-count">{g.members.length} members</span></div><h3>{g.name}</h3><div className="invite-line">Code: <b>{g.inviteCode}</b><button className="icon-btn" onClick={()=>navigator.clipboard?.writeText(g.inviteCode)} title="Copy code"><Copy size={15}/></button></div><Link className="text-link" to={`/groups/${g._id}`}>Open group <ArrowRight size={15}/></Link></div>)}</div>
    {!groups.length&&<div className="empty-state">You haven't joined a group yet. Create one or enter a friend's code.</div>}
  </section>;
}
