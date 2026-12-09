import React, { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { io } from "socket.io-client";
import { Users, Copy, Vote, Armchair, Ticket } from "lucide-react";
import api, { SOCKET_URL } from "../api";

const seats = Array.from({length:48},(_,i)=>`${String.fromCharCode(65+Math.floor(i/12))}${String(i%12+1).padStart(2,"0")}`);

export default function GroupRoom({ user }) {
  const { id } = useParams();
  const [data,setData]=useState(null);
  const [selectedMovie,setSelectedMovie]=useState("");
  const [selectedSeats,setSelectedSeats]=useState([]);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [counts,setCounts]=useState({});
  const load=()=>api.get(`/groups/${id}`).then(r=>{setData(r.data);setCounts(r.data.voteCounts||{});}).catch(e=>setError(e.response?.data?.message||"Unable to load group."));
  useEffect(()=>{load();const socket=io(SOCKET_URL);socket.emit("joinGroup",id);socket.on("voteUpdated",d=>setCounts(d.voteCounts));return()=>socket.disconnect();},[id]);
  const totalVotes=Object.values(counts).reduce((a,b)=>a+b,0);
  const winner=useMemo(()=>Object.entries(counts).sort((a,b)=>b[1]-a[1])[0],[counts]);
  const movie=data?.movies?.find(m=>m._id===selectedMovie);
  const vote=async movieId=>{setError("");setNotice("");try{const r=await api.post(`/groups/${id}/vote`,{movieId});setCounts(r.data.voteCounts);setNotice("Your vote has been recorded!");}catch(e){setError(e.response?.data?.message||"Vote failed.");}};
  const toggleSeat=s=>setSelectedSeats(old=>old.includes(s)?old.filter(x=>x!==s):old.length<10?[...old,s]:old);
  const book=async()=>{setError("");setNotice("");try{const r=await api.post("/bookings",{movieId:selectedMovie,groupId:id,seats:selectedSeats});setNotice(`Booking confirmed! Total ₹${r.data.booking.totalAmount}. Each member's share is shown in My Bookings.`);setSelectedSeats([]);}catch(e){setError(e.response?.data?.message||"Booking failed.");}};
  if(!data) return <div className="center-screen">{error||"Loading group…"}</div>;
  return <section className="section page-section"><Link to="/groups" className="back-link">← Back to groups</Link>
    <div className="group-room-head"><div><div className="eyebrow">GROUP MOVIE ROOM</div><h1 className="page-title">{data.group.name}</h1><p className="muted"><Users size={15}/> {data.group.members.length} friends · Invite code <b>{data.group.inviteCode}</b> <button className="icon-btn" onClick={()=>navigator.clipboard?.writeText(data.group.inviteCode)}><Copy size={14}/></button></p></div><div className="vote-total">{totalVotes}<small>total votes</small></div></div>
    {error&&<p className="error-text">{error}</p>}{notice&&<p className="success-text">{notice}</p>}
    <h2 className="subheading"><Vote size={20}/> Vote for a movie</h2><div className="vote-grid">{data.movies.map(m=><div className="vote-card" key={m._id}><img src={m.poster} alt=""/><div><b>{m.title}</b><small>{m.genre}</small><div className="vote-bar"><span style={{width:`${totalVotes?(counts[m._id]||0)/totalVotes*100:0}%`}}/></div><small>{counts[m._id]||0} votes</small><button className="btn btn-small full-btn" onClick={()=>vote(m._id)}>Vote</button></div></div>)}</div>
    {winner&&<p className="winner-note">Leading movie: <b>{data.movies.find(m=>m._id===winner[0])?.title||"—"}</b> ({winner[1]} votes)</p>}
    <div className="booking-layout"><div><h2 className="subheading"><Armchair size={20}/> Select seats</h2><p className="muted">Choose a movie first, then select up to 10 seats. Blue seats are selected.</p><label className="field-label">Movie<select value={selectedMovie} onChange={e=>{setSelectedMovie(e.target.value);setSelectedSeats([]);}}><option value="">Choose a movie</option>{data.movies.map(m=><option key={m._id} value={m._id}>{m.title} — ₹{m.ticketPrice}/seat</option>)}</select></label>
      <div className="screen">SCREEN THIS WAY</div><div className="seat-grid">{seats.map(s=><button key={s} disabled={!selectedMovie} onClick={()=>toggleSeat(s)} className={`seat ${selectedSeats.includes(s)?"selected":""}`}>{s}</button>)}</div><div className="seat-legend"><span>□ Available</span><span className="selected-legend">■ Selected</span></div></div>
      <aside className="panel summary-panel"><div className="eyebrow">BOOKING SUMMARY</div><h3>{movie?.title||"Choose a movie"}</h3><p className="muted">{selectedSeats.length} seats selected</p><div className="summary-row"><span>Price per seat</span><b>₹{movie?.ticketPrice||0}</b></div><div className="summary-row"><span>Total amount</span><b>₹{(movie?.ticketPrice||0)*selectedSeats.length}</b></div><div className="summary-row"><span>Group members</span><b>{data.group.members.length}</b></div><div className="summary-row"><span>Each person's share</span><b>₹{movie&&selectedSeats.length?(movie.ticketPrice*selectedSeats.length/data.group.members.length).toFixed(2):"0.00"}</b></div><button className="btn full-btn" disabled={!selectedMovie||!selectedSeats.length} onClick={book}><Ticket size={16}/> Confirm demo booking</button><small className="muted">Demo only — no real payment is collected.</small></aside>
    </div>
  </section>;
}
