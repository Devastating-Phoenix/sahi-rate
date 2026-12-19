import { useState, type ReactNode } from 'react'
import { estimateCoveredSqft } from '../estimate/area'
import { FINISH_ITEMS, FINISH_LEVELS, GREY_ITEMS, PREMIUM_AREA_UPLIFT } from '../estimate/defaults'
import { itemsFor, looksMistyped } from '../estimate/estimate'
import { count, parseAmount, percent, rsRate, rsShort } from '../estimate/format'
import type { Area, FinishItem, FinishLevel, GreyItem, ItemKey, Scope } from '../estimate/types'
import type { FormState } from '../state'
import { Choice } from './Choice'

const SCOPES: { value: Scope; title: string; detail: string }[] = [
  {
    value: 'grey',
    title: 'Grey structure',
    detail: 'Foundations, frame, walls and plaster, with the contractor buying the material.',
  },
  { value: 'labour', title: 'Labour only', detail: 'You buy the material and the contractor brings the workers.' },
  { value: 'complete', title: 'Complete house', detail: 'Grey structure and finishing, ready to move in.' },
  { value: 'finishing', title: 'Finishing only', detail: 'Tiles, paint, woodwork and fittings on a built frame.' },
]

const FINISHES: FinishLevel[] = ['basic', 'standard', 'premium']

const AREAS: { value: Area; title: string }[] = [
  { value: 'regular', title: 'Most areas' },
  { value: 'premium', title: 'DHA, Bahria or similar' },
]

const grouped = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })

function itemText(key: ItemKey): { label: string; hint: string } {
  return key in GREY_ITEMS ? GREY_ITEMS[key as GreyItem] : FINISH_ITEMS[key as FinishItem]
}

interface Props {
  form: FormState
  onChange: (next: FormState) => void
}

export function QuoteForm({ form, onChange }: Props) {
  const update = (patch: Partial<FormState>) => onChange({ ...form, ...patch })
  const sqft = parseAmount(form.sqft)
  const quote = parseAmount(form.quote)
  const showFinish = form.scope === 'complete' || form.scope === 'finishing'

  const toggle = (key: ItemKey) =>
    update({
      excluded: form.excluded.includes(key) ? form.excluded.filter((item) => item !== key) : [...form.excluded, key],
    })

  return (
    <form className="quote-form" onSubmit={(event) => event.preventDefault()} noValidate>
      <fieldset className="field">
        <legend className="field__label">What does the quote cover?</legend>
        <div className="options">
          {SCOPES.map((option) => (
            <Choice
              key={option.value}
              name="scope"
              className="option"
              checked={form.scope === option.value}
              onSelect={() => update({ scope: option.value })}
            >
              <span className="option__title">{option.title}</span>
              <span className="option__detail">{option.detail}</span>
            </Choice>
          ))}
        </div>
      </fieldset>

      {showFinish && (
        <fieldset className="field">
          <legend className="field__label">Finishing level</legend>
          <div className="segmented">
            {FINISHES.map((level) => (
              <Choice
                key={level}
                name="finish"
                className="segment"
                checked={form.finish === level}
                onSelect={() => update({ finish: level })}
              >
                {FINISH_LEVELS[level].label}
              </Choice>
            ))}
          </div>
          <p className="field__note">{FINISH_LEVELS[form.finish].hint}.</p>
        </fieldset>
      )}

      <div className="field">
        <label className="field__label" htmlFor="sqft">
          Covered area of the house
        </label>
        <p className="field__hint" id="sqft-hint">
          All floors added together. It’s on the drawings, or ask the contractor what area the quote is for.
        </p>
        <div className="input input--big">
          <input
            id="sqft"
            name="sqft"
            inputMode="decimal"
            autoComplete="off"
            placeholder="2,250"
            aria-describedby="sqft-hint sqft-echo"
            value={form.sqft}
            onChange={(event) => update({ sqft: event.target.value })}
          />
          <span className="input__affix">sq ft</span>
        </div>
        <p className="field__echo is-warning" id="sqft-echo" aria-live="polite">
          {form.sqft.trim() !== '' && sqft === null ? 'Type the area in sq ft, like 2,250.' : ''}
        </p>
        <AreaHelper onUse={(value) => update({ sqft: grouped.format(value) })} />
      </div>

      <fieldset className="field">
        <legend className="field__label">Where are you building?</legend>
        <div className="segmented">
          {AREAS.map((area) => (
            <Choice
              key={area.value}
              name="area"
              className="segment"
              checked={form.area === area.value}
              onSelect={() => update({ area: area.value })}
            >
              {area.title}
            </Choice>
          ))}
        </div>
        <p className="field__note">Building in the big societies costs about {percent(PREMIUM_AREA_UPLIFT)} more.</p>
      </fieldset>

      <fieldset className="field">
        <legend className="field__label">The contractor’s quote</legend>
        <div className="segmented">
          <Choice
            name="mode"
            className="segment"
            checked={form.quoteMode === 'perSqft'}
            onSelect={() => update({ quoteMode: 'perSqft' })}
          >
            Per sq ft
          </Choice>
          <Choice
            name="mode"
            className="segment"
            checked={form.quoteMode === 'total'}
            onSelect={() => update({ quoteMode: 'total' })}
          >
            For the whole house
          </Choice>
        </div>
        <div className="input input--big input--quote">
          <span className="input__affix">Rs</span>
          <input
            id="quote"
            name="quote"
            inputMode="decimal"
            autoComplete="off"
            aria-label={
              form.quoteMode === 'perSqft' ? 'Quoted price per sq ft, in rupees' : 'Quoted price for the whole house'
            }
            aria-describedby="quote-echo"
            placeholder={form.quoteMode === 'perSqft' ? '3,400' : '1.2 crore'}
            value={form.quote}
            onChange={(event) => update({ quote: event.target.value })}
          />
          {form.quoteMode === 'perSqft' && <span className="input__affix">per sq ft</span>}
        </div>
        <QuoteEcho form={form} sqft={sqft} quote={quote} onSwitch={(quoteMode) => update({ quoteMode })} />
      </fieldset>

      <fieldset className="field">
        <legend className="field__label">Is anything left out of the quote?</legend>
        <p className="field__hint">
          Tick what the contractor won’t do or supply. Sahi Rate leaves it out of the comparison and shows what it
          will cost you.
        </p>
        <div className="checks">
          {itemsFor(form.scope).map((key) => {
            const item = itemText(key)
            const checked = form.excluded.includes(key)
            return (
              <label key={key} className={checked ? 'check is-checked' : 'check'}>
                <input type="checkbox" checked={checked} onChange={() => toggle(key)} />
                <span className="check__label">{item.label}</span>
                <span className="check__hint">{item.hint}</span>
              </label>
            )
          })}
        </div>
      </fieldset>
    </form>
  )
}

