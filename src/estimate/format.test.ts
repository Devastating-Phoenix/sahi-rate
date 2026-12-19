import { describe, expect, it } from 'vitest'
import { parseAmount, percent, quantity, rangeRate, rangeShort, rs, rsRate, rsShort, steel, steelRange } from './format'

/** Writes expected text with plain spaces; the app uses no-break spaces. */
const t = (text: string) => text.replace(/ /g, ' ')

describe('rupees', () => {
  it('are grouped in lakhs and crores', () => {
    expect(rs(3_210)).toBe(t('Rs 3,210'))
    expect(rs(7_218_000)).toBe(t('Rs 72,18,000'))
    expect(rs(-920_000)).toBe(t('−Rs 9,20,000'))
  })

  it('are said the way people say them', () => {
    expect(rsShort(85_000)).toBe(t('Rs 85,000'))
    expect(rsShort(7_218_000)).toBe(t('Rs 72.2 lakh'))
    expect(rsShort(450_000)).toBe(t('Rs 4.5 lakh'))
    expect(rsShort(16_200_000)).toBe(t('Rs 1.62 crore'))
    expect(rsShort(-920_000)).toBe(t('−Rs 9.2 lakh'))
  })

  it('switch to crore before they would read "100 lakh"', () => {
    expect(rsShort(9_999_000)).toBe(t('Rs 1 crore'))
  })

  it('per sq ft are rounded to the nearest 10', () => {
    expect(rsRate(3_208.04)).toBe(t('Rs 3,210'))
  })
})

describe('ranges', () => {
  it('of rates share one "Rs"', () => {
    expect(rangeRate(2_887.24, 3_528.84)).toBe(t('Rs 2,890–3,530'))
  })

  it('of totals share one unit when they can', () => {
    expect(rangeShort(10_178_000, 12_440_000)).toBe(t('Rs 1.02–1.24 crore'))
    expect(rangeShort(4_500_000, 5_500_000)).toBe(t('Rs 45–55 lakh'))
  })

  it('of totals give both ends the same decimal places', () => {
    expect(rangeShort(39_000_000, 47_700_000)).toBe(t('Rs 3.90–4.77 crore'))
    expect(rangeShort(20_000_000, 25_000_000)).toBe(t('Rs 2.0–2.5 crore'))
  })

  it('of totals name both units when they differ', () => {
    expect(rangeShort(9_500_000, 11_000_000)).toBe(t('Rs 95 lakh') + ' – ' + t('1.1 crore'))
  })

  it('of steel are in tonnes for a whole house', () => {
    expect(steelRange(4_900, 7_000)).toBe(t('4.9–7 tonnes'))
    expect(steelRange(850, 990)).toBe(t('850–990 kg'))
  })
})

describe('quantities', () => {
  it('are rounded to a sensible step', () => {
    expect(quantity(54_375)).toBe('54,400')
    expect(quantity(1_023.4)).toBe('1,020')
    expect(quantity(47.4)).toBe('47')
  })

  it('show steel in tonnes once there is a lot of it', () => {
    expect(steel(3_400)).toBe(t('3.4 tonnes'))
    expect(steel(850)).toBe(t('850 kg'))
  })

  it('show shares as whole percentages', () => {
    expect(percent(0.138)).toBe('14%')
  })
})

describe('typed amounts', () => {
  it.each([
    ['3650', 3_650],
    ['3,650', 3_650],
    ['Rs 3650/-', 3_650],
    ['Rs. 3,650 per sq ft', 3_650],
    ['3650/sqft', 3_650],
    ['74 lakh', 7_400_000],
    ['74 lac', 7_400_000],
    ['1.2 crore', 12_000_000],
    ['1.2cr', 12_000_000],
    ['650k', 650_000],
    ['  2,25,00,000  ', 22_500_000],
  ])('"%s" is %d', (text, value) => {
    expect(parseAmount(text)).toBe(value)
  })

  it.each(['', 'abc', '12 apples', '1.2.3', 'lakh'])('"%s" is not a number', (text) => {
    expect(parseAmount(text)).toBeNull()
  })
})
