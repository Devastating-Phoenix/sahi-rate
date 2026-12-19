import type { ReactNode } from 'react'
import { hasUpperRoof, headline, paymentStages, questions, VERDICTS } from '../estimate/advice'
import { FINISH_LEVELS, RATES_AS_OF, RATES_PLACE } from '../estimate/defaults'
import { count, NBSP, percent, quantity, rangeRate, rangeShort, rs, rsRate, rsShort, steel, steelRange } from '../estimate/format'
import type { Estimate, MaterialLine, Scope } from '../estimate/types'
import { RangeLine } from './RangeLine'
import { ShareActions } from './ShareActions'
import { Stamp } from './Stamp'

const SCOPE_NAMES: Record<Scope, string> = {
  grey: 'Grey structure with material',
  labour: 'Labour only',
  complete: 'Complete house',
  finishing: 'Finishing only',
}

interface Props {
  result: Estimate | null
  shareUrl: string
  onExample: () => void
}

export function Slip({ result, shareUrl, onExample }: Props) {
  return result ? <FilledSlip result={result} shareUrl={shareUrl} /> : <EmptySlip onExample={onExample} />
}

function SlipHead({ children }: { children: ReactNode }) {
  return (
    <header className="slip__head">
      <h2 className="slip__title">Quote check</h2>
      <p className="slip__meta">{children}</p>
    </header>
  )
}

function EmptySlip({ onExample }: { onExample: () => void }) {
  return (
    <article className="slip slip--empty">
      <SlipHead>
        {RATES_PLACE} prices, {RATES_AS_OF}
      </SlipHead>
      <div className="verdict">
        <div className="stamp-slot" aria-hidden="true">
          Verdict
        </div>
        <div className="verdict__text">
          <p className="verdict__line">Your check appears here as you fill in the quote.</p>
          <p className="verdict__advice">
            You need two things: the covered area of the house and the price the contractor quoted.
          </p>
          <button type="button" className="button button--pen verdict__example" onClick={onExample}>
            Try an example
          </button>
          <p className="verdict__example-note">A 10 marla, two-storey house quoted at Rs{NBSP}3,650 per sq ft.</p>
        </div>
      </div>
      <dl className="blank-form" aria-hidden="true">
        {['Your quote', 'Typical price', 'Fair range', 'Material for the house', 'Payment stages'].map((label) => (
          <div key={label} className="blank-form__row">
            <dt>{label}</dt>
            <dd />
          </div>
        ))}
      </dl>
    </article>
  )
}

function differenceText(result: Estimate): ReactNode {
  if (Math.abs(result.ratio - 1) < 0.015) return 'That’s about the typical price for a house this size.'
  const more = result.differenceTotal > 0
  return (
    <>
      That’s about <strong>{rsShort(Math.abs(result.differenceTotal))}</strong> {more ? 'more' : 'less'} than the
      typical price for a house this size.
    </>
  )
}

function amount(line: MaterialLine): string {
  return line.key === 'steel' ? steel(line.quantity.typical) : `${quantity(line.quantity.typical)}${NBSP}${line.unit}`
}

function amountRange(line: MaterialLine): string {
  const { low, high } = line.quantity
  return line.key === 'steel' ? steelRange(low, high) : `${quantity(low)}–${quantity(high)}`
}

