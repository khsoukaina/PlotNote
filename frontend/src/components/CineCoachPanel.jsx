import { useState } from "react";
import MovieSearch   from "./MovieSearch";
import TimestampSync from "./TimestampSync";
import ChatBox       from "./ChatBox";

export default function CineCoachPanel({ onClose, onMovieLoaded, onNewMessage }) {
  const [activeTab,  setActiveTab]  = useState("chat");
  const [movieInfo,  setMovieInfo]  = useState(null);
  const [movieTitle, setMovieTitle] = useState("");
  const [timestamp,  setTimestamp]  = useState(0);

  const handleMovieLoaded = (info) => {
    setMovieInfo(info);
    setMovieTitle(info.title);
    setActiveTab("chat");
    onMovieLoaded?.();
  };

  return (
    <div style={{
      position: "fixed",
      top: 0, left: 0, right: 0, bottom: 0,
      background: "#141414",
      display: "flex",
      flexDirection: "column",
      overflow: "hidden",
      fontFamily: "Arial, sans-serif",
    }}>

      {/* ── Header draggable ── */}
      <div className="cine-panel-header">
        <div className="cine-panel-title">
          🎬 <span>Cine</span>Coach
          {movieInfo && (
            <span style={{ color:"#aaa", fontSize:11, fontWeight:400 }}>
              &nbsp;· {movieInfo.title}
            </span>
          )}
        </div>
        <div className="cine-panel-controls">
          <button
            className="cine-ctrl-btn cine-ctrl-close"
            onClick={onClose}
            title="Fermer"
          >✕</button>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="cine-tabs">
        {[
          { id:"chat",  label:"💬 Chat"  },
          { id:"movie", label:"🎥 Film"  },
          { id:"timer", label:"⏱ Timer" },
        ].map(t => (
          <button key={t.id}
            className={`cine-tab ${activeTab === t.id ? "active" : ""}`}
            onClick={() => setActiveTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ── Contenu ── */}
      <div className="cine-panel-body">
        {activeTab === "movie" && (
          <MovieSearch onMovieLoaded={handleMovieLoaded} currentMovie={movieInfo} />
        )}
        {activeTab === "timer" && (
          <TimestampSync
            timestamp={timestamp}
            onChange={setTimestamp}
            movieTitle={movieTitle}
          />
        )}
        {activeTab === "chat" && (
          <ChatBox
            movieTitle={movieTitle}
            movieInfo={movieInfo}
            timestamp={timestamp}
            onNewMessage={onNewMessage}
          />
        )}
      </div>

      {/* ── Poignée resize coin bas-droite ── */}
      <div style={{
        position: "absolute",
        bottom: 0, right: 0,
        width: 24, height: 24,
        cursor: "se-resize",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "flex-end",
        padding: 4,
        opacity: 0.5,
        zIndex: 999,
      }}>
        <svg width="12" height="12" viewBox="0 0 12 12">
          <path d="M11 1L1 11M7 1L1 7M11 5L5 11"
            stroke="#888" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      </div>

    </div>
  );
}
