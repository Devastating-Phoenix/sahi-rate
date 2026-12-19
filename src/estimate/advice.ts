import { percent } from './format'
import type { Estimate, ItemKey, Scope, Verdict } from './types'

export type Tone = 'good' | 'warn' | 'bad'

export const VERDICTS: Record<Verdict, { stamp: string; urdu: string; tone: Tone; advice: string }> = {
  'too-low': {
    stamp: 'Too low',
    urdu: 'بہت سستا',
    tone: 'bad',
    advice:
      'A quote this far below today’s costs usually means something will be cut: fewer cement bags, thinner steel, second-class bricks or a missing item. Get an item-wise breakdown before you agree.',
  },
  low: {
    stamp: 'Low',
    urdu: 'سستا',
    tone: 'warn',
    advice:
      'A little under the typical price can be fine. Make sure the brands and quantities are written into the agreement.',
  },
  fair: {
    stamp: 'Fair',
    urdu: 'مناسب',
    tone: 'good',
    advice:
      'The price is in line with today’s costs. Now get the materials, the way the area is measured and the payment stages in writing.',
  },
  high: {
    stamp: 'High',
    urdu: 'مہنگا',
    tone: 'warn',
    advice: 'Ask for an item-wise breakdown and get two more quotes before you agree.',
  },
  'too-high': {
    stamp: 'Too high',
    urdu: 'بہت مہنگا',
    tone: 'bad',
    advice: 'This is well above what the work costs today. Get two more quotes and compare them line by line.',
  },
}

/** One sentence that says where the quote sits against the typical price. */
export function headline(result: Pick<Estimate, 'ratio' | 'verdict'>): string {
  const gap = Math.abs(result.ratio - 1)
  if (gap < 0.015) return 'Your quote is right on the typical price.'
  const side = result.ratio > 1 ? 'above' : 'below'
  if (result.verdict === 'fair') return `Your quote is ${percent(gap)} ${side} the typical price, inside the fair range.`
  return `Your quote is ${percent(gap)} ${side} the typical price.`
}

export interface Question {
  ask: string
  why: string
}

const BREAKDOWN_CHEAP: Question = {
  ask: 'Can I see an item-wise breakdown (BOQ)?',
  why: 'It shows where a low price saves money, so you can see what would be cut.',
}

const BREAKDOWN_DEAR: Question = {
  ask: 'Can I see an item-wise breakdown (BOQ)?',
  why: 'Compare each line with the material list here and with other quotes.',
}

const MEASUREMENT: Question = {
  ask: 'How will you measure the covered area?',
  why: 'Porches, the stair tower (mumty) and open shafts are counted differently by different contractors. Agree the method and the final number before you sign.',
}

const BRANDS: Question = {
  ask: 'Which cement and steel brands, and what grade of steel?',
  why: 'Get Grade 60 bars from a named mill and the cement brand written into the agreement.',
}

const PRICE_RISE: Question = {
  ask: 'Is the rate fixed if cement or steel prices go up?',
  why: 'These prices change often. Agree now who pays for a rise.',
}

const SITE_COSTS: Question = {
  ask: 'Who pays for water, electricity and the site guard?',
  why: 'They add up over a build that takes many months.',
}

const LABOUR_SCOPE: Question = {
  ask: 'Does the rate include plaster, shuttering and curing?',
  why: 'Labour quotes differ most on these three.',
}

const LABOUR_TOOLS: Question = {
  ask: 'Who brings the shuttering, scaffolding and mixer?',
  why: 'If you have to hire them, add the rent to the quote.',
}

const FINISH_BRANDS: Question = {
  ask: 'Which brands, and up to what price, for tiles, bathroom fittings and paint?',
  why: 'Finishing quotes can hide cheap allowances. Get brands and price limits in writing.',
}

const FINISH_WOOD: Question = {
  ask: 'Are doors, kitchen cabinets and wardrobes included, and in what wood?',
  why: 'Solid wood, MDF and chipboard are priced very differently.',
}

const STEEL_BUYER: Question = {
  ask: 'Who buys the steel, and who checks the weight?',
  why: 'Steel is one of the biggest costs. Buy it by weight, not by the number of bars.',
}

/** What to ask the contractor before signing, most important first. */
export function questions(scope: Scope, verdict: Verdict, excluded: ItemKey[]): Question[] {
  const list: Question[] = []
  if (verdict === 'too-low' || verdict === 'low') list.push(BREAKDOWN_CHEAP)
  if (verdict === 'high' || verdict === 'too-high') list.push(BREAKDOWN_DEAR)

  if (scope === 'grey' || scope === 'complete') {
    list.push(MEASUREMENT, BRANDS)
    if (excluded.includes('steel')) list.push(STEEL_BUYER)
    list.push(PRICE_RISE, SITE_COSTS)
  }
  if (scope === 'labour') list.push(LABOUR_SCOPE, MEASUREMENT, LABOUR_TOOLS)
  if (scope === 'finishing' || scope === 'complete') list.push(FINISH_BRANDS, FINISH_WOOD)

  return list.slice(0, 6)
}

export interface Stage {
  label: string
  share: number
}

const SIGNING = 'At signing'
const PLINTH = 'Foundation and plinth done'
const GROUND_ROOF = 'Ground floor roof cast'
const UPPER_ROOF = 'First floor roof cast'
const BRICKWORK = 'Brickwork done'
const PLASTER = 'Plaster done'
const TILES = 'Floors and tiles done'
const WOOD = 'Doors, kitchen and wardrobes fitted'
const PAINT = 'Paint and fittings done'
const HANDOVER = 'Handover, once faults are fixed'

/** A payment plan that never lets the money run ahead of the work. */
export function paymentStages(scope: Scope): Stage[] {
  switch (scope) {
    case 'grey':
    case 'labour':
      return [
        { label: SIGNING, share: 0.1 },
        { label: PLINTH, share: 0.15 },
        { label: GROUND_ROOF, share: 0.2 },
        { label: UPPER_ROOF, share: 0.2 },
        { label: BRICKWORK, share: 0.15 },
        { label: PLASTER, share: 0.1 },
        { label: HANDOVER, share: 0.1 },
      ]
    case 'finishing':
      return [
        { label: SIGNING, share: 0.1 },
        { label: TILES, share: 0.3 },
        { label: WOOD, share: 0.25 },
        { label: PAINT, share: 0.25 },
        { label: HANDOVER, share: 0.1 },
      ]
    case 'complete':
      return [
        { label: SIGNING, share: 0.05 },
        { label: PLINTH, share: 0.1 },
        { label: GROUND_ROOF, share: 0.1 },
        { label: UPPER_ROOF, share: 0.1 },
        { label: BRICKWORK, share: 0.1 },
        { label: PLASTER, share: 0.1 },
        { label: TILES, share: 0.15 },
        { label: WOOD, share: 0.1 },
        { label: PAINT, share: 0.1 },
        { label: HANDOVER, share: 0.1 },
      ]
  }
}

/** True when the plan has a stage for each of two roofs, which a one-storey house folds together. */
export function hasUpperRoof(stages: Stage[]): boolean {
  return stages.some((stage) => stage.label === UPPER_ROOF)
}
