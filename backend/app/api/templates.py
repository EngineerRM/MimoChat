from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import uuid
from datetime import datetime
from ..core.database import async_session
from ..models.template import PromptTemplate
from sqlalchemy import select, delete

router = APIRouter()


class TemplateCreate(BaseModel):
    name: str
    description: Optional[str] = None
    content: str
    category: str = "custom"


class TemplateResponse(BaseModel):
    id: str
    name: str
    description: Optional[str]
    content: str
    category: str
    created_at: datetime
    updated_at: Optional[datetime]


@router.get("", response_model=List[TemplateResponse])
async def list_templates():
    async with async_session() as session:
        result = await session.execute(
            select(PromptTemplate).order_by(PromptTemplate.name)
        )
        templates = result.scalars().all()
        return templates


@router.post("", response_model=TemplateResponse)
async def create_template(request: TemplateCreate):
    async with async_session() as session:
        template = PromptTemplate(
            id=str(uuid.uuid4()),
            name=request.name,
            description=request.description,
            content=request.content,
            category=request.category
        )
        session.add(template)
        await session.commit()
        await session.refresh(template)
        return template


@router.get("/{template_id}", response_model=TemplateResponse)
async def get_template(template_id: str):
    async with async_session() as session:
        result = await session.execute(
            select(PromptTemplate).where(PromptTemplate.id == template_id)
        )
        template = result.scalar_one_or_none()
        if not template:
            raise HTTPException(status_code=404, detail="Template not found")
        return template


@router.put("/{template_id}", response_model=TemplateResponse)
async def update_template(template_id: str, request: TemplateCreate):
    async with async_session() as session:
        result = await session.execute(
            select(PromptTemplate).where(PromptTemplate.id == template_id)
        )
        template = result.scalar_one_or_none()
        if not template:
            raise HTTPException(status_code=404, detail="Template not found")
        
        template.name = request.name
        template.description = request.description
        template.content = request.content
        template.category = request.category
        
        await session.commit()
        await session.refresh(template)
        return template


@router.delete("/{template_id}")
async def delete_template(template_id: str):
    async with async_session() as session:
        await session.execute(
            delete(PromptTemplate).where(PromptTemplate.id == template_id)
        )
        await session.commit()
        return {"status": "deleted"}
