/** Keeps "Rs" with its number, and a number with "lakh" or "crore", on one line. */
export const NBSP = ' '

const whole = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })

/** Three significant figures, without trailing zeros: 72.18 → "72.2", 1.6 → "1.6". */
function short(value: number): string {
  const decimals = value >= 100 ? 0 : value >= 10 ? 1 : 2
  return String(Number(value.toFixed(decimals)))
}

function sign(value: number): string {
  return value < 0 ? '−' : ''
}

/** Rupees in full, grouped the Pakistani way: Rs 72,18,000. */
export function rs(value: number): string {
  return `${sign(value)}Rs${NBSP}${whole.format(Math.abs(Math.round(value)))}`
}

/** Rupees as people say them: Rs 3,210, Rs 72.2 lakh, Rs 1.62 crore. */
export function rsShort(value: number): string {
  const amount = Math.abs(value)
  if (amount >= 9_995_000) return `${sign(value)}Rs${NBSP}${short(amount / 1e7)}${NBSP}crore`
  if (amount >= 100_000) return `${sign(value)}Rs${NBSP}${short(amount / 1e5)}${NBSP}lakh`
  return rs(value)
}

/** A rate per sq ft, rounded to the nearest Rs 10. */
export function rsRate(value: number): string {
  return rs(Math.round(value / 10) * 10)
}

/** A figure the family typed, such as the covered area, grouped but never rounded: 3,525. */
export function count(value: number): string {
  return whole.format(Math.round(value))
}

/** A whole quantity, grouped: 54,375. Rounded to a sensible step for big numbers. */
export function quantity(value: number): string {
  const step = value >= 10_000 ? 100 : value >= 1_000 ? 10 : 1
  return whole.format(Math.round(value / step) * step)
}

/** Tonnes to one decimal place, which is as close as steel is ever weighed on site: 5,993 kg → "6". */
function tonnes(kg: number): string {
  return String(Number((kg / 1000).toFixed(1)))
}

/** Kilograms as tonnes when there are many: 3,825 kg → "3.8 tonnes". */
export function steel(kg: number): string {
  return kg >= 1_000 ? `${tonnes(kg)}${NBSP}tonnes` : `${whole.format(Math.round(kg))}${NBSP}kg`
}

/** A range of rates per sq ft: Rs 2,890–3,530. */
export function rangeRate(low: number, high: number): string {
  const tens = (value: number) => whole.format(Math.round(value / 10) * 10)
  return `Rs${NBSP}${tens(low)}–${tens(high)}`
}

function unitOf(amount: number): 'crore' | 'lakh' | null {
  if (amount >= 9_995_000) return 'crore'
  if (amount >= 100_000) return 'lakh'
  return null
}

/** Both ends of a range to the same decimal places, so 3.9 and 4.77 read as 3.90–4.77. */
function shortPair(low: number, high: number): string {
  const ends = [short(low), short(high)]
  const places = Math.max(...ends.map((end) => (end.split('.')[1] ?? '').length))
  return ends.map((end) => Number(end).toFixed(places)).join('–')
}

/** A range of totals in the words people use: Rs 1.02–1.24 crore, Rs 95 lakh – 1.1 crore. */
export function rangeShort(low: number, high: number): string {
  const unit = unitOf(low)
  if (unit !== null && unit === unitOf(high)) {
    const size = unit === 'crore' ? 1e7 : 1e5
    return `Rs${NBSP}${shortPair(low / size, high / size)}${NBSP}${unit}`
  }
  return `${rsShort(low)} – ${rsShort(high).replace(`Rs${NBSP}`, '')}`
}

/** A range of steel: 4.9–7 tonnes, or 850–1,020 kg for a small job. */
export function steelRange(lowKg: number, highKg: number): string {
  if (highKg >= 1_000) return `${tonnes(lowKg)}–${tonnes(highKg)}${NBSP}tonnes`
  return `${whole.format(Math.round(lowKg))}–${whole.format(Math.round(highKg))}${NBSP}kg`
}

/** A share as a whole percentage: 0.138 → "14%". */
export function percent(share: number): string {
  return `${Math.round(share * 100)}%`
}

const UNITS: Record<string, number> = {
  k: 1e3,
  thousand: 1e3,
  hazar: 1e3,
  hazaar: 1e3,
  l: 1e5,
  lac: 1e5,
  lacs: 1e5,
  lakh: 1e5,
  lakhs: 1e5,
  cr: 1e7,
  crore: 1e7,
  crores: 1e7,
  karor: 1e7,
}

/**
 * Reads an amount the way people type it: "3,650", "Rs 3650/-", "74 lakh", "1.2 crore",
 * "3650 per sq ft". Returns null when it isn't a number.
 */
export function parseAmount(text: string): number | null {
  let s = text.toLowerCase().trim()
  s = s.replace(/^(rs\.?|pkr)\s*/, '')
  s = s.replace(/(\/|per)\s*(sq\.?\s*ft\.?|sft|sqft|square\s*f(ee|oo)t)\s*$/, '')
  s = s.replace(/\/-\s*$/, '')
  s = s.replace(/[,\s]/g, '')
  const match = /^(\d+(?:\.\d+)?|\.\d+)([a-z]*)$/.exec(s)
  if (!match) return null
  const multiplier = match[2] === '' ? 1 : UNITS[match[2]]
  if (!multiplier) return null
  const value = Number(match[1]) * multiplier
  return Number.isFinite(value) ? value : null
}
