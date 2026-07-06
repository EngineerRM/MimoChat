from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import uuid
from datetime import datetime
from ..core.database import get_db, async_session
from ..models.conversation import Conversation
from ..models.message import Message
from sqlalchemy import select, delete
from sqlalchemy.ext.asyncio import AsyncSession

router = APIRouter()


class ConversationCreate(BaseModel):
    title: str
    agent: str = "build"
    model: str = "mimo-auto"


class ConversationResponse(BaseModel):
    id: str
    title: str
    agent: str
    model: str
    created_at: datetime
    updated_at: Optional[datetime]


class MessageCreate(BaseModel):
    role: str
    content: str


class MessageResponse(BaseModel):
    id: str
    role: str
    content: str
    created_at: datetime


@router.get("", response_model=List[ConversationResponse])
async def list_conversations():
    async with async_session() as session:
        result = await session.execute(
            select(Conversation).order_by(Conversation.updated_at.desc())
        )
        conversations = result.scalars().all()
        return conversations


@router.post("", response_model=ConversationResponse)
async def create_conversation(request: ConversationCreate):
    async with async_session() as session:
        conversation = Conversation(
            id=str(uuid.uuid4()),
            title=request.title,
            agent=request.agent,
            model=request.model
        )
        session.add(conversation)
        await session.commit()
        await session.refresh(conversation)
        return conversation


@router.get("/{conversation_id}", response_model=ConversationResponse)
async def get_conversation(conversation_id: str):
    async with async_session() as session:
        result = await session.execute(
            select(Conversation).where(Conversation.id == conversation_id)
        )
        conversation = result.scalar_one_or_none()
        if not conversation:
            raise HTTPException(status_code=404, detail="Conversation not found")
        return conversation


@router.delete("/{conversation_id}")
async def delete_conversation(conversation_id: str):
    async with async_session() as session:
        # Delete messages first
        await session.execute(
            delete(Message).where(Message.conversation_id == conversation_id)
        )
        # Delete conversation
        await session.execute(
            delete(Conversation).where(Conversation.id == conversation_id)
        )
        await session.commit()
        return {"status": "deleted"}


@router.get("/{conversation_id}/messages", response_model=List[MessageResponse])
async def list_messages(conversation_id: str):
    async with async_session() as session:
        result = await session.execute(
            select(Message)
            .where(Message.conversation_id == conversation_id)
            .order_by(Message.created_at)
        )
        messages = result.scalars().all()
        return messages


@router.post("/{conversation_id}/messages", response_model=MessageResponse)
async def create_message(conversation_id: str, request: MessageCreate):
    async with async_session() as session:
        message = Message(
            id=str(uuid.uuid4()),
            conversation_id=conversation_id,
            role=request.role,
            content=request.content
        )
        session.add(message)
        await session.commit()
        await session.refresh(message)
        return message
