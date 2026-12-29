
import edge_tts
import os
import uuid

# Correct audio directory: backend/generated_audio
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(BASE_DIR, "generated_audio")

os.makedirs(AUDIO_DIR, exist_ok=True)


async def generate_speech(text: str, voice: str):
    filename = f"{uuid.uuid4().hex}.mp3"
    file_path = os.path.join(AUDIO_DIR, filename)

    communicate = edge_tts.Communicate(
        text=text,
        voice=voice
    )

    await communicate.save(file_path)

    return filename
