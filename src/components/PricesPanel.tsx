import { useState } from 'react'
import { RATES_AS_OF, RATES_PLACE } from '../estimate/defaults'
import {
  changedRates,
  DEFAULT_RATE_TEXT,
  DEFAULT_RATE_VALUES,
  RATE_FIELDS,
  type RateField,
  type RateText,
} from '../state'

const GROUPS: { id: RateField['group']; title: string }[] = [
  { id: 'materials', title: 'Material' },
  { id: 'work', title: 'Labour and site costs' },
  { id: 'finishing', title: 'Finishing, material and labour together' },
]

const grouped = new Intl.NumberFormat('en-IN')

interface Props {
  rates: RateText
  onChange: (next: RateText) => void
}

export function PricesPanel({ rates, onChange }: Props) {
  // Open on a wide screen, where there is room beside the check; folded away on a phone.
  const [open] = useState(() => window.matchMedia('(min-width: 1080px)').matches)
  const changed = changedRates(rates)

  return (
    <details className="prices" open={open}>
      <summary className="prices__summary">
        <span className="prices__title">Prices used</span>
        <span className="prices__note">
          {changed.length > 0
            ? `You changed ${changed.length === 1 ? 'one' : changed.length} of them`
            : `${RATES_PLACE}, ${RATES_AS_OF}`}
        </span>
      </summary>
      <div className="prices__body">
        <p className="field__hint">Change any price to match your city or your supplier. The check updates as you type.</p>
        {GROUPS.map((group) => (
          <fieldset key={group.id} className="prices__group">
            <legend className="prices__legend">{group.title}</legend>
            {RATE_FIELDS.filter((field) => field.group === group.id).map((field) => {
              const isMargin = field.key === 'margin'
              return (
                <label key={field.key} className={changed.includes(field.key) ? 'price is-changed' : 'price'}>
                  <span className="price__name">
                    {field.label}
                    <span className="price__unit">{isMargin ? 'on top of the cost' : field.unit}</span>
                  </span>
                  <span className="input input--compact">
                    {!isMargin && <span className="input__affix">Rs</span>}
                    <input
                      inputMode="decimal"
                      autoComplete="off"
                      value={rates[field.key]}
                      placeholder={grouped.format(DEFAULT_RATE_VALUES[field.key])}
                      onChange={(event) => onChange({ ...rates, [field.key]: event.target.value })}
                    />
                    {isMargin && <span className="input__affix">%</span>}
                  </span>
                </label>
              )
            })}
          </fieldset>
        ))}
        {changed.length > 0 && (
          <button type="button" className="button" onClick={() => onChange({ ...DEFAULT_RATE_TEXT })}>
            Reset to {RATES_PLACE} prices
          </button>
        )}
      </div>
    </details>
  )
}
