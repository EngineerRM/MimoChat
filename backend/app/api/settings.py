from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional, Dict, Any
from ..core.database import async_session
from ..models.settings import UserSettings
from sqlalchemy import select
import httpx
import json

router = APIRouter()


class SettingsUpdate(BaseModel):
    theme: Optional[str] = None
    language: Optional[str] = None
    username: Optional[str] = None
    model: Optional[str] = None
    small_model: Optional[str] = None
    default_agent: Optional[str] = None
    system_prompt: Optional[str] = None
    permissions: Optional[Dict[str, Any]] = None
    providers: Optional[Dict[str, Any]] = None
    mcp_servers: Optional[Dict[str, Any]] = None
    shortcuts: Optional[Dict[str, Any]] = None
    experimental: Optional[Dict[str, Any]] = None


class SettingsResponse(BaseModel):
    id: str
    theme: str
    language: str
    username: Optional[str]
    model: str
    small_model: str
    default_agent: str
    system_prompt: Optional[str]
    permissions: Dict[str, Any]
    providers: Dict[str, Any]
    mcp_servers: Dict[str, Any]
    shortcuts: Dict[str, Any]
    experimental: Dict[str, Any]


class ProviderTest(BaseModel):
    base_url: str
    api_key: str
    model: str = "gpt-3.5-turbo"


async def get_or_create_settings() -> UserSettings:
    async with async_session() as session:
        result = await session.execute(
            select(UserSettings).where(UserSettings.id == "default")
        )
        settings = result.scalar_one_or_none()

        if not settings:
            settings = UserSettings(id="default")
            session.add(settings)
            await session.commit()
            await session.refresh(settings)

        return settings


@router.get("", response_model=SettingsResponse)
async def get_settings():
    settings = await get_or_create_settings()
    return settings


@router.put("", response_model=SettingsResponse)
async def update_settings(request: SettingsUpdate):
    async with async_session() as session:
        result = await session.execute(
            select(UserSettings).where(UserSettings.id == "default")
        )
        settings = result.scalar_one_or_none()

        if not settings:
            settings = UserSettings(id="default")
            session.add(settings)

        update_data = request.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(settings, key, value)

        await session.commit()
        await session.refresh(settings)
        return settings


@router.post("/test-provider")
async def test_provider(request: ProviderTest):
    """Test connection to an OpenAI-compatible provider."""
    try:
        url = f"{request.base_url.rstrip('/')}/v1/chat/completions"
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                url,
                json={
                    "model": request.model,
                    "messages": [{"role": "user", "content": "Say hi in 3 words"}],
                    "max_tokens": 20,
                },
                headers={
                    "Authorization": f"Bearer {request.api_key}",
                    "Content-Type": "application/json",
                },
            )
            if response.status_code == 200:
                data = response.json()
                content = data.get("choices", [{}])[0].get("message", {}).get("content", "")
                return {"status": "ok", "response": content}
            else:
                return {"status": "error", "message": f"HTTP {response.status_code}: {response.text[:200]}"}
    except Exception as e:
        return {"status": "error", "message": str(e)}
