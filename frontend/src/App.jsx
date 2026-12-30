
import { useState } from 'react'
import './App.css'
import GhostCursor from './GhostCursor'

function App() {
  const [text, setText] = useState('')
  const [language, setLanguage] = useState('en-US')
  const [voice, setVoice] = useState('en-US-AriaNeural')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [audioUrl, setAudioUrl] = useState('')

  const maxCharacters = 500
  const API_URL = import.meta.env.VITE_API_URL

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

  // Individual heading characters
  const titleLetters = [...'Text to Speech']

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
          language,
          voice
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
    <div
      style={{
        minHeight: '100vh',
        position: 'relative'
      }}
    >
      {/* Ghost Cursor Effect */}
      <GhostCursor
        color="#B497CF"
        size={80}
        trailLength={50}
        inertia={0.5}
        turbulence={0.5}
        drift={0.3}
        bloomStrength={0.6}
        grainIntensity={0.05}
      />

      <main className="app">

        {/* Individual Letter Neon Heading */}

        <h1
          className="portal-title"
          aria-label="Text to Speech"
          style={{ gap: '2px' }}
        >
          {titleLetters.map((letter, index) => (
            letter === ' ' ? (
              <span
                key={index}
                aria-hidden="true"
                style={{
                  width: '0.3em',
                  animation: 'none',
                  filter: 'none',
                  WebkitTextStroke: '0 transparent'
                }}
              >
                {' '}
              </span>
            ) : (
              <span key={index} aria-hidden="true">
                {letter}
              </span>
            )
          ))}
        </h1>

        <p>
          Convert your text into natural-sounding speech.
        </p>

        {/* Text Input Section */}

        <div className="text-section">

          <label htmlFor="text-input">
            Enter your text
          </label>

          <textarea
            id="text-input"
            value={text}
            onChange={handleTextChange}
            placeholder="Type or paste your text here..."
            rows="8"
          />

          <div className="text-info">
            <span>
              Characters: {text.length}/{maxCharacters}
            </span>

            <span>
              Words: {wordCount}
            </span>
          </div>

          <button onClick={clearText} type="button">
            Clear Text
          </button>

        </div>

        {/* Language and Voice Selection */}

        <div className="voice-section">

          <div>
            <label htmlFor="language">
              Select Language
            </label>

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
            <label htmlFor="voice">
              Select Voice
            </label>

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

        {/* Generate Speech */}

        <button
          type="button"
          onClick={generateSpeech}
          disabled={loading}
        >
          {loading ? 'Generating Speech...' : 'Generate Speech'}
        </button>

        {/* Error Message */}

        {error && (
          <p className="error-message">
            {error}
          </p>
        )}

        {/* Generated Audio */}

        {audioUrl && (
          <div className="audio-section">

            <h3>Your Generated Speech</h3>

            <audio controls src={audioUrl}>
              Your browser does not support audio playback.
            </audio>

            <a
              href={audioUrl}
              download="generated-speech.mp3"
            >
              Download MP3
            </a>

          </div>
        )}

      </main>
    </div>
  )
}

export default App
