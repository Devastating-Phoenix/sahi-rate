import { describe, expect, it } from 'vitest'
import { estimate } from './estimate/estimate'
import { whatsappLink, whatsappText } from './share'
import { EXAMPLE_FORM, toInput } from './state'

const URL = 'https://example.org/sahi-rate/?sqft=3525&rate=3650'

describe('the WhatsApp message', () => {
  const text = whatsappText(estimate(toInput(EXAMPLE_FORM))!, URL)

  it('gives the quote, the verdict and the fair range', () => {
    expect(text).toContain('Rs 3,650 per sq ft for a grey structure with material, 3,525 sq ft in all')
    expect(text).toContain('Verdict: *HIGH*. Your quote is 14% above the typical price.')
    expect(text).toContain('Fair range: Rs 2,890–3,530 per sq ft.')
  })

  it('ends with the link to the full check', () => {
    expect(text.trim().endsWith(URL)).toBe(true)
  })

  it('uses plain spaces so it copies cleanly', () => {
    expect(text).not.toMatch(/ /)
  })

  it('goes into a wa.me link without a phone number, so the person picks the chat', () => {
    const link = whatsappLink(text)
    expect(link.startsWith('https://wa.me/?text=')).toBe(true)
    expect(decodeURIComponent(link.slice('https://wa.me/?text='.length))).toBe(text)
  })
})
