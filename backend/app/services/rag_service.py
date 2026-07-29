from langchain_community.vectorstores import Chroma
from langchain_community.embeddings import OllamaEmbeddings
from pathlib import Path
import os

class RAGService:
    def __init__(self, db_path: str = "./mauritius_rag_db"):
        self.db_path = db_path
        self.vectorstore = None
        self._load_database()
    
    def _load_database(self):
        if not Path(self.db_path).exists():
            print(f"⚠️ RAG DB not found at {self.db_path}. Run 'python ingest_knowledge.py' first.")
            return
        
        try:
            embeddings = OllamaEmbeddings(model="nomic-embed-text")
            self.vectorstore = Chroma(
                persist_directory=self.db_path,
                embedding_function=embeddings
            )
            print(f"✅ RAG service loaded: {self.db_path}")
        except Exception as e:
            print(f"⚠️ RAG load error: {e}")
            self.vectorstore = None
    
    def retrieve_context(self, query: str, k: int = 3) -> str:
        if not self.vectorstore:
            return "RAG database not available."
        
        try:
            docs = self.vectorstore.similarity_search(query, k=k)
            if not docs:
                return f"No guidelines found for: {query}"
            return "\n\n---\n\n".join([doc.page_content for doc in docs])
        except Exception as e:
            return f"RAG error: {e}"
    
    def get_budget_guidelines(self) -> str:
        return self.retrieve_context("Mauritius Budget 2026 blue economy coral restoration")
    
    def get_restoration_protocols(self) -> str:
        return self.retrieve_context("coral restoration outplanting protocols Mauritius")