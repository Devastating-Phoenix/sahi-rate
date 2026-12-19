import { describe, expect, it } from 'vitest'
import { estimateCoveredSqft } from './area'
import { DEFAULT_RATES } from './defaults'
import { estimate, itemsFor, looksMistyped, verdictFor } from './estimate'
import type { QuoteInput } from './types'

// With the default Lahore rates: materials 1,966.40 + labour 600 + site costs 350 = 2,916.40 a sq ft,
// plus a 10% margin.
const GREY_TYPICAL = 2_916.4 * 1.1

function input(overrides: Partial<QuoteInput> = {}): QuoteInput {
  return {
    scope: 'grey',
    finish: 'standard',
    area: 'regular',
    coveredSqft: 2_000,
    quoteMode: 'perSqft',
    quoteAmount: 3_200,
    excluded: [],
    ...overrides,
  }
}

describe('a grey-structure quote', () => {
  it('is compared with materials, labour, site costs and margin at Lahore prices', () => {
    const result = estimate(input())!
    expect(result.typicalPerSqft).toBeCloseTo(GREY_TYPICAL, 6)
    expect(result.fairLowPerSqft).toBeCloseTo(GREY_TYPICAL * 0.9, 6)
    expect(result.fairHighPerSqft).toBeCloseTo(GREY_TYPICAL * 1.1, 6)
    expect(result.typicalTotal).toBeCloseTo(GREY_TYPICAL * 2_000, 4)
  })

  it('lands inside the market band published for Lahore in December 2026', () => {
    const { typicalPerSqft } = estimate(input())!
    expect(typicalPerSqft).toBeGreaterThan(3_000)
    expect(typicalPerSqft).toBeLessThan(3_500)
  })

  it('shows how the typical rate is made up, line by line', () => {
    const result = estimate(input())!
    const total = result.buildUp.reduce((sum, line) => sum + line.perSqft, 0)
    expect(total).toBeCloseTo(result.typicalPerSqft, 6)
    expect(result.buildUp.map((line) => line.label)).toContain('Cement')
  })

  it('drops steel from the comparison when the quote leaves it out, and prices it for the family', () => {
    const result = estimate(input({ excluded: ['steel'] }))!
    const steelPerSqft = 1.7 * 265
    expect(result.typicalPerSqft).toBeCloseTo((2_916.4 - steelPerSqft) * 1.1, 6)
    expect(result.excludedLines).toHaveLength(1)
    expect(result.excludedLines[0].perSqft).toBeCloseTo(steelPerSqft * 1.1, 6)
    expect(result.excludedTotal).toBeCloseTo(steelPerSqft * 1.1 * 2_000, 4)
    expect(result.materials!.find((line) => line.key === 'steel')!.inQuote).toBe(false)
  })

  it('drops plaster, pipes and DPC by their own amounts', () => {
    const result = estimate(input({ excluded: ['plaster', 'electrical', 'plumbing', 'dpc'] }))!
    expect(result.typicalPerSqft).toBeCloseTo((2_916.4 - 180 - 70 - 90 - 30) * 1.1, 6)
  })

  it('costs more in DHA, Bahria and similar societies', () => {
    const result = estimate(input({ area: 'premium' }))!
    expect(result.typicalPerSqft).toBeCloseTo(GREY_TYPICAL * 1.07, 6)
  })

  it('follows the rates when the family changes them', () => {
    const dearer = { ...DEFAULT_RATES, cementPerBag: 1_720 }
    const result = estimate(input(), dearer)!
    expect(result.typicalPerSqft).toBeCloseTo((2_916.4 + 0.47 * 100) * 1.1, 6)
  })

  it('lists the materials the whole house needs', () => {
    const bricks = estimate(input())!.materials!.find((line) => line.key === 'bricks')!
    expect(bricks.quantity).toEqual({ low: 44_000, typical: 50_000, high: 56_000 })
    expect(bricks.cost).toBeCloseTo(925_000, 4)
    expect(bricks.inQuote).toBe(true)
  })
})

