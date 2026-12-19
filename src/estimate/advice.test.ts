import { describe, expect, it } from 'vitest'
import { hasUpperRoof, headline, paymentStages, questions, VERDICTS } from './advice'
import type { Scope } from './types'

const SCOPES: Scope[] = ['grey', 'labour', 'complete', 'finishing']

describe('payment stages', () => {
  it.each(SCOPES)('for %s add up to the whole price', (scope) => {
    const total = paymentStages(scope).reduce((sum, stage) => sum + stage.share, 0)
    expect(total).toBeCloseTo(1, 9)
  })

  it.each(SCOPES)('for %s never ask for more than 10%% up front', (scope) => {
    expect(paymentStages(scope)[0].share).toBeLessThanOrEqual(0.1)
  })

  it.each(SCOPES)('for %s keep 10%% back until handover', (scope) => {
    expect(paymentStages(scope).at(-1)!.share).toBe(0.1)
  })

  it('include roof stages only where there is structure', () => {
    expect(hasUpperRoof(paymentStages('grey'))).toBe(true)
    expect(hasUpperRoof(paymentStages('finishing'))).toBe(false)
  })
})

describe('questions for the contractor', () => {
  it('start with a breakdown when the price is off', () => {
    expect(questions('grey', 'too-high', [])[0].ask).toMatch(/breakdown/)
    expect(questions('grey', 'too-low', [])[0].ask).toMatch(/breakdown/)
    expect(questions('grey', 'fair', [])[0].ask).not.toMatch(/breakdown/)
  })

  it('ask who buys the steel when the quote leaves it out', () => {
    const asks = questions('grey', 'fair', ['steel']).map((q) => q.ask)
    expect(asks.some((ask) => ask.includes('steel'))).toBe(true)
  })

  it('suit the kind of quote', () => {
    expect(questions('labour', 'fair', []).map((q) => q.ask).join(' ')).toMatch(/shuttering/)
    expect(questions('finishing', 'fair', []).map((q) => q.ask).join(' ')).toMatch(/tiles/)
  })

  it.each(SCOPES)('for %s are never more than six', (scope) => {
    expect(questions(scope, 'too-high', ['steel']).length).toBeLessThanOrEqual(6)
  })
})

describe('the headline', () => {
  it('says how far above or below the typical price the quote is', () => {
    expect(headline({ ratio: 1.138, verdict: 'high' })).toBe('Your quote is 14% above the typical price.')
    expect(headline({ ratio: 0.7, verdict: 'too-low' })).toBe('Your quote is 30% below the typical price.')
  })

  it('says when a fair quote is still off the typical price', () => {
    expect(headline({ ratio: 0.95, verdict: 'fair' })).toBe(
      'Your quote is 5% below the typical price, inside the fair range.',
    )
  })

  it('says when the quote is right on it', () => {
    expect(headline({ ratio: 1.005, verdict: 'fair' })).toBe('Your quote is right on the typical price.')
  })
})

describe('verdicts', () => {
  it('have an English stamp and an Urdu word each', () => {
    for (const verdict of Object.values(VERDICTS)) {
      expect(verdict.stamp.length).toBeGreaterThan(0)
      expect(verdict.urdu).toMatch(/[؀-ۿ]/)
    }
  })
})
