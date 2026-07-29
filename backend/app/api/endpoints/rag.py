# backend/app/api/endpoints/rag.py
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.services.rag_service import RAGService

router = APIRouter(prefix="/rag", tags=["RAG Knowledge Base"])
rag_service = RAGService()

class QueryRequest(BaseModel):
    query: str
    k: int = 3

class QueryResponse(BaseModel):
    query: str
    context: str
    sources: list[str] = []

@router.post("/search", response_model=QueryResponse)
async def search_knowledge_base(request: QueryRequest):
    """
    Search the Mauritius knowledge base for relevant information.
    
    Use this to find:
    - Budget 2026/2027 guidelines
    - Coral restoration protocols
    - Monitoring requirements
    - Legal frameworks
    """
    try:
        context = rag_service.retrieve_context(request.query, k=request.k)
        
        return QueryResponse(
            query=request.query,
            context=context,
            sources=["mauritius_rag_db"]
        )
    except Exception as e:
        raise HTTPException(500, detail=f"Search failed: {str(e)}")

@router.get("/budget")
async def get_budget_info():
    """Get Mauritius Budget 2026/2027 blue economy information."""
    return {
        "context": rag_service.get_budget_guidelines()
    }

@router.get("/restoration-protocols")
async def get_restoration_protocols():
    """Get coral restoration best practices."""
    return {
        "context": rag_service.get_restoration_protocols()
    }

@router.get("/monitoring")
async def get_monitoring_requirements():
    """Get monitoring and maintenance requirements."""
    return {
        "context": rag_service.get_monitoring_requirements()
    }