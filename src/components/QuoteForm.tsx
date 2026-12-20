import { useState, type ReactNode } from 'react'
import { Button } from '@astryxdesign/core/Button'
import { CheckboxList, CheckboxListItem } from '@astryxdesign/core/CheckboxList'
import { Collapsible } from '@astryxdesign/core/Collapsible'
import { HStack } from '@astryxdesign/core/HStack'
import { InputGroup, InputGroupText } from '@astryxdesign/core/InputGroup'
import { Link } from '@astryxdesign/core/Link'
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl'
import { SelectableCard } from '@astryxdesign/core/SelectableCard'
import { SelectableCardGroup } from '@astryxdesign/core/SelectableCardGroup'
import { Text } from '@astryxdesign/core/Text'
import { TextInput } from '@astryxdesign/core/TextInput'
import { VStack } from '@astryxdesign/core/VStack'
import { estimateCoveredSqft } from '../estimate/area'
import { FINISH_ITEMS, FINISH_LEVELS, GREY_ITEMS, PREMIUM_AREA_UPLIFT } from '../estimate/defaults'
import { itemsFor, looksMistyped } from '../estimate/estimate'
import { count, parseAmount, percent, rsRate, rsShort } from '../estimate/format'
import type { Area, FinishItem, FinishLevel, GreyItem, ItemKey, Scope } from '../estimate/types'
import type { FormState } from '../state'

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

const FINISHES: { value: FinishLevel; label: string }[] = (['basic', 'standard', 'premium'] as const).map((level) => ({
  value: level,
  label: FINISH_LEVELS[level].label,
}))

const AREAS: { value: Area; label: string }[] = [
  { value: 'regular', label: 'Most areas' },
  { value: 'premium', label: 'DHA, Bahria or similar' },
]

const MODES: { value: FormState['quoteMode']; label: string }[] = [
  { value: 'perSqft', label: 'Per sq ft' },
  { value: 'total', label: 'For the whole house' },
]

const STOREYS = [1, 2, 3].map((value) => ({ value: String(value), label: String(value) }))

const grouped = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })

function itemText(key: ItemKey): { label: string; hint: string } {
  return key in GREY_ITEMS ? GREY_ITEMS[key as GreyItem] : FINISH_ITEMS[key as FinishItem]
}

interface ChoicesProps<T extends string> {
  id: string
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
  note?: ReactNode
}

