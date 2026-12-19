import { describe, expect, it } from 'vitest'
import { DEFAULT_RATES } from './estimate/defaults'
import {
  changedRates,
  DEFAULT_RATE_TEXT,
  EMPTY_FORM,
  EXAMPLE_FORM,
  fromQuery,
  ratesFromText,
  toInput,
  toQuery,
  type FormState,
} from './state'

describe('the prices', () => {
  it('start at the Lahore defaults', () => {
    expect(ratesFromText(DEFAULT_RATE_TEXT)).toEqual(DEFAULT_RATES)
    expect(changedRates(DEFAULT_RATE_TEXT)).toEqual([])
  })

  it('follow what the family types, in any format', () => {
    const rates = ratesFromText({ ...DEFAULT_RATE_TEXT, cement: 'Rs 1,700', steel: '270' })
    expect(rates.cementPerBag).toBe(1_700)
    expect(rates.steelPerKg).toBe(270)
  })

  it('fall back to the default while a box is empty or not a number', () => {
    const rates = ratesFromText({ ...DEFAULT_RATE_TEXT, cement: '', steel: 'abc' })
    expect(rates.cementPerBag).toBe(DEFAULT_RATES.cementPerBag)
    expect(rates.steelPerKg).toBe(DEFAULT_RATES.steelPerKg)
  })
})

describe('the form', () => {
  it('turns typed text into numbers for the estimate', () => {
    const input = toInput({ ...EMPTY_FORM, sqft: '3,525', quote: '1.2 crore', quoteMode: 'total' })
    expect(input.coveredSqft).toBe(3_525)
    expect(input.quoteAmount).toBe(12_000_000)
  })
})

describe('a shared link', () => {
  it('is empty while nothing has been filled in', () => {
    expect(toQuery(EMPTY_FORM, DEFAULT_RATE_TEXT)).toBe('')
  })

  it('carries the example in a few short words', () => {
    expect(toQuery(EXAMPLE_FORM, DEFAULT_RATE_TEXT)).toBe('sqft=3525&rate=3650')
  })

  it('brings back everything the family entered', () => {
    const form: FormState = {
      scope: 'complete',
      finish: 'premium',
      area: 'premium',
      sqft: '4,500',
      quoteMode: 'total',
      quote: '5,40,00,000',
      excluded: ['steel', 'woodwork'],
    }
    const rates = { ...DEFAULT_RATE_TEXT, cement: '1,700', margin: '12' }
    const query = toQuery(form, rates)
    expect(query).toBe(
      'work=complete&finish=premium&dha=1&sqft=4500&total=54000000&without=steel.woodwork&p_cement=1700&p_margin=12',
    )
    expect(fromQuery(query)).toEqual({ form, rates })
  })

  it('leaves out items this kind of quote cannot leave out', () => {
    expect(toQuery({ ...EXAMPLE_FORM, scope: 'labour', excluded: ['steel'] }, DEFAULT_RATE_TEXT)).not.toMatch(
      /without/,
    )
  })

  it('ignores anything it does not recognise', () => {
    const { form, rates } = fromQuery('?work=banana&finish=gold&sqft=abc&rate=-5&without=steel.roof&p_cement=lots')
    expect(form).toEqual({ ...EMPTY_FORM, excluded: ['steel'] })
    expect(rates).toEqual(DEFAULT_RATE_TEXT)
  })
})
