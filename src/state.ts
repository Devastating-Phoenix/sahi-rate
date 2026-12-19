import { DEFAULT_RATES } from './estimate/defaults'
import { itemsFor } from './estimate/estimate'
import { parseAmount } from './estimate/format'
import type { Area, FinishLevel, ItemKey, QuoteInput, Rates, Scope } from './estimate/types'

/** What the family has typed, kept as text so the boxes show exactly what they typed. */
export interface FormState {
  scope: Scope
  finish: FinishLevel
  area: Area
  sqft: string
  quoteMode: 'perSqft' | 'total'
  quote: string
  excluded: ItemKey[]
}

export const EMPTY_FORM: FormState = {
  scope: 'grey',
  finish: 'standard',
  area: 'regular',
  sqft: '',
  quoteMode: 'perSqft',
  quote: '',
  excluded: [],
}

/** A 10 marla, two-storey house in Lahore with a grey-structure quote that runs high. */
export const EXAMPLE_FORM: FormState = {
  ...EMPTY_FORM,
  sqft: '3,525',
  quote: '3,650',
}

export type RateKey =
  | 'cement'
  | 'steel'
  | 'bricks'
  | 'sand'
  | 'crush'
  | 'labour'
  | 'site'
  | 'margin'
  | 'basic'
  | 'standard'
  | 'premium'

export type RateText = Record<RateKey, string>

export interface RateField {
  key: RateKey
  label: string
  unit: string
  group: 'materials' | 'work' | 'finishing'
}

export const RATE_FIELDS: RateField[] = [
  { key: 'cement', label: 'Cement', unit: 'per 50 kg bag', group: 'materials' },
  { key: 'steel', label: 'Steel (saria)', unit: 'per kg', group: 'materials' },
  { key: 'bricks', label: 'Bricks (awwal)', unit: 'per 1,000', group: 'materials' },
  { key: 'sand', label: 'Sand', unit: 'per cft', group: 'materials' },
  { key: 'crush', label: 'Crush (bajri)', unit: 'per cft', group: 'materials' },
  { key: 'labour', label: 'Labour, plaster included', unit: 'per sq ft', group: 'work' },
  { key: 'site', label: 'Pipes, DPC and site costs', unit: 'per sq ft', group: 'work' },
  { key: 'margin', label: 'Contractor’s margin', unit: 'percent', group: 'work' },
  { key: 'basic', label: 'Basic finishing', unit: 'per sq ft', group: 'finishing' },
  { key: 'standard', label: 'Standard finishing', unit: 'per sq ft', group: 'finishing' },
  { key: 'premium', label: 'Premium finishing', unit: 'per sq ft', group: 'finishing' },
]

const RATE_KEYS = RATE_FIELDS.map((field) => field.key)

export const DEFAULT_RATE_VALUES: Record<RateKey, number> = {
  cement: DEFAULT_RATES.cementPerBag,
  steel: DEFAULT_RATES.steelPerKg,
  bricks: DEFAULT_RATES.bricksPer1000,
  sand: DEFAULT_RATES.sandPerCft,
  crush: DEFAULT_RATES.crushPerCft,
  labour: DEFAULT_RATES.labourPerSqft,
  site: DEFAULT_RATES.siteWorksPerSqft,
  margin: DEFAULT_RATES.marginPercent,
  basic: DEFAULT_RATES.finishingPerSqft.basic,
  standard: DEFAULT_RATES.finishingPerSqft.standard,
  premium: DEFAULT_RATES.finishingPerSqft.premium,
}

const grouped = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 })

export const DEFAULT_RATE_TEXT = Object.fromEntries(
  RATE_KEYS.map((key) => [key, grouped.format(DEFAULT_RATE_VALUES[key])]),
) as RateText

/** A typed price, or the Lahore default while the box is empty or not a number. */
export function rateValue(text: RateText, key: RateKey): number {
  const value = parseAmount(text[key])
  return value === null ? DEFAULT_RATE_VALUES[key] : value
}

