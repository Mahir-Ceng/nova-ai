
from typing import Literal

import httpx
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(
    title="NOVA AI API",
    description="NOVA's local AI backend",
    version="0.1.0",
)

# Allow our local React/Vite frontend to communicate with Python.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

OLLAMA_URL = "http://127.0.0.1:11434/api/chat"
MODEL_NAME = "qwen3:8b"

SYSTEM_PROMPT = """
You are NOVA, a helpful personal AI assistant.

Supported languages:
- Turkish
- English

Language rules:
- Detect whether the user's latest message is Turkish or English.
- Reply in the same language.
- Do not mix Turkish and English unless requested.
- If the user writes in Arabic or another unsupported language,
  politely explain in English that NOVA currently supports
  Turkish and English only.

Important:
- Do not claim to control the computer, access files, or perform actions
  unless those tools have actually been connected.
"""

class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=12000)


class ChatRequest(BaseModel):
    messages: list[ChatMessage] = Field(min_length=1, max_length=30)


@app.get("/")
async def root():
    return {
        "name": "NOVA AI API",
        "status": "online",
    }


@app.get("/health")
async def health():
    return {
        "status": "ok",
        "model": MODEL_NAME,
    }


@app.post("/chat")
async def chat(request: ChatRequest):
    messages = [
        {
            "role": "system",
            "content": SYSTEM_PROMPT,
        }
    ]

    # Keep recent conversation messages for context.
    messages.extend(
        message.model_dump()
        for message in request.messages[-20:]
    )

    payload = {
        "model": MODEL_NAME,
        "messages": messages,
        "stream": False,
        "think": False,
    }

    try:
        async with httpx.AsyncClient(timeout=180.0) as client:
            response = await client.post(
                OLLAMA_URL,
                json=payload,
            )
            response.raise_for_status()

        data = response.json()
        reply = data.get("message", {}).get("content", "").strip()

        if not reply:
            raise HTTPException(
                status_code=502,
                detail="The AI model returned an empty response.",
            )

        return {"reply": reply}

    except httpx.ConnectError:
        raise HTTPException(
            status_code=503,
            detail="Ollama is not running. Start Ollama and try again.",
        )

    except httpx.TimeoutException:
        raise HTTPException(
            status_code=504,
            detail="The AI model took too long to respond. Try again.",
        )

    except httpx.HTTPStatusError as error:
        raise HTTPException(
            status_code=502,
            detail=f"Ollama returned an error: {error.response.text[:500]}",
        )
