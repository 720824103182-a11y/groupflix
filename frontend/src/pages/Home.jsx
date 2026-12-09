import React, { useEffect, useMemo, useState } from "react";
import { Search, Users, Sparkles } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";
import MovieCard from "../components/MovieCard";

export default function Home({ user }) {
  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("All");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => { api.get("/movies").then(r => setMovies(r.data.movies)).catch(() => setError("Could not load movies. Check that the backend and MongoDB are running.")); }, []);
  const genres = useMemo(() => ["All", ...new Set(movies.map(m => m.genre))], [movies]);
  const shown = movies.filter(m => m.title.toLowerCase().includes(search.toLowerCase()) && (genre === "All" || m.genre === genre));

  return <div>
    <section className="hero">
      <div className="hero-content"><div className="eyebrow"><Sparkles size={15}/> YOUR FRIEND GROUP'S MOVIE HUB</div>
        <h1>Big screen.<br/><span>Best company.</span></h1>
        <p>Find a movie, bring your friends together, vote as a group and split the cost. Movie plans made easy.</p>
        <div className="hero-actions"><a href="#movies" className="btn">Explore movies</a><Link to={user ? "/groups" : "/register"} className="btn btn-outline"><Users size={17}/> Create a group</Link></div>
      </div>
      <div className="hero-art"><div className="ticket-art"><span>GROUP</span><strong>FLIX</strong><div className="ticket-line"></div><small>YOUR NIGHT. YOUR CREW.</small><div className="ticket-holes"></div></div><div className="floating f-one">✦ Friends first</div><div className="floating f-two">● Vote together</div></div>
    </section>
    <section className="how-strip"><div><b>01</b><span>Pick a movie</span></div><div><b>02</b><span>Invite your crew</span></div><div><b>03</b><span>Split the bill</span></div></section>
    <section id="movies" className="section">
      <div className="section-heading"><div><div className="eyebrow">NOW SHOWING</div><h2>Find your next <span>favourite</span></h2></div><div className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search movies…"/></div></div>
      <div className="filter-row">{genres.map(g=><button key={g} onClick={()=>setGenre(g)} className={`filter-chip ${genre===g?"active":""}`}>{g}</button>)}</div>
      {error && <p className="error-text">{error}</p>}
      <div className="movie-grid">{shown.map(movie=><MovieCard key={movie._id} movie={movie} onBook={()=>navigate(user?"/groups":"/login")}/>)}</div>
      {!shown.length && !error && <div className="empty-state">No movies match your search.</div>}
    </section>
  </div>;
}
