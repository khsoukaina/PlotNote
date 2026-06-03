// src/api.js
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export async function askCineCoach(movieTitle, question, timestamp = 0) {
  const res = await fetch(`${BASE_URL}/ask`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ movie_title: movieTitle, question, timestamp }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function getMovieInfo(title) {
  const res = await fetch(`${BASE_URL}/movie/info/${encodeURIComponent(title)}`);
  if (!res.ok) throw new Error("Film non trouvé");
  return res.json();
}

export async function getSuggestedQuestions(movieTitle, timestamp = 0) {
  const res = await fetch(
    `${BASE_URL}/suggested_questions/${encodeURIComponent(movieTitle)}?timestamp=${timestamp}`
  );
  return res.json();
}