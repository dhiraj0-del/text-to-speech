
import { useEffect, useState } from 'react'
import './Intro.css'

function Intro({ onComplete }) {
  const [phase, setPhase] = useState('intro')

  useEffect(() => {
    // Initial portal presentation
    const zoomTimer = setTimeout(() => {
      setPhase('zoom')
    }, 3000)

    // Begin cinematic exit
    const exitTimer = setTimeout(() => {
      setPhase('exit')
    }, 5500)

    // Complete intro and reveal main application
    const completeTimer = setTimeout(() => {
      onComplete()
    }, 6500)

    return () => {
      clearTimeout(zoomTimer)
      clearTimeout(exitTimer)
      clearTimeout(completeTimer)
    }
  }, [onComplete])

  return (
    <div className={`intro-screen ${phase}`}>

      {/* Portal environment */}
      <div className="intro-space">
        <div className="portal-tunnel">
          <div className="tunnel-ring ring-one" />
          <div className="tunnel-ring ring-two" />
          <div className="tunnel-ring ring-three" />
          <div className="tunnel-core" />
        </div>
      </div>

      {/* Main title */}
      <div className="intro-title">
        <span>TEXT-</span>
        <span>T</span>
        <span className="portal-letter">O</span>
        <span>-SPEECH</span>
      </div>

      {/* Portal lighting */}
      <div className="portal-glow" />

      {/* Intro caption */}
      <p className="intro-caption">
        ENTER THE WORLD OF VOICE
      </p>

    </div>
  )
}

export default Intro
