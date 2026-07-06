from sqlalchemy import Column, String, DateTime, Text, JSON
from sqlalchemy.sql import func
from ..core.database import Base


class UserSettings(Base):
    __tablename__ = "settings"
    
    id = Column(String, primary_key=True, default="default")
    theme = Column(String, default="dark")
    language = Column(String, default="ru")
    username = Column(String)
    model = Column(String, default="mimo-auto")
    small_model = Column(String, default="mimo-auto")
    default_agent = Column(String, default="build")
    system_prompt = Column(Text)
    permissions = Column(JSON, default=dict)
    providers = Column(JSON, default=dict)
    mcp_servers = Column(JSON, default=dict)
    shortcuts = Column(JSON, default=dict)
    experimental = Column(JSON, default=dict)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
