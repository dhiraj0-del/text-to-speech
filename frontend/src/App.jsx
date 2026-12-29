
import { useState } from 'react'
import './App.css'

function App() {
  const [text, setText] = useState('')
  const [language, setLanguage] = useState('en-US')
  const [voice, setVoice] = useState('en-US-AriaNeural')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [audioUrl, setAudioUrl] = useState('')

  const maxCharacters = 500
  const API_URL = 'http://127.0.0.1:8000'

  const voices = {
    'en-US': [
      { name: 'Aria (Female)', id: 'en-US-AriaNeural' },
      { name: 'Guy (Male)', id: 'en-US-GuyNeural' }
    ],
    'en-GB': [
      { name: 'Sonia (Female)', id: 'en-GB-SoniaNeural' },
      { name: 'Ryan (Male)', id: 'en-GB-RyanNeural' }
    ],
    'hi-IN': [
      { name: 'Swara (Female)', id: 'hi-IN-SwaraNeural' },
      { name: 'Madhur (Male)', id: 'hi-IN-MadhurNeural' }
    ]
  }

  const wordCount = text.trim()
    ? text.trim().split(/\s+/).length
    : 0

  const handleTextChange = (event) => {
    if (event.target.value.length <= maxCharacters) {
      setText(event.target.value)
      setAudioUrl('')
      setError('')
    }
  }

  const handleLanguageChange = (event) => {
    const selectedLanguage = event.target.value
    setLanguage(selectedLanguage)
    setVoice(voices[selectedLanguage][0].id)
    setAudioUrl('')
    setError('')
  }

  const clearText = () => {
    setText('')
    setAudioUrl('')
    setError('')
  }

  const generateSpeech = async () => {
    if (!text.trim()) {
      setError('Please enter some text first.')
      return
    }

    setLoading(true)
    setError('')
    setAudioUrl('')

    try {
      const response = await fetch(`${API_URL}/api/tts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          text: text.trim(),
          language: language,
          voice: voice
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Speech generation failed.')
      }

      setAudioUrl(`${API_URL}${data.audio_url}`)

    } catch (err) {
      setError(err.message || 'Unable to connect to the backend.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <h1>Text to Speech</h1>
      <p>Convert your text into natural-sounding speech.</p>

      <div className="text-section">
        <label htmlFor="text-input">Enter your text</label>

        <textarea
          id="text-input"
          value={text}
          onChange={handleTextChange}
          placeholder="Type or paste your text here..."
          rows="8"
        />

        <div className="text-info">
          <span>Characters: {text.length}/{maxCharacters}</span>
          <span>Words: {wordCount}</span>
        </div>

        <button onClick={clearText} type="button">
          Clear Text
        </button>
      </div>

      <div className="voice-section">
        <div>
          <label htmlFor="language">Select Language</label>

          <select
            id="language"
            value={language}
            onChange={handleLanguageChange}
          >
            <option value="en-US">English (US)</option>
            <option value="en-GB">English (UK)</option>
            <option value="hi-IN">Hindi (India)</option>
          </select>
        </div>

        <div>
          <label htmlFor="voice">Select Voice</label>

          <select
            id="voice"
            value={voice}
            onChange={(event) => {
              setVoice(event.target.value)
              setAudioUrl('')
            }}
          >
            {voices[language].map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <button
        type="button"
        onClick={generateSpeech}
        disabled={loading}
      >
        {loading ? 'Generating Speech...' : 'Generate Speech'}
      </button>

      {error && (
        <p className="error-message">{error}</p>
      )}

      {audioUrl && (
        <div className="audio-section">
          <h3>Your Generated Speech</h3>

          <audio controls src={audioUrl}>
            Your browser does not support audio playback.
          </audio>

          <a href={audioUrl} download="generated-speech.mp3">
            Download MP3
          </a>
        </div>
      )}
    </div>
  )
}

export default App
