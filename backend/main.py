from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import httpx
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="CineCoach API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class QuestionRequest(BaseModel):
    movie_title: str
    question: str
    timestamp: Optional[int] = 0


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "CineCoach API 🎬"}


@app.post("/ask")
async def ask_question(req: QuestionRequest):
    try:
        from groq import Groq
        client = Groq(api_key=os.getenv("GROQ_API_KEY"))
        minute = req.timestamp // 60

        prompt = f"""Tu es CineCoach, un assistant cinéphile intelligent.
Tu aides les spectateurs à comprendre un film EN COURS DE VISIONNAGE.

RÈGLES ABSOLUES :
- Ne révèle JAMAIS la fin ou des événements futurs (anti-spoiler strict)
- Réponds en max 3 phrases, clair et accessible
- Si tu ne sais pas, dis-le honnêtement

Film : {req.movie_title}
Minute actuelle : {minute}
Question : {req.question}

Réponse courte et sans spoiler :"""

        response = client.chat.completions.create(
            model=os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile"),
            messages=[{"role": "user", "content": prompt}],
            max_tokens=300,
            temperature=0.3,
        )
        answer = response.choices[0].message.content
        return {"answer": answer, "movie": req.movie_title, "timestamp": req.timestamp}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/movie/info/{title}")
async def get_movie_info(title: str):
    tmdb_key = os.getenv("TMDB_API_KEY")
    if not tmdb_key or tmdb_key == "fake_disabled":
        return {
            "id": 0,
            "title": title,
            "overview": f"Film : {title}. Pose tes questions à CineCoach !",
            "release_date": "",
            "poster": None,
            "vote_average": 0
        }

    async with httpx.AsyncClient() as client:

        # Chercher d'abord en anglais pour plus de précision
        for lang in ["en-US", "fr-FR"]:
            r = await client.get(
                "https://api.themoviedb.org/3/search/movie",
                params={
                    "api_key": tmdb_key,
                    "query": title,
                    "language": lang,
                    "include_adult": False
                }
            )
            results = r.json().get("results", [])

            if results:
                # Trouver le meilleur match par titre exact (insensible à la casse)
                title_lower = title.lower().strip()
                exact = [
                    m for m in results
                    if m.get("title","").lower().strip() == title_lower
                    or m.get("original_title","").lower().strip() == title_lower
                ]
                # Prendre le match exact sinon le premier résultat
                movie = exact[0] if exact else results[0]

                return {
                    "id": movie["id"],
                    "title": movie.get("title", title),
                    "overview": movie.get("overview", "Aucune description disponible."),
                    "release_date": movie.get("release_date", ""),
                    "poster": f"https://image.tmdb.org/t/p/w500{movie['poster_path']}"
                              if movie.get("poster_path") else None,
                    "vote_average": movie.get("vote_average", 0)
                }

        raise HTTPException(status_code=404, detail=f"Film '{title}' non trouvé")


@app.get("/suggested_questions/{movie_title}")
def get_suggested_questions(movie_title: str, timestamp: int = 0):
    minute = timestamp // 60
    questions = [
        "C'est qui ce personnage ?",
        "Pourquoi il fait ça ?",
        "Où se passe cette scène ?",
        "C'est une référence à quoi ?",
        "Quel acteur joue ce rôle ?",
    ]
    if minute < 15:
        questions.insert(0, "De quoi parle ce film ?")
    elif minute > 60:
        questions.insert(0, "Qu'est-ce qui s'est passé avant ?")
    return {"movie": movie_title, "timestamp": timestamp, "suggestions": questions[:5]}
