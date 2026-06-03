# data_ingestion.py
import pandas as pd
import os
import json
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import FAISS
from langchain_community.embeddings import HuggingFaceEmbeddings
from dotenv import load_dotenv

load_dotenv()

VECTOR_STORE_PATH = os.getenv("VECTOR_STORE_PATH", "./data/faiss_index")

def load_cmu_corpus(path: str = "./data/cmu_movies/plot_summaries.txt",
                    metadata_path: str = "./data/cmu_movies/movie.metadata.tsv"):
    """
    Charge le CMU Movie Summary Corpus.
    Télécharger sur : http://www.cs.cmu.edu/~ark/personas/data/MovieSummaries.tar.gz
    """
    print("📚 Chargement du CMU Movie Corpus...")
    
    # Charger les métadonnées
    metadata = {}
    with open(metadata_path, "r", encoding="utf-8") as f:
        for line in f:
            parts = line.strip().split("\t")
            if len(parts) >= 3:
                movie_id = parts[0]
                title = parts[2]
                metadata[movie_id] = {"title": title, "genres": parts[8] if len(parts) > 8 else ""}
    
    # Charger les résumés
    documents = []
    with open(path, "r", encoding="utf-8") as f:
        for line in f:
            parts = line.strip().split("\t", 1)
            if len(parts) == 2:
                movie_id, summary = parts
                title = metadata.get(movie_id, {}).get("title", "Unknown")
                doc_text = f"Film: {title}\n\nRésumé: {summary}"
                documents.append({
                    "text": doc_text,
                    "metadata": {
                        "movie_id": movie_id,
                        "title": title,
                        "source": "cmu_corpus"
                    }
                })
    
    print(f"✅ {len(documents)} films chargés depuis CMU Corpus")
    return documents


def load_subtitles(subtitle_dir: str = "./data/subtitles"):
    """Charge les fichiers SRT pour enrichir le contexte."""
    import srt
    documents = []
    
    if not os.path.exists(subtitle_dir):
        print("⚠️ Dossier subtitles non trouvé, skip.")
        return documents
    
    for filename in os.listdir(subtitle_dir):
        if filename.endswith(".srt"):
            movie_name = filename.replace(".srt", "").replace("_", " ")
            filepath = os.path.join(subtitle_dir, filename)
            try:
                with open(filepath, "r", encoding="utf-8", errors="ignore") as f:
                    subtitles = list(srt.parse(f.read()))
                
                # Grouper par blocs de 50 lignes pour le contexte
                chunk_size = 50
                for i in range(0, len(subtitles), chunk_size):
                    chunk = subtitles[i:i+chunk_size]
                    text = " ".join([s.content.replace("\n", " ") for s in chunk])
                    start_time = chunk[0].start.total_seconds()
                    documents.append({
                        "text": f"Film: {movie_name} [t={start_time:.0f}s]\nDialogue: {text}",
                        "metadata": {
                            "title": movie_name,
                            "timestamp_start": start_time,
                            "source": "subtitles"
                        }
                    })
            except Exception as e:
                print(f"⚠️ Erreur sur {filename}: {e}")
    
    print(f"✅ {len(documents)} chunks de sous-titres chargés")
    return documents


def build_vector_store():
    """Construit le FAISS vector store à partir des datasets."""
    from langchain.schema import Document
    
    print("🔨 Construction du Vector Store...")
    
    all_docs_raw = []
    all_docs_raw += load_cmu_corpus()
    all_docs_raw += load_subtitles()
    
    # Convertir en LangChain Documents
    splitter = RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=50)
    langchain_docs = []
    for d in all_docs_raw:
        chunks = splitter.create_documents([d["text"]], metadatas=[d["metadata"]])
        langchain_docs.extend(chunks)
    
    print(f"📦 {len(langchain_docs)} chunks à indexer...")
    
    # Embeddings open source (local, gratuit)
    embeddings = HuggingFaceEmbeddings(
        model_name="sentence-transformers/all-MiniLM-L6-v2"
    )
    
    # Créer le FAISS index
    vectorstore = FAISS.from_documents(langchain_docs, embeddings)
    vectorstore.save_local(VECTOR_STORE_PATH)
    print(f"✅ Vector Store sauvegardé dans {VECTOR_STORE_PATH}")
    return vectorstore


if __name__ == "__main__":
    build_vector_store()