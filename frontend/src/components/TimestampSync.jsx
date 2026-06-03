import { useState, useEffect, useRef } from "react";

export default function TimestampSync({ timestamp, onChange, movieTitle }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (isPlaying) { timerRef.current = setInterval(() => onChange(t => t + 1), 1000); }
    else { clearInterval(timerRef.current); }
    return () => clearInterval(timerRef.current);
  }, [isPlaying]);

  const fmt = s =>
    `${String(Math.floor(s/3600)).padStart(2,"0")}:${String(Math.floor((s%3600)/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;

  if (!movieTitle) return (
    <div className="cine-empty">
      <div className="cine-empty-icon">⏱</div>
      <p className="cine-empty-text">Charge d'abord un film dans 🎥 Film</p>
    </div>
  );

  return (
    <div>
      <div className="cine-timer-box">
        <div className="cine-timer-display">{fmt(timestamp)}</div>
        <div className="cine-timer-controls">
          <button className={`cine-btn-play ${isPlaying ? "pause" : ""}`}
            onClick={() => setIsPlaying(v => !v)}>
            {isPlaying ? "⏸" : "▶"}
          </button>
          <input type="range" className="cine-slider" min={0} max={10800}
            value={timestamp} onChange={e => onChange(Number(e.target.value))} />
          <button onClick={() => { onChange(0); setIsPlaying(false); }}
            style={{ background:"none", border:"none", color:"#777", cursor:"pointer", fontSize:18 }}>↺</button>
        </div>
      </div>
      <div style={{ color:"#555", fontSize:12, textAlign:"center", marginBottom:12 }}>
        Synchronise ce timer avec ton film
      </div>
      <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
        {[5,10,15,30,45,60,90].map(min => (
          <button key={min} className="cine-sugg-btn" onClick={() => onChange(min*60)}>{min}min</button>
        ))}
      </div>
    </div>
  );
}
