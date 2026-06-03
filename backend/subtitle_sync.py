# subtitle_sync.py
import srt
import os
from datetime import timedelta
from typing import Optional

def parse_srt_file(filepath: str) -> list:
    """Parse un fichier SRT et retourne la liste des sous-titres."""
    with open(filepath, "r", encoding="utf-8", errors="ignore") as f:
        content = f.read()
    return list(srt.parse(content))

def get_scene_at_timestamp(movie_title: str, timestamp_seconds: int, 
                            subtitle_dir: str = "./data/subtitles",
                            window_seconds: int = 30) -> Optional[str]:
    """
    Retourne les dialogues autour d'un timestamp donné.
    Cherche dans subtitle_dir un fichier SRT correspondant au titre.
    """
    # Chercher le fichier SRT
    srt_path = None
    search_name = movie_title.lower().replace(" ", "_")
    
    if os.path.exists(subtitle_dir):
        for f in os.listdir(subtitle_dir):
            if search_name in f.lower() and f.endswith(".srt"):
                srt_path = os.path.join(subtitle_dir, f)
                break
    
    if not srt_path:
        return None
    
    subtitles = parse_srt_file(srt_path)
    
    # Récupérer les sous-titres dans la fenêtre de temps
    ts = timedelta(seconds=timestamp_seconds)
    window = timedelta(seconds=window_seconds)
    
    relevant = [
        s.content.replace("\n", " ")
        for s in subtitles
        if ts - window <= s.start <= ts + window
    ]
    
    if relevant:
        return f"Scène actuelle [{timestamp_seconds//60}min{timestamp_seconds%60}s] : " + " | ".join(relevant)
    return None