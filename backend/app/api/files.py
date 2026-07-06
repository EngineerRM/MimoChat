from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
from typing import List
import uuid
import os
from datetime import datetime
from ..core.config import settings

router = APIRouter()


class FileResponse(BaseModel):
    id: str
    filename: str
    size: int
    content_type: str
    created_at: datetime


@router.post("/upload", response_model=FileResponse)
async def upload_file(file: UploadFile = File(...)):
    # Check file size
    content = await file.read()
    if len(content) > settings.MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400,
            detail=f"File size exceeds maximum allowed size of {settings.MAX_FILE_SIZE / 1024 / 1024}MB"
        )
    
    # Generate unique ID and save file
    file_id = str(uuid.uuid4())
    file_ext = os.path.splitext(file.filename)[1]
    filename = f"{file_id}{file_ext}"
    filepath = os.path.join(settings.UPLOAD_DIR, filename)
    
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    
    with open(filepath, "wb") as f:
        f.write(content)
    
    return FileResponse(
        id=file_id,
        filename=file.filename,
        size=len(content),
        content_type=file.content_type or "application/octet-stream",
        created_at=datetime.now()
    )


@router.get("/{file_id}")
async def get_file(file_id: str):
    # Find file by ID
    for filename in os.listdir(settings.UPLOAD_DIR):
        if filename.startswith(file_id):
            filepath = os.path.join(settings.UPLOAD_DIR, filename)
            with open(filepath, "rb") as f:
                content = f.read()
            return {
                "id": file_id,
                "filename": filename,
                "content": content.decode("utf-8", errors="ignore")
            }
    raise HTTPException(status_code=404, detail="File not found")


@router.delete("/{file_id}")
async def delete_file(file_id: str):
    for filename in os.listdir(settings.UPLOAD_DIR):
        if filename.startswith(file_id):
            filepath = os.path.join(settings.UPLOAD_DIR, filename)
            os.remove(filepath)
            return {"status": "deleted"}
    raise HTTPException(status_code=404, detail="File not found")
