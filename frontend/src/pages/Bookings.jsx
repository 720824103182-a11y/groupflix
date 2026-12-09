import React, { useEffect, useState } from "react";
import { Ticket, Users } from "lucide-react";
import api from "../api";

export default function Bookings() {
  const [bookings,setBookings]=useState([]);
  const [error,setError]=useState("");
  useEffect(()=>{api.get("/bookings").then(r=>setBookings(r.data.bookings)).catch(()=>setError("Could not load bookings."));},[]);
  return <section className="section page-section"><div className="eyebrow">YOUR TICKETS</div><h1 className="page-title">My <span>bookings</span></h1><p className="muted">Your movie plans, all in one place.</p>{error&&<p className="error-text">{error}</p>}
    <div className="booking-list">{bookings.map(b=><article className="panel booking-card" key={b._id}><img src={b.movie?.poster} alt=""/><div className="booking-main"><span className="confirmed">● CONFIRMED</span><h3>{b.movie?.title}</h3><p className="muted">{b.group?.name||"Personal booking"} · {new Date(b.createdAt).toLocaleString()}</p><p><b>Seats:</b> {b.seats.join(", ")}</p><p><b>Total:</b> ₹{b.totalAmount}</p><div className="shares"><b><Users size={15}/> Cost split</b>{b.members.map(m=><span key={m._id||m.user?._id}>{m.user?.name||"Member"}: ₹{m.share.toFixed(2)}</span>)}</div></div></article>)}</div>
    {!bookings.length&&!error&&<div className="empty-state"><Ticket size={28}/><p>No bookings yet. Create a group and plan your first movie night!</p></div>}
  </section>;
}
