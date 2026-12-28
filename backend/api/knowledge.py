
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from backend.rag.vector_store import (
    add_knowledge,
    search_knowledge,
    get_all_knowledge,
    delete_knowledge
)

router = APIRouter(prefix="/knowledge", tags=["Knowledge Base"])


class KnowledgeCreate(BaseModel):
    knowledge_id: str
    content: str


class KnowledgeSearch(BaseModel):
    query: str


@router.get("/")
def get_knowledge():
    try:
        return {
            "knowledge": get_all_knowledge()
        }

    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@router.post("/")
def create_knowledge(data: KnowledgeCreate):
    try:
        add_knowledge(data.content, data.knowledge_id)

        return {
            "message": "Knowledge added successfully!",
            "knowledge_id": data.knowledge_id
        }

    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@router.post("/search")
def search_knowledge_api(data: KnowledgeSearch):
    try:
        results = search_knowledge(data.query)

        return {
            "query": data.query,
            "results": results
        }

    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@router.delete("/{knowledge_id}")
def delete_knowledge_api(knowledge_id: str):
    try:
        deleted = delete_knowledge(knowledge_id)

        if not deleted:
            raise HTTPException(
                status_code=404,
                detail="Knowledge entry not found."
            )

        return {
            "message": "Knowledge deleted successfully!",
            "knowledge_id": knowledge_id
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))
