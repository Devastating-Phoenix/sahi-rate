import type { FinishItem, GreyItem, MaterialKey, Range, Rates } from './types'

/** When and where the default prices were checked. */
export const RATES_AS_OF = '19 December 2026'
export const RATES_PLACE = 'Lahore'

/**
 * Lahore prices, checked on 19 December 2026 against the sources in SOURCES.
 * They are a starting point: every one can be changed in the app.
 */
export const DEFAULT_RATES: Rates = {
  bricksPer1000: 18_500,
  cementPerBag: 1_620,
  steelPerKg: 265,
  sandPerCft: 80,
  crushPerCft: 140,
  labourPerSqft: 600,
  siteWorksPerSqft: 350,
  finishingPerSqft: { basic: 3_000, standard: 4_000, premium: 5_800 },
  marginPercent: 10,
}

/**
 * Grey-structure materials per sq ft of covered area, for a typical one or two storey house
 * with 9 inch outer walls, plaster included. Low and high cover simpler and heavier designs.
 */
export const QUANTITY_PER_SQFT: Record<MaterialKey, Range> = {
  bricks: { low: 22, typical: 25, high: 28 },
  cement: { low: 0.4, typical: 0.47, high: 0.55 },
  steel: { low: 1.4, typical: 1.7, high: 2.0 },
  sand: { low: 1.6, typical: 1.9, high: 2.2 },
  crush: { low: 0.8, typical: 1.0, high: 1.2 },
}

export const MATERIALS: Record<MaterialKey, { label: string; unit: string }> = {
  bricks: { label: 'Bricks (awwal)', unit: 'bricks' },
  cement: { label: 'Cement', unit: 'bags' },
  steel: { label: 'Steel (saria)', unit: 'kg' },
  sand: { label: 'Sand', unit: 'cft' },
  crush: { label: 'Crush (bajri)', unit: 'cft' },
}

/** Plaster's share of the grey rate per sq ft of covered area: about 3.2 sq ft of plaster per sq ft built. */
export const PLASTER_LABOUR_PER_SQFT = 100
export const PLASTER_MATERIAL_PER_SQFT = 80

/** What each grey-structure item adds per sq ft of covered area, before the contractor's margin. */
export const GREY_ITEMS: Record<GreyItem, { label: string; hint: string }> = {
  steel: { label: 'Steel (saria)', hint: 'Some quotes leave steel out because its price moves.' },
  plaster: { label: 'Plaster, inside and out', hint: 'Sometimes priced separately.' },
  electrical: { label: 'Electrical pipes and boxes', hint: 'The concealed conduit, not the wiring.' },
  plumbing: { label: 'Plumbing and sewer pipes', hint: 'Concealed water and drain lines.' },
  dpc: { label: 'DPC and termite proofing', hint: 'Damp-proof course at plinth level.' },
}

export const GREY_ITEM_PER_SQFT: Record<Exclude<GreyItem, 'steel'>, number> = {
  plaster: PLASTER_LABOUR_PER_SQFT + PLASTER_MATERIAL_PER_SQFT,
  electrical: 70,
  plumbing: 90,
  dpc: 30,
}

/** Finishing items, as a share of the finishing rate. */
export const FINISH_ITEMS: Record<FinishItem, { label: string; hint: string; share: number }> = {
  woodwork: { label: 'Kitchen cabinets and wardrobes', hint: 'Often the first thing left out.', share: 0.15 },
  sanitary: { label: 'Bathroom fittings', hint: 'Basins, WCs, taps and showers.', share: 0.1 },
  fittings: { label: 'Lights and fans', hint: 'Fittings, not the wiring.', share: 0.05 },
}

export const FINISH_LEVELS = {
  basic: { label: 'Basic', hint: 'Local tiles and fittings, simple woodwork' },
  standard: { label: 'Standard', hint: 'Good local brands, porcelain tiles' },
  premium: { label: 'Premium', hint: 'Imported fittings, marble, custom woodwork' },
} as const

/** DHA, Bahria Town and similar societies ask for more, so building there costs more. */
export const PREMIUM_AREA_UPLIFT = 0.07

/** A quote within this share of the typical price is fair. */
export const FAIR_BAND = 0.1

export const SOURCES = [
  {
    what: 'Cement, Lahore average Rs 1,622 a bag',
    where: 'Pakistan Times, 19 Dec 2026',
    url: 'https://www.pakistantimes.com/cement-steel-prices-pakistan-19-december-2026-20169/',
  },
  {
    what: 'Steel, Rs 252 to 263 a kg',
    where: 'steelprice.pk, 17 Dec 2026',
    url: 'https://steelprice.pk/',
  },
  {
    what: 'Awwal bricks, Rs 17,000 to 20,000 per 1,000 in Lahore',
    where: 'The M Square and Wooden Box Trading, 2026',
    url: 'https://themsquare.com.pk/bricks-rate-in-lahore/',
  },
  {
    what: 'Sand and crush per cft in Lahore',
    where: 'Civil Construction Guide, Nov 2026',
    url: 'https://civilconstructionguide.com/grey-structure-material-rates-in-pakistan/',
  },
  {
    what: 'Grey structure Rs 3,000 to 3,500 per sq ft; standard finishing Rs 4,200',
    where: 'Avenir Developments, Dec 2026',
    url: 'https://avenirdevelopments.com/house-construction-cost/',
  },
  {
    what: 'Grey structure Rs 2,800 to 3,600; labour Rs 450 to 680 per sq ft',
    where: 'Glorious Builders, 2026',
    url: 'https://gloriousbuilders.com/grey-structure-construction-cost-in-lahore-with-materials-and-labour/',
  },
  {
    what: 'Finishing only Rs 3,900 to 5,300; complete Rs 6,700 to 8,800 per sq ft',
    where: 'ACCO, 2026',
    url: 'https://acco.com.pk/house-construction-cost-lahore/',
  },
] as const
