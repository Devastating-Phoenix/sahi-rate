import { describe, expect, it } from 'vitest'
import { quantity, rs, rsRate, rsShort, steel } from './format'

describe('rupees', () => {
  it('are grouped in lakhs and crores', () => {
    expect(rs(3_210)).toBe('Rs 3,210')
    expect(rs(7_218_000)).toBe('Rs 72,18,000')
    expect(rs(-920_000)).toBe('−Rs 9,20,000')
  })

  it('are said the way people say them', () => {
    expect(rsShort(85_000)).toBe('Rs 85,000')
    expect(rsShort(7_218_000)).toBe('Rs 72.2 lakh')
    expect(rsShort(450_000)).toBe('Rs 4.5 lakh')
    expect(rsShort(16_200_000)).toBe('Rs 1.62 crore')
    expect(rsShort(-920_000)).toBe('−Rs 9.2 lakh')
  })

  it('per sq ft are rounded to the nearest 10', () => {
    expect(rsRate(3_208.04)).toBe('Rs 3,210')
  })
})

describe('quantities', () => {
  it('are rounded to a sensible step', () => {
    expect(quantity(54_375)).toBe('54,400')
    expect(quantity(1_023.4)).toBe('1,020')
    expect(quantity(47.4)).toBe('47')
  })

  it('show steel in tonnes once there is a lot of it', () => {
    expect(steel(3_400)).toBe('3.4 tonnes')
    expect(steel(850)).toBe('850 kg')
  })
})
