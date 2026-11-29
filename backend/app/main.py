from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="VoxFlow API", version="0.1.0", description="Optional local API foundation for VoxFlow integrations.")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "voxflow-api"}


@app.get("/api/capabilities")
def capabilities() -> dict[str, object]:
    """Report integrations honestly; no AI or transcription service is configured."""
    return {
        "browser_speech": "frontend",
        "ai_formatting": False,
        "local_whisper": False,
        "message": "No transcription or AI service is configured on this API.",
    }
