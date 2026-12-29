# Text-to-Speech Web Application

A web application that converts written text into natural-sounding speech using Microsoft Edge TTS.

## Features

- Convert text into speech.
- Support for English (US), English (UK), and Hindi (India).
- Multiple male and female voices.
- Audio playback with play, pause, seek, and volume controls.
- Download generated speech as an MP3 file.
- 500-character input limit.
- Character and word counter.
- Clear text functionality.
- Input validation and error handling.
- Responsive user interface.

## Technologies Used

**Frontend**
- React.js
- Vite
- CSS

**Backend**
- Python
- FastAPI
- Edge TTS
- Uvicorn

## Project Structure

```text
text-to-speech/
├── frontend/
│   └── src/
├── backend/
│   ├── services/
│   │   └── tts_service.py
│   ├── generated_audio/
│   ├── main.py
│   └── requirements.txt
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/dhiraj0-del/text-to-speech.git
cd text-to-speech
```

### 2. Backend Setup

```powershell
cd backend
python -m venv venv
.\venv\Scripts\python.exe -m pip install -r requirements.txt
.\venv\Scripts\python.exe -m uvicorn main:app --reload
```

Backend URL: `http://127.0.0.1:8000`

API documentation: `http://127.0.0.1:8000/docs`

### 3. Frontend Setup

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Frontend URL: `http://localhost:5173`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Check API status |
| GET | `/api/health` | Health check |
| GET | `/api/voices` | Get available voices |
| POST | `/api/tts` | Generate speech |

## Supported Languages and Voices

| Language | Voice |
|---|---|
| English (US) | Aria, Guy |
| English (UK) | Sonia, Ryan |
| Hindi (India) | Swara, Madhur |

## Audio Output

Generated speech is saved as MP3 files in `backend/generated_audio/` and served through the backend.

## License

