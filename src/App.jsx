import { useState, Suspense } from 'react'
import DitherBlocks from './components/DitherBlocks'
import Logo from './components/Logo'
import ErrorBoundary from './components/ErrorBoundary'
import './App.css'

function App() {
  const [buildTrigger, setBuildTrigger] = useState(0)
  const [show3D, setShow3D] = useState(true)
  const [isDarkMode, setIsDarkMode] = useState(false)
  const [showScrollArrow, setShowScrollArrow] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    project: ''
  })

  const handleBuildClick = () => {
    setBuildTrigger(prev => prev + 1)
    setShowScrollArrow(true)
  }

  const scrollToContact = () => {
    document.getElementById('contact-section')?.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    })
  }

  const handleFormChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    // For now, just log to console
    console.log('Form submitted:', formData)
    // TODO: Add actual submission logic later
    alert('Thank you for your interest! We\'ll be in touch soon.')
    // Reset form
    setFormData({
      name: '',
      email: '',
      phone: '',
      project: ''
    })
  }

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

      {/* Hero Section with 3D canvas background */}
      <div className="content">
        {/* 3D canvas background - only in hero section */}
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

        {/* Hero content on top */}
        <div className="left-section">
          <Logo className="logo" />
          <p className="tagline">Building digital experiences, one block at a time</p>
          <button
            className="cta-button"
            onClick={handleBuildClick}
            aria-label="Build with us - Organize blocks into a cube structure"
          >
            Build with us
          </button>
        </div>

        {/* Scroll down arrow - appears after build click */}
        {showScrollArrow && (
          <button
            className="scroll-arrow"
            onClick={scrollToContact}
            aria-label="Scroll to contact section"
          >
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <path
                d="M16 4 L16 24 M16 24 L10 18 M16 24 L22 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}
      </div>

      {/* Contact Section */}
      <section id="contact-section" className="contact-section">
        <div className="contact-container">
          <h2>Let's Build Together</h2>
          <p>Have a project in mind? We'd love to hear about it.</p>

          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Name *</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleFormChange}
                required
                placeholder="Your name"
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email *</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleFormChange}
                required
                placeholder="your@email.com"
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleFormChange}
                placeholder="+1 (555) 000-0000"
              />
            </div>

            <div className="form-group">
              <label htmlFor="project">Tell us about your project *</label>
              <textarea
                id="project"
                name="project"
                value={formData.project}
                onChange={handleFormChange}
                required
                placeholder="Describe what you'd like to build..."
              />
            </div>

            <button type="submit" className="submit-button">
              Send Message
            </button>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-copyright">
            © 2025 Spranc Labs. All rights reserved.
          </div>

          <div className="footer-links">
            <div className="footer-social">
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer">
                Twitter
              </a>
              <a href="https://github.com" target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
            </div>

            <div className="footer-nav">
              <a href="#privacy">Privacy Policy</a>
              <a href="#terms">Terms of Service</a>
              <a href="#about">About</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App
