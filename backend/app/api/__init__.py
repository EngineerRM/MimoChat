from fastapi import APIRouter
from .chat import router as chat_router
from .conversations import router as conversations_router
from .templates import router as templates_router
from .files import router as files_router
from .settings import router as settings_router

api_router = APIRouter()

api_router.include_router(chat_router, prefix="/chat", tags=["chat"])
api_router.include_router(conversations_router, prefix="/conversations", tags=["conversations"])
api_router.include_router(templates_router, prefix="/templates", tags=["templates"])
api_router.include_router(files_router, prefix="/files", tags=["files"])
api_router.include_router(settings_router, prefix="/settings", tags=["settings"])
