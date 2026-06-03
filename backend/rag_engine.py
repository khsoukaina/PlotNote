# rag_engine.py
import os
from langchain_community.vectorstores import FAISS
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain.chains import RetrievalQA
from langchain.prompts import PromptTemplate
from llm_provider import get_llm
from dotenv import load_dotenv

load_dotenv()

VECTOR_STORE_PATH = os.getenv("VECTOR_STORE_PATH", "./data/faiss_index")

CINECOACH_PROMPT = PromptTemplate(
    input_variables=["context", "question"],
    template="""Tu es CineCoach, un assistant cinéphile intelligent.
Tu aides les spectateurs à comprendre un film EN COURS DE VISIONNAGE.

RÈGLES ABSOLUES :
- Ne révèle JAMAIS la fin ou des événements futurs (anti-spoiler strict)
- Réponds en max 3 phrases, clair et accessible
- Si tu ne sais pas, dis-le honnêtement
- Utilise uniquement le contexte fourni ci-dessous

CONTEXTE DU FILM :
{context}

QUESTION DU SPECTATEUR :
{question}

RÉPONSE (courte, sans spoiler) :"""
)

def load_rag_chain():
    """Charge le vector store et crée la chaîne RAG."""
    print("🔄 Chargement du RAG Engine...")
    
    embeddings = HuggingFaceEmbeddings(
        model_name="sentence-transformers/all-MiniLM-L6-v2"
    )
    
    if not os.path.exists(VECTOR_STORE_PATH):
        raise FileNotFoundError(
            f"Vector Store non trouvé à {VECTOR_STORE_PATH}. "
            "Lancez d'abord : python data_ingestion.py"
        )
    
    vectorstore = FAISS.load_local(
        VECTOR_STORE_PATH, 
        embeddings,
        allow_dangerous_deserialization=True
    )
    
    retriever = vectorstore.as_retriever(
        search_type="similarity",
        search_kwargs={"k": 4}
    )
    
    llm = get_llm()
    
    chain = RetrievalQA.from_chain_type(
        llm=llm,
        chain_type="stuff",
        retriever=retriever,
        chain_type_kwargs={"prompt": CINECOACH_PROMPT},
        return_source_documents=False
    )
    
    print("✅ RAG Engine prêt !")
    return chain


# Singleton pour éviter de recharger à chaque requête
_rag_chain = None

def get_rag_chain():
    global _rag_chain
    if _rag_chain is None:
        _rag_chain = load_rag_chain()
    return _rag_chain


def ask_cinecoach(movie_title: str, question: str, timestamp: int = 0) -> str:
    """
    Pose une question sur un film à CineCoach.
    
    Args:
        movie_title: Titre du film (ex: "The Dark Knight")
        question: Question du spectateur
        timestamp: Position en secondes dans le film
    
    Returns:
        Réponse texte de CineCoach
    """
    chain = get_rag_chain()
    
    enriched_question = f"[Film: {movie_title}] [Minute: {timestamp//60}] {question}"
    
    result = chain.invoke({"query": enriched_question})
    return result["result"]