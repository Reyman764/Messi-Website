const PLAUSIBLE_DOMAIN = import.meta.env.VITE_PLAUSIBLE_DOMAIN
const PLAUSIBLE_HOST = import.meta.env.VITE_PLAUSIBLE_HOST || 'plausible.io'

function getPlausibleScriptSrc() {
  const host = String(PLAUSIBLE_HOST || '').trim()
  if (!host) return null
  const urlHost = host.startsWith('http://') || host.startsWith('https://') ? host : `https://${host}`
  return `${urlHost.replace(/\/$/, '')}/js/script.js`
}

export function initAnalytics() {
  if (!PLAUSIBLE_DOMAIN) return
  if (typeof document === 'undefined') return
  if (document.querySelector('script[data-plausible]')) return

  const src = getPlausibleScriptSrc()
  if (!src) return

  const script = document.createElement('script')
  script.defer = true
  script.setAttribute('data-plausible', 'true')
  script.setAttribute('data-domain', PLAUSIBLE_DOMAIN)
  script.src = src
  document.head.appendChild(script)
}

export function trackEvent(name, props = undefined) {
  if (typeof window === 'undefined') return
  const plausible = window.plausible
  if (typeof plausible === 'function') {
    plausible(name, props ? { props } : undefined)
    return
  }

  // In local dev (or if analytics not configured), keep this silent.
}

