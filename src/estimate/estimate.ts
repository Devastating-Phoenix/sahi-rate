import {
  DEFAULT_RATES,
  FAIR_BAND,
  FINISH_ITEMS,
  FINISH_LEVELS,
  GREY_ITEMS,
  GREY_ITEM_PER_SQFT,
  MATERIALS,
  PLASTER_LABOUR_PER_SQFT,
  PREMIUM_AREA_UPLIFT,
  QUANTITY_PER_SQFT,
} from './defaults'
import type {
  BuildUpLine,
  Estimate,
  ExcludedLine,
  FinishItem,
  GreyItem,
  ItemKey,
  MaterialKey,
  MaterialLine,
  QuoteInput,
  Rates,
  Scope,
  Verdict,
} from './types'

export const MATERIAL_KEYS: MaterialKey[] = ['bricks', 'cement', 'steel', 'sand', 'crush']
export const GREY_ITEM_KEYS: GreyItem[] = ['steel', 'plaster', 'electrical', 'plumbing', 'dpc']
export const FINISH_ITEM_KEYS: FinishItem[] = ['woodwork', 'sanitary', 'fittings']

/** Below this share of the typical price, something is probably being cut. */
export const TOO_LOW = 0.8
/** Above this share of the typical price, get another quote. */
export const TOO_HIGH = 1.25

/** Price of one brick, one bag, one kg or one cft. */
export function unitPrice(key: MaterialKey, rates: Rates): number {
  switch (key) {
    case 'bricks':
      return rates.bricksPer1000 / 1000
    case 'cement':
      return rates.cementPerBag
    case 'steel':
      return rates.steelPerKg
    case 'sand':
      return rates.sandPerCft
    case 'crush':
      return rates.crushPerCft
  }
}

/** The items a quote of this kind may leave out. */
export function itemsFor(scope: Scope): ItemKey[] {
  switch (scope) {
    case 'grey':
      return GREY_ITEM_KEYS
    case 'labour':
      return ['plaster']
    case 'complete':
      return [...GREY_ITEM_KEYS, ...FINISH_ITEM_KEYS]
    case 'finishing':
      return FINISH_ITEM_KEYS
  }
}

export function itemLabel(key: ItemKey): string {
  return key in GREY_ITEMS ? GREY_ITEMS[key as GreyItem].label : FINISH_ITEMS[key as FinishItem].label
}

export function verdictFor(ratio: number): Verdict {
  if (ratio < TOO_LOW) return 'too-low'
  if (ratio < 1 - FAIR_BAND) return 'low'
  if (ratio <= 1 + FAIR_BAND) return 'fair'
  if (ratio <= TOO_HIGH) return 'high'
  return 'too-high'
}

/** A quote typed into the wrong box: a total as a rate, or a rate as a total. */
export function looksMistyped(input: Pick<QuoteInput, 'quoteMode' | 'quoteAmount'>): boolean {
  if (!(input.quoteAmount > 0)) return false
  return input.quoteMode === 'perSqft' ? input.quoteAmount > 30_000 : input.quoteAmount < 100_000
}

interface Part {
  lines: BuildUpLine[]
  perSqft: number
  /** Items left out, priced per sq ft as a contractor would charge for them. */
  excluded: { key: ItemKey; perSqft: number }[]
}

function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, 0)
}

function greyPart(rates: Rates, excluded: Set<ItemKey>): Part {
  const margin = rates.marginPercent / 100
  const lines: BuildUpLine[] = MATERIAL_KEYS.map((key) => {
    const quantity = QUANTITY_PER_SQFT[key].typical
    const price = unitPrice(key, rates)
    return {
      label: MATERIALS[key].label,
      detail: `${quantity} ${MATERIALS[key].unit} at Rs ${price.toLocaleString('en-IN')}`,
      perSqft: quantity * price,
    }
  })
  lines.push({ label: 'Labour', detail: 'plaster included', perSqft: rates.labourPerSqft })
  lines.push({ label: 'Pipes, DPC, shuttering and site costs', perSqft: rates.siteWorksPerSqft })

  const left = GREY_ITEM_KEYS.filter((key) => excluded.has(key)).map((key) => ({
    key,
    perSqft: key === 'steel' ? QUANTITY_PER_SQFT.steel.typical * rates.steelPerKg : GREY_ITEM_PER_SQFT[key],
  }))
  for (const item of left) {
    lines.push({ label: `Not in this quote: ${itemLabel(item.key).toLowerCase()}`, perSqft: -item.perSqft })
  }

  const beforeMargin = sum(lines.map((line) => line.perSqft))
  lines.push({ label: "Contractor's margin", detail: `${rates.marginPercent}%`, perSqft: beforeMargin * margin })

  return {
    lines,
    perSqft: beforeMargin * (1 + margin),
    excluded: left.map((item) => ({ key: item.key, perSqft: item.perSqft * (1 + margin) })),
  }
}

