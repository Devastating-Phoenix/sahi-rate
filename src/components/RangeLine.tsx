import { FAIR_BAND } from '../estimate/defaults'
import { TOO_HIGH, TOO_LOW } from '../estimate/estimate'
import { percent, rangeRate, rsRate } from '../estimate/format'
import type { Estimate } from '../estimate/types'

/** The scale runs from 60% to 145% of the typical price; quotes beyond it sit at the end. */
const MIN = 0.6
const MAX = 1.45

const ZONES = [
  { from: MIN, to: TOO_LOW, tone: 'bad' },
  { from: TOO_LOW, to: 1 - FAIR_BAND, tone: 'warn' },
  { from: 1 - FAIR_BAND, to: 1 + FAIR_BAND, tone: 'good' },
  { from: 1 + FAIR_BAND, to: TOO_HIGH, tone: 'warn' },
  { from: TOO_HIGH, to: MAX, tone: 'bad' },
] as const

function at(ratio: number): number {
  return ((Math.min(Math.max(ratio, MIN), MAX) - MIN) / (MAX - MIN)) * 100
}

/** Where the quote falls, drawn like a dimension line on a house plan. */
export function RangeLine({ result }: { result: Estimate }) {
  const quoteAt = at(result.ratio)
  const align = quoteAt < 16 ? 'start' : quoteAt > 84 ? 'end' : 'middle'
  const offScale = result.ratio < MIN || result.ratio > MAX
  const fairFrom = at(1 - FAIR_BAND)
  const fairTo = at(1 + FAIR_BAND)

  return (
    <figure className="range">
      <figcaption className="sr-only">
        Your quote is {percent(result.ratio)} of the typical price. Fair is {percent(1 - FAIR_BAND)} to{' '}
        {percent(1 + FAIR_BAND)}.
      </figcaption>
      <div className="range__plot" aria-hidden="true">
        <div className={`range__quote range__quote--${align}`} style={{ left: `${quoteAt}%` }}>
          <span>{offScale ? 'Your quote, off the scale' : 'Your quote'}</span>
          <strong>{rsRate(result.quotedPerSqft)}</strong>
        </div>
        <div className="range__track">
          {ZONES.map((zone) => (
            <span
              key={zone.from}
              className={`range__zone range__zone--${zone.tone}`}
              style={{ left: `${at(zone.from)}%`, width: `${at(zone.to) - at(zone.from)}%` }}
            />
          ))}
        </div>
        <span className="range__typical" style={{ left: `${at(1)}%` }} />
        <span className="range__needle" style={{ left: `${quoteAt}%` }} />
        <span className="range__dim" style={{ left: `${fairFrom}%`, width: `${fairTo - fairFrom}%` }} />
        <span className="range__dim-label" style={{ left: `${(fairFrom + fairTo) / 2}%` }}>
          Fair {rangeRate(result.fairLowPerSqft, result.fairHighPerSqft)}
        </span>
        <span className="range__edge range__edge--low">Too low</span>
        <span className="range__edge range__edge--high">Too high</span>
      </div>
    </figure>
  )
}
