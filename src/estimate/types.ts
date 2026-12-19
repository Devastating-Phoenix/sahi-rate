/** What the contractor's quote covers. */
export type Scope = 'grey' | 'labour' | 'complete' | 'finishing'

export type FinishLevel = 'basic' | 'standard' | 'premium'

/** Where the house is: premium societies cost more to build in. */
export type Area = 'regular' | 'premium'

export type MaterialKey = 'bricks' | 'cement' | 'steel' | 'sand' | 'crush'

/** Parts of a grey structure that some quotes leave out. */
export type GreyItem = 'steel' | 'plaster' | 'electrical' | 'plumbing' | 'dpc'

/** Parts of finishing that some quotes leave out. */
export type FinishItem = 'woodwork' | 'sanitary' | 'fittings'

export type ItemKey = GreyItem | FinishItem

export interface Range {
  low: number
  typical: number
  high: number
}

/** Prices the estimate is built from. All in rupees. */
export interface Rates {
  bricksPer1000: number
  cementPerBag: number
  steelPerKg: number
  sandPerCft: number
  crushPerCft: number
  /** Grey-structure labour per sq ft of covered area, plaster included. */
  labourPerSqft: number
  /** Pipes, DPC, shuttering, site water and power, per sq ft of covered area. */
  siteWorksPerSqft: number
  /** All-in finishing rate per sq ft of covered area, material and labour. */
  finishingPerSqft: Record<FinishLevel, number>
  /** Contractor's margin on a grey structure, in percent. */
  marginPercent: number
}

export interface QuoteInput {
  scope: Scope
  finish: FinishLevel
  area: Area
  coveredSqft: number
  quoteMode: 'perSqft' | 'total'
  quoteAmount: number
  /** Items the quote does not include. */
  excluded: ItemKey[]
}

export type Verdict = 'too-low' | 'low' | 'fair' | 'high' | 'too-high'

export interface BuildUpLine {
  label: string
  detail?: string
  perSqft: number
}

export interface ExcludedLine {
  key: ItemKey
  label: string
  perSqft: number
  total: number
}

export interface MaterialLine {
  key: MaterialKey
  label: string
  unit: string
  /** Quantity for the whole house. */
  quantity: Range
  /** Cost of the typical quantity at today's price. */
  cost: number
  /** False when the family buys it themselves: steel left out, or a labour-only quote. */
  inQuote: boolean
}

export interface Estimate {
  input: QuoteInput
  /** A typical price for exactly what the quote covers. */
  typicalPerSqft: number
  fairLowPerSqft: number
  fairHighPerSqft: number
  quotedPerSqft: number
  quotedTotal: number
  typicalTotal: number
  fairLowTotal: number
  fairHighTotal: number
  /** Quote divided by the typical price. */
  ratio: number
  verdict: Verdict
  /** Quote minus the typical price, for the whole house. */
  differenceTotal: number
  /** What the family pays on top, for parts the quote leaves out. */
  excludedLines: ExcludedLine[]
  excludedTotal: number
  /** Grey-structure materials the house needs, or null for finishing only. */
  materials: MaterialLine[] | null
  /** How the typical price per sq ft is made up. */
  buildUp: BuildUpLine[]
}
