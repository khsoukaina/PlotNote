import { useState } from "react";
import { getMovieInfo } from "../api";

export default function MovieSearch({ onMovieLoaded, currentMovie }) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true); setError("");
    try {
      const info = await getMovieInfo(query);
      onMovieLoaded(info); setQuery("");
    } catch { setError("❌ Film non trouvé."); }
    finally { setLoading(false); }
  };

  return (
    <div>
      <div className="cine-search-row">
        <input className="cine-input" placeholder="🔍 Titre du film..."
          value={query} onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === "Enter" && handleSearch()} />
        <button className="cine-btn-primary" onClick={handleSearch} disabled={loading}>
          {loading ? "⏳" : "Go"}
        </button>
      </div>
      {error && <p style={{ color:"#e50914", fontSize:13, margin:"4px 0" }}>{error}</p>}
      {currentMovie ? (
        <div className="cine-movie-card">
          {currentMovie.poster
            ? <img src={currentMovie.poster} alt={currentMovie.title} className="cine-poster" />
            : <div className="cine-poster-placeholder">🎬</div>}
          <div style={{ flex:1, minWidth:0 }}>
            <p className="cine-movie-title">{currentMovie.title}</p>
            <p className="cine-movie-overview">{currentMovie.overview?.substring(0,100)}...</p>
            <div className="cine-movie-meta">
              <span className="cine-badge">📅 {currentMovie.release_date?.split("-")[0]}</span>
              <span className="cine-badge green">⭐ {currentMovie.vote_average?.toFixed(1)}/10</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="cine-empty">
          <div className="cine-empty-icon">🍿</div>
          <p className="cine-empty-text">Cherche un film pour commencer !</p>
        </div>
      )}
    </div>
  );
}
