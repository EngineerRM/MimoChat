from sqlalchemy import Column, String, DateTime, Text
from sqlalchemy.sql import func
from ..core.database import Base


class Conversation(Base):
    __tablename__ = "conversations"
    
    id = Column(String, primary_key=True)
    title = Column(String, nullable=False)
    agent = Column(String, default="build")
    model = Column(String, default="mimo-auto")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
