import { useState, useEffect, useRef } from "react";
import { askCineCoach, getSuggestedQuestions } from "../api";

export default function ChatBox({ movieTitle, movieInfo, timestamp, onNewMessage }) {
  const [messages, setMessages] = useState([{
    role: "assistant",
    text: movieTitle ? `🎬 Prêt pour ${movieTitle} ! Pose tes questions 😄` : "👋 Charge un film dans 🎥 Film pour commencer."
  }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const chatEndRef = useRef(null);

  useEffect(() => {
    if (movieTitle) {
      setMessages([{ role:"assistant", text:`🎬 Film chargé : ${movieTitle}\nPose tes questions !` }]);
      getSuggestedQuestions(movieTitle, 0).then(d => setSuggestions(d.suggestions || []));
    }
  }, [movieTitle]);

  useEffect(() => {
    if (movieTitle && timestamp % 300 === 0 && timestamp > 0)
      getSuggestedQuestions(movieTitle, timestamp).then(d => setSuggestions(d.suggestions || []));
  }, [timestamp]);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior:"smooth" }); }, [messages, loading]);

  const send = async (q = input) => {
    if (!q.trim() || !movieTitle || loading) return;
    setInput("");
    setMessages(prev => [...prev, { role:"user", text:q }]);
    setLoading(true);
    try {
      const data = await askCineCoach(movieTitle, q, timestamp);
      setMessages(prev => [...prev, { role:"assistant", text:data.answer }]);
      onNewMessage?.();
    } catch {
      setMessages(prev => [...prev, { role:"assistant", text:"❌ Erreur de connexion. Vérifie le backend." }]);
    } finally { setLoading(false); }
  };

  return (
    <div style={{ display:"flex", flexDirection:"column", height:"100%" }}>
      <div className="cine-chat-messages" style={{ flex:1, overflowY:"auto", marginBottom:10 }}>
        {messages.map((msg, i) => (
          <div key={i} className={`cine-msg ${msg.role}`}>
            <div className="cine-msg-label">{msg.role === "user" ? "👤 Toi" : "🤖 CineCoach"}</div>
            {msg.text}
          </div>
        ))}
        {loading && (
          <div className="cine-msg assistant">
            <div className="cine-msg-label">🤖 CineCoach</div>
            <div className="cine-typing"><span/><span/><span/></div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>
      {suggestions.length > 0 && movieTitle && (
        <div className="cine-suggestions">
          {suggestions.slice(0,4).map((s,i) => (
            <button key={i} className="cine-sugg-btn" onClick={() => send(s)}>{s}</button>
          ))}
        </div>
      )}
      <div className="cine-chat-input-row">
        <input className="cine-chat-input"
          placeholder={movieTitle ? "Ta question... (Entrée)" : "Charge un film d'abord 🎬"}
          value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && send()}
          disabled={loading || !movieTitle} />
        <button className="cine-send-btn" onClick={() => send()}
          disabled={loading || !movieTitle || !input.trim()}>➤</button>
      </div>
    </div>
  );
}
