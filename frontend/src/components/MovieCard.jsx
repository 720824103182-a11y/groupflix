
import React from "react";
import { Star, Clock, Ticket } from "lucide-react";

export default function MovieCard({ movie, onBook }) {
  return (
    <article className="movie-card">
      <div className="poster-wrap">
        <img
          src={movie.poster}
          alt={movie.title}
          onError={(e) => {
            e.currentTarget.src =
              "https://placehold.co/600x800/202033/ffffff?text=GroupFlix";
          }}
        />

        <span className="rating">
          <Star size={13} fill="currentColor" />
          {movie.rating}
        </span>
      </div>

      <div className="movie-info">
        <div className="movie-meta">
          {movie.genre} · {movie.language}
        </div>

        <h3>{movie.title}</h3>

        <p>
          <Clock size={14} />
          {movie.duration}
          <span className="price">
            ₹{movie.ticketPrice}
          </span>
        </p>

        <button
          className="btn full-btn"
          onClick={() => onBook(movie)}
        >
          <Ticket size={16} />
          Book with friends
        </button>
      </div>
    </article>
  );
}
