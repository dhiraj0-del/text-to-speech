
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from services.tts_service import generate_speech
import os

# Initialize FastAPI
app = FastAPI(
    title="Text to Speech API",
    description="A Python backend for converting text into speech.",
    version="1.0.0"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://localhost:5173",
    "https://text-to-speech-tan-rho.vercel.app"
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Audio directory configuration
BASE_DIR = os.path.dirname(os.path.realpath(__file__))
AUDIO_DIR = os.path.join(BASE_DIR, "generated_audio")

os.makedirs(AUDIO_DIR, exist_ok=True)

# Serve generated audio files
app.mount(
    "/audio",
    StaticFiles(directory=AUDIO_DIR),
    name="audio"
)


# TTS Request Model
class TTSRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=500)
    language: str
    voice: str


# Home Endpoint
@app.get("/")
def home():
    return {
        "message": "Text to Speech API is running!"
    }


# Health Check Endpoint
@app.get("/api/health")
def health_check():
    return {
        "status": "ok"
    }
# Available Voices Endpoint
@app.get("/api/voices")
def get_voices():
    return {
        "en-US": [
            {"name": "Aria (Female)", "id": "en-US-AriaNeural"},
            {"name": "Guy (Male)", "id": "en-US-GuyNeural"}
        ],
        "en-GB": [
            {"name": "Sonia (Female)", "id": "en-GB-SoniaNeural"},
            {"name": "Ryan (Male)", "id": "en-GB-RyanNeural"}
        ],
        "hi-IN": [
            {"name": "Swara (Female)", "id": "hi-IN-SwaraNeural"},
            {"name": "Madhur (Male)", "id": "hi-IN-MadhurNeural"}
        ]
    }

# Generate Speech Endpoint
@app.post("/api/tts")
async def text_to_speech(request: TTSRequest):

    try:
        text = request.text.strip()

        if not text:
            raise HTTPException(
                status_code=400,
                detail="Text cannot be empty."
            )

        # Verify language and voice pairing
        allowed_voices = {
            "en-US": [
                "en-US-AriaNeural",
                "en-US-GuyNeural"
            ],
            "en-GB": [
                "en-GB-SoniaNeural",
                "en-GB-RyanNeural"
            ],
            "hi-IN": [
                "hi-IN-SwaraNeural",
                "hi-IN-MadhurNeural"
            ]
        }

        if request.language not in allowed_voices:
            raise HTTPException(
                status_code=400,
                detail="Unsupported language."
            )

        if request.voice not in allowed_voices[request.language]:
            raise HTTPException(
                status_code=400,
                detail="Invalid voice for selected language."
            )

        # Generate speech
        filename = await generate_speech(
            text=text,
            voice=request.voice
        )

        return {
            "success": True,
            "message": "Speech generated successfully.",
            "audio_url": f"/audio/{filename}"
        }

    except HTTPException:
        raise

    except Exception as e:
        print(f"TTS Error: {str(e)}")

        raise HTTPException(
            status_code=503,
            detail="Speech generation failed. Please try again."
        )
