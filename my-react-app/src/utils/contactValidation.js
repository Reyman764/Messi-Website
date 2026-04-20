export function validateContactForm({ name, email, message }) {
  const trimmedName = String(name ?? '').trim()
  const trimmedEmail = String(email ?? '').trim()
  const trimmedMessage = String(message ?? '').trim()

  if (!trimmedName || !trimmedEmail || !trimmedMessage) {
    return { ok: false, error: 'Please fill all fields before sending.' }
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(trimmedEmail)) {
    return { ok: false, error: 'Please enter a valid email address.' }
  }

  return { ok: true, value: { name: trimmedName, email: trimmedEmail, message: trimmedMessage } }
}