/** A visible label over a segmented choice; the label names the choice for screen readers too. */
function Choices<T extends string>({ id, label, value, options, onChange, note }: ChoicesProps<T>) {
  return (
    <VStack gap={2} hAlign="start">
      <Text as="p" type="label" id={`${id}-label`}>
        {label}
      </Text>
      <SegmentedControl
        size="lg"
        label={label}
        aria-labelledby={`${id}-label`}
        value={value}
        onChange={(next) => onChange(next as T)}
      >
        {options.map((option) => (
          <SegmentedControlItem key={option.value} value={option.value} label={option.label} />
        ))}
      </SegmentedControl>
      {note && <Text type="supporting">{note}</Text>}
    </VStack>
  )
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
  const sqftWarning = form.sqft.trim() !== '' && sqft === null

  return (
    <form className="quote-form" onSubmit={(event) => event.preventDefault()} noValidate>
      <VStack gap={8}>
        <SelectableCardGroup
          label="What does the quote cover?"
          htmlName="scope"
          value={form.scope}
          onChange={(value: string) => update({ scope: value as Scope })}
          controlClassName="scope-cards"
        >
          {SCOPES.map((option) => (
            <SelectableCard key={option.value} value={option.value} label={option.title}>
              <VStack gap={1}>
                <Text weight="medium">{option.title}</Text>
                <Text type="supporting">{option.detail}</Text>
              </VStack>
            </SelectableCard>
          ))}
        </SelectableCardGroup>

        {showFinish && (
          <Choices
            id="finish"
            label="Finishing level"
            value={form.finish}
            options={FINISHES}
            onChange={(finish) => update({ finish })}
            note={`${FINISH_LEVELS[form.finish].hint}.`}
          />
        )}

        <VStack gap={2} hAlign="stretch">
          <InputGroup
            size="lg"
            label="Covered area of the house"
            description="All floors added together. It’s on the drawings, or ask the contractor what area the quote is for."
            status={sqftWarning ? { type: 'warning', message: 'Type the area in sq ft, like 2,250.' } : undefined}
          >
            <TextInput
              label="in sq ft"
              isLabelHidden
              htmlName="sqft"
              inputMode="decimal"
              autoComplete="off"
              placeholder="2,250"
              value={form.sqft}
              onChange={(value) => update({ sqft: value })}
            />
            <InputGroupText>sq ft</InputGroupText>
          </InputGroup>
          <AreaHelper onUse={(value) => update({ sqft: grouped.format(value) })} />
        </VStack>

        <VStack gap={2} hAlign="stretch">
          <Choices
            id="mode"
            label="The contractor’s quote"
            value={form.quoteMode}
            options={MODES}
            onChange={(quoteMode) => update({ quoteMode })}
          />
          <InputGroup
            size="lg"
            label={
              form.quoteMode === 'perSqft' ? 'Quoted price per sq ft' : 'Quoted price for the whole house'
            }
            isLabelHidden
            status={quoteWarning(form, quote) ? { type: 'warning' } : undefined}
          >
            <InputGroupText>Rs</InputGroupText>
            <TextInput
              label="in rupees"
              isLabelHidden
              htmlName="quote"
              inputMode="decimal"
              autoComplete="off"
              placeholder={form.quoteMode === 'perSqft' ? '3,400' : '1.2 crore'}
              value={form.quote}
              onChange={(value) => update({ quote: value })}
            />
            {form.quoteMode === 'perSqft' && <InputGroupText>per sq ft</InputGroupText>}
          </InputGroup>
          <QuoteEcho form={form} sqft={sqft} quote={quote} onSwitch={(quoteMode) => update({ quoteMode })} />
        </VStack>

        <Choices
          id="area"
          label="Where are you building?"
          value={form.area}
          options={AREAS}
          onChange={(area) => update({ area })}
          note={`Building in the big societies costs about ${percent(PREMIUM_AREA_UPLIFT)} more.`}
        />

        <CheckboxList
          label="Is anything left out of the quote?"
          description="Tick what the contractor won’t do or supply. Sahi Rate leaves it out of the comparison and shows what it will cost you."
          value={form.excluded}
          onChange={(values) => update({ excluded: values as ItemKey[] })}
          hasDividers
        >
          {itemsFor(form.scope).map((key) => {
            const item = itemText(key)
            return (
              <CheckboxListItem
                key={key}
                value={key}
                label={item.label}
                description={<Text type="supporting">{item.hint}</Text>}
              />
            )
          })}
        </CheckboxList>
      </VStack>
    </form>
  )
}

function quoteWarning(form: FormState, quote: number | null): boolean {
  if (form.quote.trim() === '') return false
  return quote === null || looksMistyped({ quoteMode: form.quoteMode, quoteAmount: quote })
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
    <Text as="p" type="supporting" className={warning ? 'echo echo--warning' : 'echo'} aria-live="polite">
      {text}
      {fix && (
        <>
          {' '}
          <Link onClick={() => onSwitch(fix)}>
            {fix === 'total' ? 'Switch to the whole house' : 'Switch to per sq ft'}
          </Link>
        </>
      )}
    </Text>
  )
}

function AreaHelper({ onUse }: { onUse: (sqft: number) => void }) {
  const [open, setOpen] = useState(false)
  const [marla, setMarla] = useState('10')
  const [storeys, setStoreys] = useState('2')
  const sqft = estimateCoveredSqft(parseAmount(marla) ?? 0, Number(storeys))

  return (
    <Collapsible trigger="Estimate it from the plot size" isOpen={open} onOpenChange={setOpen} className="helper">
      <VStack gap={4} hAlign="start" className="helper__panel">
        <HStack gap={6} wrap="wrap" vAlign="end">
          <InputGroup label="Plot size" size="lg">
            <TextInput
              label="in marla"
              isLabelHidden
              inputMode="decimal"
              autoComplete="off"
              value={marla}
              onChange={(value) => setMarla(value)}
            />
            <InputGroupText>marla</InputGroupText>
          </InputGroup>
          <Choices id="storeys" label="Storeys" value={storeys} options={STOREYS} onChange={setStoreys} />
        </HStack>
        <Text as="p">
          {sqft > 0 ? (
            <>
              About <strong>{count(sqft)} sq ft</strong> covered.
            </>
          ) : (
            'Enter the plot size in marla.'
          )}
        </Text>
        <Button
          variant="secondary"
          label={sqft > 0 ? `Use ${count(sqft)} sq ft` : 'Use this'}
          isDisabled={sqft <= 0}
          onClick={() => {
            onUse(sqft)
            setOpen(false)
          }}
        />
        <Text as="p" type="supporting">
          Counts a marla as 225 sq ft, as most Lahore societies do (a kanal is 20 marla), and adds a stair room on the
          roof. Your drawings give the exact figure.
        </Text>
      </VStack>
    </Collapsible>
  )
}
