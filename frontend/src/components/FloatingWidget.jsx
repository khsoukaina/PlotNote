import { useState, useEffect, useRef } from "react";
import CineCoachPanel from "./CineCoachPanel";

const isElectron = typeof window !== "undefined" && window.electronAPI;

export default function FloatingWidget() {
  const [isOpen,   setIsOpen]   = useState(false);
  const [hasMovie, setHasMovie] = useState(false);
  const [unread,   setUnread]   = useState(0);
  const dragMoved   = useRef(false);
  const dragActive  = useRef(false);
  const mouseDownTs = useRef(0);

  useEffect(() => {
    const onMouseUp = () => {
      if (!dragActive.current) return;
      dragActive.current = false;
      if (isElectron) window.electronAPI.stopDrag();
    };
    window.addEventListener("mouseup", onMouseUp);
    return () => window.removeEventListener("mouseup", onMouseUp);
  }, []);

  const handleMouseDown = (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    dragMoved.current   = false;
    dragActive.current  = true;
    mouseDownTs.current = Date.now();
    if (isElectron) window.electronAPI.startDrag();
    window.addEventListener("mousemove",
      () => { dragMoved.current = true; }, { once: true });
  };

  const handleClick = (e) => {
    e.stopPropagation();
    if (dragMoved.current || Date.now() - mouseDownTs.current > 250) return;
    setIsOpen(true);
    setUnread(0);
    if (isElectron) window.electronAPI.openPanel();
  };

  const closePanel = () => {
    setIsOpen(false);
    if (isElectron) window.electronAPI.closePanel();
  };

  if (!isOpen) {
    return (
      <div style={{
        width: "100vw", height: "100vh",
        display: "flex", alignItems: "center", justifyContent: "center",
        background: "transparent",
      }}>
        <svg
          width="58" height="58"
          viewBox="0 0 58 58"
          style={{ cursor:"pointer", display:"block", overflow:"visible" }}
          onMouseDown={handleMouseDown}
          onClick={handleClick}
        >
          <defs>
            <radialGradient id="g" cx="38%" cy="35%" r="65%">
              <stop offset="0%"   stopColor="#ff3535" />
              <stop offset="100%" stopColor="#8b0000" />
            </radialGradient>
            <filter id="sh" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="3"
                floodColor="rgba(0,0,0,0.5)" />
            </filter>
          </defs>

          <circle cx="29" cy="29" r="27"
            fill="url(#g)" filter="url(#sh)" />

          <ellipse cx="22" cy="19" rx="8" ry="5"
            fill="rgba(255,255,255,0.2)" />

          <text x="29" y="35" textAnchor="middle"
            fontSize="20" style={{ userSelect:"none" }}>
            🎬
          </text>

          {unread > 0 && <>
            <circle cx="45" cy="13" r="8" fill="#1db954" />
            <text x="45" y="17" textAnchor="middle"
              fontSize="9" fill="white" fontWeight="bold">{unread}</text>
          </>}

          {hasMovie && (
            <circle cx="29" cy="29" r="27" fill="none"
              stroke="rgba(229,9,20,0.5)" strokeWidth="2">
              <animate attributeName="r"
                from="27" to="36" dur="2s" repeatCount="indefinite"/>
              <animate attributeName="opacity"
                from="0.6" to="0" dur="2s" repeatCount="indefinite"/>
            </circle>
          )}
        </svg>
      </div>
    );
  }

  return (
    <CineCoachPanel
      onClose={closePanel}
      onMovieLoaded={() => setHasMovie(true)}
      onNewMessage={() => setUnread(n => n + 1)}
    />
  );
}
