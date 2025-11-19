import { useState, Suspense } from 'react'
import DitherBlocks from './components/DitherBlocks'
import './App.css'

function App() {
  const [buildMode, setBuildMode] = useState(false)

  return (
    <div className="app">
      <div className="content">
        <div className="left-section">
          <h1 className="logo">SPRANC LABS</h1>
          <p className="tagline">Building digital experiences, one block at a time</p>
          <button
            className="cta-button"
            onClick={() => setBuildMode(true)}
          >
            Build with us
          </button>
        </div>
        <div className="right-section">
          <Suspense fallback={<div style={{ color: 'white' }}>Loading 3D...</div>}>
            <DitherBlocks buildMode={buildMode} />
          </Suspense>
        </div>
      </div>
    </div>
  )
}

export default App
