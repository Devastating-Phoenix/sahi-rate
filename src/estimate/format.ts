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

/** A whole quantity, grouped: 54,375. Rounded to a sensible step for big numbers. */
export function quantity(value: number): string {
  const step = value >= 10_000 ? 100 : value >= 1_000 ? 10 : 1
  return whole.format(Math.round(value / step) * step)
}

/** Kilograms as tonnes when there are many: 3,825 kg → "3.8 tonnes". */
export function steel(kg: number): string {
  return kg >= 1_000 ? `${short(kg / 1000)}${NBSP}tonnes` : `${whole.format(Math.round(kg))}${NBSP}kg`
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