interface EchoProps {
  form: FormState
  sqft: number | null
  quote: number | null
  onSwitch: (mode: FormState['quoteMode']) => void
}

/** Reads the quote back in words, so a missing zero shows up before the verdict does. */
function QuoteEcho({ form, sqft, quote, onSwitch }: EchoProps) {
  let text: ReactNode = form.quoteMode === 'total' ? 'You can type it in lakh or crore, like 74 lakh.' : ''
  let warning = false
  let fix: FormState['quoteMode'] | null = null

  if (form.quote.trim() !== '') {
    if (quote === null) {
      text = 'Type a number, like 3,400 or 74 lakh.'
      warning = true
    } else if (looksMistyped({ quoteMode: form.quoteMode, quoteAmount: quote })) {
      warning = true
      fix = form.quoteMode === 'perSqft' ? 'total' : 'perSqft'
      text =
        form.quoteMode === 'perSqft'
          ? `${rsShort(quote)} looks like a price for the whole house.`
          : `${rsShort(quote)} looks like a price per sq ft.`
    } else if (sqft) {
      text =
        form.quoteMode === 'perSqft'
          ? `That’s ${rsShort(quote * sqft)} for ${count(sqft)} sq ft.`
          : `That’s ${rsRate(quote / sqft)} per sq ft.`
    } else {
      text = form.quoteMode === 'total' ? `${rsShort(quote)} for the whole house.` : ''
    }
  }

  return (
    <p className={warning ? 'field__echo is-warning' : 'field__echo'} id="quote-echo" aria-live="polite">
      {text}
      {fix && (
        <>
          {' '}
          <button type="button" className="link-button" onClick={() => onSwitch(fix)}>
            {fix === 'total' ? 'Switch to the whole house' : 'Switch to per sq ft'}
          </button>
        </>
      )}
    </p>
  )
}

function AreaHelper({ onUse }: { onUse: (sqft: number) => void }) {
  const [open, setOpen] = useState(false)
  const [marla, setMarla] = useState('10')
  const [storeys, setStoreys] = useState(2)
  const sqft = estimateCoveredSqft(parseAmount(marla) ?? 0, storeys)

  return (
    <div className="helper">
      <button
        type="button"
        className="link-button"
        aria-expanded={open}
        aria-controls="area-helper"
        onClick={() => setOpen(!open)}
      >
        {open ? 'Hide the plot-size estimate' : 'Don’t know it? Estimate it from the plot size'}
      </button>
      {open && (
        <div className="helper__panel" id="area-helper">
          <div className="helper__row">
            <label className="mini-field">
              <span className="mini-field__label">Plot size</span>
              <span className="input input--compact">
                <input inputMode="decimal" autoComplete="off" value={marla} onChange={(e) => setMarla(e.target.value)} />
                <span className="input__affix">marla</span>
              </span>
            </label>
            <fieldset className="mini-field">
              <legend className="mini-field__label">Storeys</legend>
              <div className="segmented">
                {[1, 2, 3].map((count) => (
                  <Choice
                    key={count}
                    name="storeys"
                    className="segment"
                    checked={storeys === count}
                    onSelect={() => setStoreys(count)}
                  >
                    {count}
                  </Choice>
                ))}
              </div>
            </fieldset>
          </div>
          <p className="helper__result">
            {sqft > 0 ? (
              <>
                About <strong>{count(sqft)} sq ft</strong> covered.
              </>
            ) : (
              'Enter the plot size in marla.'
            )}
          </p>
          <div>
            <button
              type="button"
              className="button"
              disabled={sqft <= 0}
              onClick={() => {
                onUse(sqft)
                setOpen(false)
              }}
            >
              Use {sqft > 0 ? `${count(sqft)} sq ft` : 'this'}
            </button>
          </div>
          <p className="field__hint">
            Counts a marla as 225 sq ft, as most Lahore societies do (a kanal is 20 marla), and adds a stair room on
            the roof. Your drawings give the exact figure.
          </p>
        </div>
      )}
    </div>
  )
}
