import { useEffect, useMemo, useState } from 'react'
import List from './List.jsx'
import { trackEvent } from './analytics.js'
import { validateContactForm } from './utils/contactValidation.js'

const navItems = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'features', label: 'Features' },
  { id: 'contact', label: 'Contact' },
]

const FORMSPREE_ENDPOINT = import.meta.env.VITE_FORMSPREE_ENDPOINT

function App() {
  const [activeSection, setActiveSection] = useState('home')
  const [scrollProgress, setScrollProgress] = useState(0)
  const [isDark, setIsDark] = useState(false)
  const [formData, setFormData] = useState({ name: '', email: '', message: '', website: '' })
  const [formError, setFormError] = useState('')
  const [formSuccess, setFormSuccess] = useState('')
  const [formStatus, setFormStatus] = useState('idle') // idle | submitting | success | error

  const highlights = useMemo(
    () => [
      { id: 1, label: 'Ballon d’Or', value: '8×' },
      { id: 2, label: 'World Cup', value: '2022' },
      { id: 3, label: 'Argentina caps', value: '170+' },
      { id: 4, label: 'Career goals', value: '800+' },
    ],
    []
  )

  useEffect(() => {
    const savedTheme = localStorage.getItem('site-theme')
    if (savedTheme === 'dark') {
      setIsDark(true)
      document.body.classList.add('theme-dark')
    }
  }, [])

  useEffect(() => {
    document.body.classList.toggle('theme-dark', isDark)
    localStorage.setItem('site-theme', isDark ? 'dark' : 'light')
  }, [isDark])

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight
      const progress = totalHeight > 0 ? (window.scrollY / totalHeight) * 100 : 0
      setScrollProgress(progress)
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id)
          }
        })
      },
      { threshold: 0.45 }
    )

    navItems.forEach((item) => {
      const section = document.getElementById(item.id)
      if (section) observer.observe(section)
    })

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed')
            revealObserver.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.2 }
    )

    const revealNodes = document.querySelectorAll('.reveal')
    revealNodes.forEach((node) => revealObserver.observe(node))

    return () => revealObserver.disconnect()
  }, [])

  useEffect(() => {
    if (!formSuccess) return
    const timeout = setTimeout(() => setFormSuccess(''), 3500)
    return () => clearTimeout(timeout)
  }, [formSuccess])

  const handleInputChange = (event) => {
    const { id, value } = event.target
    setFormError('')
    setFormSuccess('')
    setFormStatus('idle')
    setFormData((prev) => ({ ...prev, [id]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    trackEvent('Form_Submit_Attempt')

    // Honeypot: bots often fill hidden fields.
    if (formData.website.trim()) {
      setFormStatus('success')
      setFormData({ name: '', email: '', message: '', website: '' })
      trackEvent('Form_Submit_Bot_Blocked')
      return
    }

    const validation = validateContactForm(formData)
    if (!validation.ok) {
      setFormError(validation.error)
      setFormStatus('error')
      trackEvent('Form_Submit_Error', { reason: 'validation' })
      return
    }

    if (!FORMSPREE_ENDPOINT) {
      setFormError('Form is not configured yet. Add VITE_FORMSPREE_ENDPOINT to your .env file.')
      setFormStatus('error')
      trackEvent('Form_Submit_Error', { reason: 'missing_endpoint' })
      return
    }

    try {
      setFormStatus('submitting')
      setFormError('')
      setFormSuccess('')

      const { name, email, message } = validation.value
      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          message,
          source: 'messi-react-hub',
        }),
      })

      if (!response.ok) {
        let errorMessage = 'Something went wrong. Please try again.'
        try {
          const data = await response.json()
          if (data?.errors?.[0]?.message) errorMessage = data.errors[0].message
        } catch {
          // ignore JSON parse errors
        }
        setFormError(errorMessage)
        setFormStatus('error')
        trackEvent('Form_Submit_Error', { reason: 'provider_error' })
        return
      }

      setFormSuccess('Thanks! Your message has been sent.')
      setFormStatus('success')
      trackEvent('Form_Submit_Success')
      setFormData({ name: '', email: '', message: '', website: '' })
    } catch {
      setFormError('Network error. Check your connection and try again.')
      setFormStatus('error')
      trackEvent('Form_Submit_Error', { reason: 'network_error' })
    }
  }

  return (
    <div className="app-layout">
      <div className="scroll-progress" style={{ width: `${scrollProgress}%` }}></div>
      <header className="topbar">
        <div className="brand">Leo Messi</div>
        <nav>
          {navItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={activeSection === item.id ? 'active-link' : ''}
              onClick={() => trackEvent('Nav_Click', { target: item.id })}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <button
          className="theme-toggle"
          type="button"
          onClick={() => {
            setIsDark((prev) => {
              const next = !prev
              trackEvent('Theme_Toggle', { theme: next ? 'dark' : 'light' })
              return next
            })
          }}
          aria-label="Toggle theme"
        >
          {isDark ? 'Light' : 'Dark'}
        </button>
      </header>

      <main>
        <section id="home" className="hero reveal">
          <div className="hero-copy">
            <span className="eyebrow">Lionel Andrés Messi</span>
            <h1>Football legend • World Cup champion • 8× Ballon d’Or</h1>
            <p>
              Lionel Messi is widely regarded as one of the greatest players ever—known for elite
              dribbling, vision, playmaking, and clutch moments on the biggest stages.
            </p>
            <div className="hero-actions">
              <a
                className="button"
                href="#features"
                onClick={() => trackEvent('CTA_Click', { target: 'features' })}
              >
                Messi highlights
              </a>
              <a
                className="button button-secondary"
                href="#contact"
                onClick={() => trackEvent('CTA_Click', { target: 'contact' })}
              >
                Send a message
              </a>
            </div>
          </div>
          <div className="hero-card">
            <h2>Quick facts</h2>
            <ul>
              <li>Plays as a forward / attacking midfielder</li>
              <li>Captained Argentina to World Cup glory (2022)</li>
              <li>Known for close control, finishing, and creativity</li>
            </ul>
          </div>
        </section>

        <section className="stats-grid reveal" aria-label="Site highlights">
          {highlights.map((item) => (
            <article key={item.id} className="stat-card">
              <h3>{item.value}</h3>
              <p>{item.label}</p>
            </article>
          ))}
        </section>

        <section id="about" className="section reveal">
          <h2>About Messi</h2>
          <p>
            From his early rise at FC Barcelona to leading Argentina on the world’s biggest stage,
            Messi’s career is defined by consistency, trophies, and unforgettable performances.
          </p>
        </section>

        <section id="features" className="section feature-section reveal">
          <h2>Highlights</h2>
          <List />
        </section>

        <section id="contact" className="section contact-section reveal">
          <h2>Message the fan page</h2>
          <p>
            Send a message about your favorite Messi moment, match, goal, or performance.
          </p>
          <div className="social-links">
            <a
              href="https://www.instagram.com/leomessi/"
              target="_blank"
              rel="noreferrer"
              onClick={() => trackEvent('Social_Click', { platform: 'instagram' })}
            >
              Instagram
            </a>
            <a
              href="https://wa.me/?text=Hi%20Reyman%2C%20I%20love%20your%20Messi%20website!"
              target="_blank"
              rel="noreferrer"
              onClick={() => trackEvent('Social_Click', { platform: 'whatsapp' })}
            >
              WhatsApp
            </a>
          </div>
          <form className="contact-form" onSubmit={handleSubmit} noValidate>
            <label htmlFor="name">Name</label>
            <input
              id="name"
              type="text"
              placeholder="Your name"
              value={formData.name}
              onChange={handleInputChange}
              autoComplete="name"
            />

            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleInputChange}
              autoComplete="email"
            />

            <label htmlFor="message">Message</label>
            <textarea
              id="message"
              placeholder="Write your favorite Messi moment…"
              value={formData.message}
              onChange={handleInputChange}
            ></textarea>

            <div className="honeypot-field" aria-hidden="true">
              <label htmlFor="website">Website</label>
              <input
                id="website"
                type="text"
                tabIndex="-1"
                autoComplete="off"
                value={formData.website}
                onChange={handleInputChange}
              />
            </div>

            <div className="form-feedback-wrap" aria-live="polite" aria-atomic="true">
              {formError ? <p className="form-feedback error">{formError}</p> : null}
              {formSuccess ? <p className="form-feedback success">{formSuccess}</p> : null}
            </div>

            <button type="submit" disabled={formStatus === 'submitting'}>
              {formStatus === 'submitting' ? 'Sending…' : 'Send message'}
            </button>
          </form>
        </section>
      </main>

      <footer>
        <p>Unofficial fan page • Built with React • Developed by Reyman.</p>
      </footer>

      {formStatus === 'success' && formSuccess ? (
        <div className="success-toast" role="status" aria-live="polite">
          {formSuccess}
        </div>
      ) : null}
    </div>
  )
}

export default App
