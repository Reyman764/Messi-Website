import { describe, expect, test } from 'vitest'
import { validateContactForm } from './contactValidation.js'

describe('validateContactForm', () => {
  test('rejects empty fields', () => {
    expect(validateContactForm({ name: '', email: '', message: '' })).toEqual({
      ok: false,
      error: 'Please fill all fields before sending.',
    })
  })

  test('rejects invalid email', () => {
    expect(validateContactForm({ name: 'Rey', email: 'nope', message: 'hi' })).toEqual({
      ok: false,
      error: 'Please enter a valid email address.',
    })
  })

  test('accepts valid input and trims values', () => {
    const result = validateContactForm({
      name: '  Rey  ',
      email: '  rey@example.com ',
      message: '  hello ',
    })
    expect(result.ok).toBe(true)
    expect(result.value).toEqual({
      name: 'Rey',
      email: 'rey@example.com',
      message: 'hello',
    })
  })
})

