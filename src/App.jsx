import { useState, Suspense } from 'react'
import DitherBlocks from './components/DitherBlocks'
import Logo from './components/Logo'
import ErrorBoundary from './components/ErrorBoundary'
import './App.css'

function App() {
  const [buildTrigger, setBuildTrigger] = useState(0)
  const [show3D, setShow3D] = useState(true)
  const [isDarkMode, setIsDarkMode] = useState(false)

  return (
    <div className={`app ${isDarkMode ? 'dark' : 'light'}`}>
      {/* Theme toggle button */}
      <button
        className="theme-toggle"
        onClick={() => setIsDarkMode(!isDarkMode)}
        aria-label="Toggle theme"
      >
        {isDarkMode ? (
          // Moon icon with dither pattern - crescent shape
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <defs>
              <pattern id="spranc-theme-toggle-moon-pattern" x="0" y="0" width="2" height="2" patternUnits="userSpaceOnUse">
                <circle cx="1" cy="1" r="0.5" fill="currentColor"/>
              </pattern>
            </defs>
            {/* Crescent moon shape */}
            <path d="M 15 3 C 10.5 3 7 6.5 7 12 C 7 17.5 10.5 21 15 21 C 16 21 17 20.8 17.8 20.5 C 14.5 19 12 15.8 12 12 C 12 8.2 14.5 5 17.8 3.5 C 17 3.2 16 3 15 3 Z"
                  fill="currentColor"/>
            {/* Dither dots for texture */}
            <circle cx="9.5" cy="8" r="0.6" fill="currentColor" opacity="0.4"/>
            <circle cx="11" cy="10.5" r="0.7" fill="currentColor" opacity="0.3"/>
            <circle cx="9" cy="13" r="0.6" fill="currentColor" opacity="0.4"/>
            <circle cx="10.5" cy="15.5" r="0.6" fill="currentColor" opacity="0.3"/>
            <circle cx="13" cy="9.5" r="0.5" fill="currentColor" opacity="0.5"/>
            <circle cx="12" cy="14" r="0.5" fill="currentColor" opacity="0.4"/>
          </svg>
        ) : (
          // Sun icon with dither pattern
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <defs>
              <pattern id="spranc-theme-toggle-sun-pattern" x="0" y="0" width="2.5" height="2.5" patternUnits="userSpaceOnUse">
                <circle cx="1.25" cy="1.25" r="0.7" fill="currentColor"/>
              </pattern>
            </defs>
            <circle cx="12" cy="12" r="4.5" fill="url(#spranc-theme-toggle-sun-pattern)" opacity="0.3"/>
            <circle cx="12" cy="12" r="3.5" fill="currentColor"/>
            <line x1="12" y1="3" x2="12" y2="5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <line x1="12" y1="18.5" x2="12" y2="21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <line x1="3" y1="12" x2="5.5" y2="12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <line x1="18.5" y1="12" x2="21" y2="12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <line x1="5.5" y1="5.5" x2="7.2" y2="7.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <line x1="16.8" y1="16.8" x2="18.5" y2="18.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <line x1="5.5" y1="18.5" x2="7.2" y2="16.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <line x1="16.8" y1="7.2" x2="18.5" y2="5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        )}
      </button>

      {/* Full-width 3D canvas background */}
      <div className="canvas-container">
        {show3D ? (
          <ErrorBoundary>
            <Suspense fallback={
              <div className="loading-fallback">
                <div className="loading-content">
                  <div className="loading-spinner"></div>
                  <p>Loading experience...</p>
                </div>
              </div>
            }>
              <DitherBlocks buildTrigger={buildTrigger} isDarkMode={isDarkMode} />
            </Suspense>
          </ErrorBoundary>
        ) : null}
      </div>

      {/* Content on top */}
      <div className="content">
        <div className="left-section">
          <Logo className="logo" />
          <p className="tagline">Building digital experiences, one block at a time</p>
          <button
            className="cta-button"
            onClick={() => setBuildTrigger(prev => prev + 1)}
            aria-label="Build with us - Organize blocks into a cube structure"
          >
            Build with us
          </button>
        </div>
      </div>
    </div>
  )
}

export default App