function FilledSlip({ result, shareUrl }: { result: Estimate; shareUrl: string }) {
  const { input } = result
  const verdict = VERDICTS[result.verdict]
  const stages = paymentStages(input.scope)
  const asks = questions(input.scope, result.verdict, input.excluded)
  const materialTotal = result.materials?.reduce((sum, line) => sum + line.cost, 0) ?? 0
  const finishNote =
    input.scope === 'complete' || input.scope === 'finishing'
      ? `, ${FINISH_LEVELS[input.finish].label.toLowerCase()} finish`
      : ''

  return (
    <article className="slip">
      <SlipHead>
        {SCOPE_NAMES[input.scope]}
        {finishNote}, {count(input.coveredSqft)}
        {NBSP}sq{NBSP}ft{input.area === 'premium' ? ', DHA or similar' : ''}
      </SlipHead>

      <div className="verdict">
        <Stamp key={result.verdict} verdict={result.verdict} />
        <div className="verdict__text">
          <p className="verdict__line">{headline(result)}</p>
          <p className="verdict__advice">{verdict.advice}</p>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {verdict.stamp}. {headline(result)}
      </p>

      <table className="figures">
        <thead>
          <tr>
            <td />
            <th scope="col">Per sq ft</th>
            <th scope="col">Whole house</th>
          </tr>
        </thead>
        <tbody>
          <tr className="figures__quote">
            <th scope="row">Your quote</th>
            <td>{rsRate(result.quotedPerSqft)}</td>
            <td>{rsShort(result.quotedTotal)}</td>
          </tr>
          <tr>
            <th scope="row">Typical price</th>
            <td>{rsRate(result.typicalPerSqft)}</td>
            <td>{rsShort(result.typicalTotal)}</td>
          </tr>
          <tr>
            <th scope="row">Fair range</th>
            <td>{rangeRate(result.fairLowPerSqft, result.fairHighPerSqft)}</td>
            <td>{rangeShort(result.fairLowTotal, result.fairHighTotal)}</td>
          </tr>
        </tbody>
      </table>

      <RangeLine result={result} />

      <p className="difference">{differenceText(result)}</p>

      {result.excludedLines.length > 0 && (
        <section className="slip__section" aria-labelledby="left-out">
          <h3 className="slip__heading" id="left-out">
            Not in this quote
          </h3>
          <p className="slip__note">Budget for these on top. The check above leaves them out of the comparison.</p>
          <div className="ledger-sheet">
            <table className="ledger">
              <tbody>
                {result.excludedLines.map((line) => (
                  <tr key={line.key}>
                    <th scope="row">{line.label}</th>
                    <td className="num">{rsShort(line.total)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row">All in, you would pay about</th>
                  <td className="num">{rsShort(result.quotedTotal + result.excludedTotal)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>
      )}

      <section className="slip__section" aria-labelledby="ask">
        <h3 className="slip__heading" id="ask">
          Ask before you sign
        </h3>
        <ul className="questions">
          {asks.map((question) => (
            <li key={question.ask}>
              <span className="questions__ask">{question.ask}</span>
              <span className="questions__why">{question.why}</span>
            </li>
          ))}
        </ul>
      </section>

      {result.materials && (
        <section className="slip__section" aria-labelledby="material">
          <h3 className="slip__heading" id="material">
            Material for this house
          </h3>
          <p className="slip__note">
            {input.scope === 'labour'
              ? 'You are buying all of it, so count every delivery against this list.'
              : 'Check deliveries on site against it: count the cement bags and buy steel by weight.'}
          </p>
          <div className="ledger-sheet">
            <table className="ledger">
              <thead>
                <tr>
                  <th scope="col">Material</th>
                  <th scope="col" className="num">
                    Typical amount
                  </th>
                  <th scope="col" className="num">
                    At today’s price
                  </th>
                </tr>
              </thead>
              <tbody>
                {result.materials.map((line) => (
                  <tr key={line.key}>
                    <th scope="row">
                      {line.label}
                      {input.scope !== 'labour' && !line.inQuote && <span className="tag">you buy</span>}
                    </th>
                    <td className="num">
                      {amount(line)}
                      <span className="ledger__sub">{amountRange(line)}</span>
                    </td>
                    <td className="num">{rsShort(line.cost)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row" colSpan={2}>
                    Material in total
                  </th>
                  <td className="num">{rsShort(materialTotal)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>
      )}

      <section className="slip__section" aria-labelledby="stages">
        <h3 className="slip__heading" id="stages">
          Pay in stages
        </h3>
        <p className="slip__note">Pay for work that is done, never far ahead of it. Amounts are shares of this quote.</p>
        <div className="ledger-sheet">
          <table className="ledger ledger--stages">
            <tbody>
              {stages.map((stage, index) => (
                <tr key={stage.label}>
                  <td className="ledger__step">{index + 1}</td>
                  <th scope="row">{stage.label}</th>
                  <td className="num ledger__share">{percent(stage.share)}</td>
                  <td className="num">{rsShort(stage.share * result.quotedTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {hasUpperRoof(stages) && <p className="slip__note">One storey? Pay both roof stages when the roof is cast.</p>}
      </section>

      <details className="breakdown">
        <summary>How the typical price is worked out</summary>
        <div className="ledger-sheet">
          <table className="ledger">
            <tbody>
              {result.buildUp.map((line) => (
                <tr key={line.label}>
                  <th scope="row">
                    {line.label}
                    {line.detail && <span className="ledger__sub">{line.detail}</span>}
                  </th>
                  <td className="num">{rs(line.perSqft)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">Typical price per sq ft</th>
                <td className="num">{rs(result.typicalPerSqft)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
        <p className="slip__note">
          Amounts are per sq ft of covered area, for a one or two storey house with 9 inch outer walls. Fair is within
          10% of the typical price.
        </p>
      </details>

      <ShareActions result={result} shareUrl={shareUrl} />
    </article>
  )
}
