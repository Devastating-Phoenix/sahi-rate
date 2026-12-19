const whole = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })

/** Three significant figures, without trailing zeros: 72.18 → "72.2", 1.6 → "1.6". */
function short(value: number): string {
  const decimals = value >= 100 ? 0 : value >= 10 ? 1 : 2
  return String(Number(value.toFixed(decimals)))
}

/** Rupees in full, grouped the Pakistani way: Rs 72,18,000. */
export function rs(value: number): string {
  const sign = value < 0 ? '−' : ''
  return `${sign}Rs ${whole.format(Math.abs(Math.round(value)))}`
}

/** Rupees as people say them: Rs 3,210, Rs 72.2 lakh, Rs 1.62 crore. */
export function rsShort(value: number): string {
  const sign = value < 0 ? '−' : ''
  const amount = Math.abs(value)
  if (amount >= 1e7) return `${sign}Rs ${short(amount / 1e7)} crore`
  if (amount >= 1e5) return `${sign}Rs ${short(amount / 1e5)} lakh`
  return `${sign}Rs ${whole.format(Math.round(amount))}`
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
  return kg >= 1_000 ? `${short(kg / 1000)} tonnes` : `${whole.format(Math.round(kg))} kg`
}