function labourPart(rates: Rates, excluded: Set<ItemKey>): Part {
  const lines: BuildUpLine[] = [{ label: 'Labour', detail: 'plaster included', perSqft: rates.labourPerSqft }]
  const left = excluded.has('plaster') ? [{ key: 'plaster' as const, perSqft: PLASTER_LABOUR_PER_SQFT }] : []
  for (const item of left) {
    lines.push({ label: 'Not in this quote: plaster labour', perSqft: -item.perSqft })
  }
  return { lines, perSqft: sum(lines.map((line) => line.perSqft)), excluded: left }
}

function finishingPart(rates: Rates, input: QuoteInput, excluded: Set<ItemKey>): Part {
  const base = rates.finishingPerSqft[input.finish]
  const lines: BuildUpLine[] = [
    { label: `Finishing, ${FINISH_LEVELS[input.finish].label.toLowerCase()}`, detail: 'material and labour', perSqft: base },
  ]
  const left = FINISH_ITEM_KEYS.filter((key) => excluded.has(key)).map((key) => ({
    key,
    perSqft: base * FINISH_ITEMS[key].share,
  }))
  for (const item of left) {
    lines.push({ label: `Not in this quote: ${itemLabel(item.key).toLowerCase()}`, perSqft: -item.perSqft })
  }
  return { lines, perSqft: sum(lines.map((line) => line.perSqft)), excluded: left }
}

function materialLines(input: QuoteInput, rates: Rates, excluded: Set<ItemKey>): MaterialLine[] | null {
  if (input.scope === 'finishing') return null
  return MATERIAL_KEYS.map((key) => {
    const perSqft = QUANTITY_PER_SQFT[key]
    const area = input.coveredSqft
    return {
      key,
      label: MATERIALS[key].label,
      unit: MATERIALS[key].unit,
      quantity: { low: perSqft.low * area, typical: perSqft.typical * area, high: perSqft.high * area },
      cost: perSqft.typical * area * unitPrice(key, rates),
      inQuote: input.scope !== 'labour' && !(key === 'steel' && excluded.has('steel')),
    }
  })
}

/**
 * Compares a quote with a typical price for exactly the work it covers.
 * Returns null until the house size and the quote are both filled in.
 */
export function estimate(input: QuoteInput, rates: Rates = DEFAULT_RATES): Estimate | null {
  const area = input.coveredSqft
  if (!(area > 0) || !(input.quoteAmount > 0)) return null

  const allowed = itemsFor(input.scope)
  const excluded = new Set(input.excluded.filter((key) => allowed.includes(key)))

  const parts: Part[] = []
  if (input.scope === 'grey' || input.scope === 'complete') parts.push(greyPart(rates, excluded))
  if (input.scope === 'labour') parts.push(labourPart(rates, excluded))
  if (input.scope === 'complete' || input.scope === 'finishing') parts.push(finishingPart(rates, input, excluded))

  const uplift = input.area === 'premium' ? 1 + PREMIUM_AREA_UPLIFT : 1
  const base = sum(parts.map((part) => part.perSqft))
  const buildUp = parts.flatMap((part) => part.lines)
  if (uplift > 1) {
    buildUp.push({
      label: 'DHA, Bahria or similar',
      detail: `+${Math.round(PREMIUM_AREA_UPLIFT * 100)}%`,
      perSqft: base * (uplift - 1),
    })
  }

  const typicalPerSqft = base * uplift
  // Prices typed as zero leave nothing to compare with.
  if (!(typicalPerSqft > 0)) return null
  const quotedPerSqft = input.quoteMode === 'perSqft' ? input.quoteAmount : input.quoteAmount / area
  const quotedTotal = input.quoteMode === 'total' ? input.quoteAmount : input.quoteAmount * area
  const ratio = quotedPerSqft / typicalPerSqft

  const excludedLines: ExcludedLine[] = parts
    .flatMap((part) => part.excluded)
    .map((item) => ({
      key: item.key,
      label: itemLabel(item.key),
      perSqft: item.perSqft * uplift,
      total: item.perSqft * uplift * area,
    }))

  return {
    input,
    typicalPerSqft,
    fairLowPerSqft: typicalPerSqft * (1 - FAIR_BAND),
    fairHighPerSqft: typicalPerSqft * (1 + FAIR_BAND),
    quotedPerSqft,
    quotedTotal,
    typicalTotal: typicalPerSqft * area,
    fairLowTotal: typicalPerSqft * (1 - FAIR_BAND) * area,
    fairHighTotal: typicalPerSqft * (1 + FAIR_BAND) * area,
    ratio,
    verdict: verdictFor(ratio),
    differenceTotal: quotedTotal - typicalPerSqft * area,
    excludedLines,
    excludedTotal: sum(excludedLines.map((line) => line.total)),
    materials: materialLines(input, rates, excluded),
    buildUp,
  }
}