describe('other kinds of quote', () => {
  it('labour only is compared with the labour rate, and can leave plaster out', () => {
    expect(estimate(input({ scope: 'labour' }))!.typicalPerSqft).toBe(600)
    expect(estimate(input({ scope: 'labour', excluded: ['plaster'] }))!.typicalPerSqft).toBe(500)
  })

  it('labour only means the family buys every material', () => {
    const result = estimate(input({ scope: 'labour' }))!
    expect(result.materials!.every((line) => !line.inQuote)).toBe(true)
  })

  it('labour only ignores items that only a material quote can leave out', () => {
    expect(itemsFor('labour')).toEqual(['plaster'])
    expect(estimate(input({ scope: 'labour', excluded: ['steel'] }))!.typicalPerSqft).toBe(600)
  })

  it('finishing only is compared with the finishing rate for its level', () => {
    expect(estimate(input({ scope: 'finishing', finish: 'basic' }))!.typicalPerSqft).toBe(3_000)
    expect(estimate(input({ scope: 'finishing', finish: 'premium' }))!.typicalPerSqft).toBe(5_800)
    expect(estimate(input({ scope: 'finishing' }))!.materials).toBeNull()
  })

  it('finishing leaves out kitchen cabinets and wardrobes as 15% of its rate', () => {
    expect(estimate(input({ scope: 'finishing', excluded: ['woodwork'] }))!.typicalPerSqft).toBeCloseTo(3_400, 6)
  })

  it('a complete house is the grey structure plus finishing', () => {
    expect(estimate(input({ scope: 'complete' }))!.typicalPerSqft).toBeCloseTo(GREY_TYPICAL + 4_000, 6)
  })
})

describe('the verdict', () => {
  it.each([
    [0.79, 'too-low'],
    [0.8, 'low'],
    [0.89, 'low'],
    [0.9, 'fair'],
    [1, 'fair'],
    [1.1, 'fair'],
    [1.11, 'high'],
    [1.25, 'high'],
    [1.26, 'too-high'],
  ] as const)('a quote at %s of the typical price is %s', (ratio, verdict) => {
    expect(verdictFor(ratio)).toBe(verdict)
  })

  it('reads a total as well as a rate', () => {
    const result = estimate(input({ quoteMode: 'total', quoteAmount: GREY_TYPICAL * 2_000 }))!
    expect(result.quotedPerSqft).toBeCloseTo(GREY_TYPICAL, 6)
    expect(result.ratio).toBeCloseTo(1, 9)
    expect(result.verdict).toBe('fair')
    expect(result.differenceTotal).toBeCloseTo(0, 4)
  })

  it('waits until the house size and the quote are both filled in', () => {
    expect(estimate(input({ coveredSqft: 0 }))).toBeNull()
    expect(estimate(input({ quoteAmount: Number.NaN }))).toBeNull()
  })

  it('waits when the prices typed in leave nothing to compare with', () => {
    expect(estimate(input({ scope: 'labour' }), { ...DEFAULT_RATES, labourPerSqft: 0 })).toBeNull()
  })

  it('spots a total typed as a rate, and a rate typed as a total', () => {
    expect(looksMistyped({ quoteMode: 'perSqft', quoteAmount: 3_400 })).toBe(false)
    expect(looksMistyped({ quoteMode: 'perSqft', quoteAmount: 7_000_000 })).toBe(true)
    expect(looksMistyped({ quoteMode: 'total', quoteAmount: 3_400 })).toBe(true)
    expect(looksMistyped({ quoteMode: 'total', quoteAmount: 7_000_000 })).toBe(false)
  })
})

describe('the covered area from the plot', () => {
  it.each([
    [5, 2, 2_075],
    [10, 2, 3_525],
    [20, 2, 5_725],
    [5, 1, 1_100],
  ])('%s marla, %s storeys is about %s sq ft', (marla, storeys, sqft) => {
    expect(estimateCoveredSqft(marla, storeys)).toBe(sqft)
  })

  it('is empty until both are known', () => {
    expect(estimateCoveredSqft(0, 2)).toBe(0)
  })
})
