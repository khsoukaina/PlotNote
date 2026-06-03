# llm_provider.py
import os
from dotenv import load_dotenv

load_dotenv()

def get_llm():
    """
    Retourne le LLM selon la config .env
    Options :
      - "groq"   → LLaMA3 via Groq API (gratuit, cloud, 800 tokens/sec)
      - "ollama" → LLaMA3 local via Ollama (100% offline, 0 coût)
    """
    provider = os.getenv("LLM_PROVIDER", "groq")
    
    if provider == "groq":
        from langchain_groq import ChatGroq
        print("🚀 LLM: Groq (LLaMA3 cloud ultra-rapide)")
        return ChatGroq(
            api_key=os.getenv("GROQ_API_KEY"),
            model_name=os.getenv("GROQ_MODEL", "llama3-70b-8192"),
            temperature=0.3,
            max_tokens=512,
            streaming=True
        )
    
    elif provider == "ollama":
        from langchain_community.llms import Ollama
        print("🦙 LLM: Ollama local (100% privé)")
        return Ollama(
            base_url=os.getenv("OLLAMA_BASE_URL", "http://localhost:11434"),
            model=os.getenv("OLLAMA_MODEL", "llama3"),
            temperature=0.3,
        )
    
    else:
        raise ValueError(f"LLM_PROVIDER inconnu : {provider}. Utiliser 'groq' ou 'ollama'")