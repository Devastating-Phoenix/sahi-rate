import { VERDICTS } from '../estimate/advice'
import { FAIR_BAND } from '../estimate/defaults'
import { TOO_HIGH, TOO_LOW } from '../estimate/estimate'
import { percent, rangeRate, rsRate } from '../estimate/format'
import type { Estimate, Verdict } from '../estimate/types'
import PartitionBar, { PartitionBarSegment, PartitionBarSegmentTitle, PartitionBarSegmentValue } from './ui/partition-bar'

/** The scale runs from 60% to 145% of the typical price; quotes beyond it sit at the end. */
const MIN = 0.6
const MAX = 1.45

/** One segment for each verdict, as wide as the stretch of the typical price it covers. */
const ZONES: { verdict: Verdict; label: string; from: number; to: number }[] = [
  { verdict: 'too-low', label: 'Too low', from: MIN, to: TOO_LOW },
  { verdict: 'low', label: 'Low', from: TOO_LOW, to: 1 - FAIR_BAND },
  { verdict: 'fair', label: 'Fair', from: 1 - FAIR_BAND, to: 1 + FAIR_BAND },
  { verdict: 'high', label: 'High', from: 1 + FAIR_BAND, to: TOO_HIGH },
  { verdict: 'too-high', label: 'Too high', from: TOO_HIGH, to: MAX },
]

function at(ratio: number): number {
  return ((Math.min(Math.max(ratio, MIN), MAX) - MIN) / (MAX - MIN)) * 100
}

/** Where the quote falls on a builder's measuring scale: the segment for its verdict is inked, the quote marked on it. */
export function RangeLine({ result }: { result: Estimate }) {
  const quoteAt = at(result.ratio)
  const align = quoteAt < 18 ? 'start' : quoteAt > 82 ? 'end' : 'middle'
  const offScale = result.ratio < MIN || result.ratio > MAX
  const fair = VERDICTS[result.verdict].tone === 'good'

  return (
    <figure className="scale">
      <figcaption className="sr-only">
        Your quote is {percent(result.ratio)} of the typical price. Fair is {percent(1 - FAIR_BAND)} to{' '}
        {percent(1 + FAIR_BAND)}.
      </figcaption>
      <div className="scale__marker" style={{ left: `${quoteAt}%` }} aria-hidden="true">
        <strong className={`scale__quote scale__quote--${align}`}>
          {offScale ? 'Your quote, off the scale' : 'Your quote'}
          <span className="scale__amount">{rsRate(result.quotedPerSqft)}</span>
        </strong>
        <span className="scale__pointer" />
        <span className="scale__needle" />
      </div>
      <PartitionBar aria-hidden="true">
        {ZONES.map((zone) => (
          <PartitionBarSegment
            key={zone.verdict}
            num={Math.round((zone.to - zone.from) * 100)}
            variant={zone.verdict === result.verdict ? (fair ? 'active' : 'alert') : 'default'}
          >
            <PartitionBarSegmentTitle>{zone.label}</PartitionBarSegmentTitle>
            {zone.verdict === 'fair' && (
              <PartitionBarSegmentValue>
                {rangeRate(result.fairLowPerSqft, result.fairHighPerSqft)}
              </PartitionBarSegmentValue>
            )}
          </PartitionBarSegment>
        ))}
      </PartitionBar>
    </figure>
  )
}
