import { headline, VERDICTS } from './estimate/advice'
import { count, rangeRate, rsRate, rsShort } from './estimate/format'
import type { Estimate, Scope } from './estimate/types'

const WORK: Record<Scope, string> = {
  grey: 'a grey structure with material',
  labour: 'labour only',
  complete: 'a complete house',
  finishing: 'finishing only',
}

/** A short message for the family WhatsApp group, with the link to the full check. */
export function whatsappText(result: Estimate, url: string): string {
  const { input } = result
  const lines = [
    'I checked our contractor’s quote on Sahi Rate.',
    `Quote: ${rsRate(result.quotedPerSqft)} per sq ft for ${WORK[input.scope]}, ${count(input.coveredSqft)} sq ft in all (${rsShort(result.quotedTotal)}).`,
    `Verdict: *${VERDICTS[result.verdict].stamp.toUpperCase()}*. ${headline(result)}`,
    `Fair range: ${rangeRate(result.fairLowPerSqft, result.fairHighPerSqft)} per sq ft.`,
    `See the full check: ${url}`,
  ]
  // WhatsApp shows no-break spaces fine, but plain ones copy and paste better.
  return lines.join('\n').replace(/ /g, ' ')
}

/** Opens WhatsApp with the message ready and lets the person choose who gets it. */
export function whatsappLink(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`
}