export function ratesFromText(text: RateText): Rates {
  const v = (key: RateKey) => rateValue(text, key)
  return {
    cementPerBag: v('cement'),
    steelPerKg: v('steel'),
    bricksPer1000: v('bricks'),
    sandPerCft: v('sand'),
    crushPerCft: v('crush'),
    labourPerSqft: v('labour'),
    siteWorksPerSqft: v('site'),
    marginPercent: v('margin'),
    finishingPerSqft: { basic: v('basic'), standard: v('standard'), premium: v('premium') },
  }
}

/** The prices the family has changed from the Lahore defaults. */
export function changedRates(text: RateText): RateKey[] {
  return RATE_KEYS.filter((key) => rateValue(text, key) !== DEFAULT_RATE_VALUES[key])
}

export function toInput(form: FormState): QuoteInput {
  return {
    scope: form.scope,
    finish: form.finish,
    area: form.area,
    coveredSqft: parseAmount(form.sqft) ?? 0,
    quoteMode: form.quoteMode,
    quoteAmount: parseAmount(form.quote) ?? 0,
    excluded: form.excluded,
  }
}

const SCOPES: Scope[] = ['grey', 'labour', 'complete', 'finishing']
const FINISHES: FinishLevel[] = ['basic', 'standard', 'premium']
const ITEMS: ItemKey[] = ['steel', 'plaster', 'electrical', 'plumbing', 'dpc', 'woodwork', 'sanitary', 'fittings']

function positive(text: string | null): number | null {
  if (text === null) return null
  const value = parseAmount(text)
  return value !== null && value > 0 ? value : null
}

/** The form and prices as a link, leaving out anything still at its default. */
export function toQuery(form: FormState, rates: RateText): string {
  const params = new URLSearchParams()
  if (form.scope !== 'grey') params.set('work', form.scope)
  if ((form.scope === 'complete' || form.scope === 'finishing') && form.finish !== 'standard') {
    params.set('finish', form.finish)
  }
  if (form.area === 'premium') params.set('dha', '1')
  const sqft = positive(form.sqft)
  if (sqft) params.set('sqft', String(sqft))
  const quote = positive(form.quote)
  if (quote) params.set(form.quoteMode === 'total' ? 'total' : 'rate', String(quote))
  const allowed = itemsFor(form.scope)
  const excluded = form.excluded.filter((key) => allowed.includes(key))
  if (excluded.length > 0) params.set('without', excluded.join('.'))
  for (const key of changedRates(rates)) params.set(`p_${key}`, String(rateValue(rates, key)))
  return params.toString()
}

/** Reads a shared link back into the form, ignoring anything it doesn't recognise. */
export function fromQuery(search: string): { form: FormState; rates: RateText } {
  const params = new URLSearchParams(search)
  const form: FormState = { ...EMPTY_FORM, excluded: [] }

  const work = params.get('work') as Scope | null
  if (work && SCOPES.includes(work)) form.scope = work
  const finish = params.get('finish') as FinishLevel | null
  if (finish && FINISHES.includes(finish)) form.finish = finish
  if (params.get('dha') === '1') form.area = 'premium'

  const sqft = positive(params.get('sqft'))
  if (sqft) form.sqft = grouped.format(sqft)
  const total = positive(params.get('total'))
  const rate = positive(params.get('rate'))
  if (total) {
    form.quoteMode = 'total'
    form.quote = grouped.format(total)
  } else if (rate) {
    form.quote = grouped.format(rate)
  }

  const without = params.get('without')
  if (without) {
    form.excluded = without.split('.').filter((key): key is ItemKey => ITEMS.includes(key as ItemKey))
  }

  const rates = { ...DEFAULT_RATE_TEXT }
  for (const key of RATE_KEYS) {
    const text = params.get(`p_${key}`)
    const value = text === null ? null : parseAmount(text)
    if (value !== null) rates[key] = grouped.format(value)
  }
  return { form, rates }
}
