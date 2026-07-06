from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import List
import json
import uuid
from ..core.mimo_client import mimo_client
from ..core.database import async_session
from ..models.message import Message

router = APIRouter()


class ChatRequest(BaseModel):
    conversation_id: str
    messages: List[dict]
    model: str = "mimo-auto"
    max_tokens: int = 4096
    temperature: float = 0.7


@router.post("")
async def chat(request: ChatRequest):
    async def generate():
        full_content = ""
        try:
            async for chunk in mimo_client.chat(
                messages=request.messages,
                model=request.model,
                stream=True,
                max_tokens=request.max_tokens,
                temperature=request.temperature,
            ):
                if chunk.get("done"):
                    break

                if chunk.get("error"):
                    yield f"data: {json.dumps({'error': chunk['error']})}\n\n"
                    return

                if "choices" in chunk and chunk["choices"]:
                    delta = chunk["choices"][0].get("delta", {})
                    content = delta.get("content", "")
                    if content:
                        full_content += content
                        yield f"data: {json.dumps({'content': content})}\n\n"

                elif "content" in chunk and chunk.get("role") == "assistant":
                    content = chunk["content"]
                    full_content += content
                    yield f"data: {json.dumps({'content': content})}\n\n"

        except Exception as e:
            yield f"data: {json.dumps({'error': str(e)})}\n\n"
            return

        if full_content:
            try:
                async with async_session() as session:
                    msg = Message(
                        id=str(uuid.uuid4()),
                        conversation_id=request.conversation_id,
                        role="assistant",
                        content=full_content,
                    )
                    session.add(msg)
                    await session.commit()
            except Exception:
                pass

        yield f"data: {json.dumps({'done': True})}\n\n"

    return StreamingResponse(generate(), media_type="text/event-stream")


@router.websocket("/ws/{conversation_id}")
async def websocket_chat(websocket: WebSocket, conversation_id: str):
    await websocket.accept()
    try:
        while True:
            data = await websocket.receive_text()
            request = json.loads(data)

            messages = request.get("messages", [])
            model = request.get("model", "mimo-auto")

            full_content = ""
            async for chunk in mimo_client.chat(
                messages=messages, model=model, stream=True
            ):
                if chunk.get("done"):
                    break
                if chunk.get("error"):
                    await websocket.send_text(json.dumps({"type": "error", "error": chunk["error"]}))
                    break
                if "choices" in chunk and chunk["choices"]:
                    delta = chunk["choices"][0].get("delta", {})
                    content = delta.get("content", "")
                    if content:
                        full_content += content
                        await websocket.send_text(json.dumps({"type": "chunk", "content": content}))

            if full_content:
                try:
                    async with async_session() as session:
                        msg = Message(
                            id=str(uuid.uuid4()),
                            conversation_id=conversation_id,
                            role="assistant",
                            content=full_content,
                        )
                        session.add(msg)
                        await session.commit()
                except Exception:
                    pass

            await websocket.send_text(json.dumps({"type": "done"}))

    except WebSocketDisconnect:
        pass
