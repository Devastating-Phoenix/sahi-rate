import { Button } from '@astryxdesign/core/Button'
import { Collapsible } from '@astryxdesign/core/Collapsible'
import { Grid } from '@astryxdesign/core/Grid'
import { Heading } from '@astryxdesign/core/Heading'
import { InputGroup, InputGroupText } from '@astryxdesign/core/InputGroup'
import { Text } from '@astryxdesign/core/Text'
import { TextInput } from '@astryxdesign/core/TextInput'
import { VStack } from '@astryxdesign/core/VStack'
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
  const changed = changedRates(rates)

  return (
    <Collapsible
      className="prices"
      defaultIsOpen={false}
      trigger={
        <span className="prices__trigger">
          <Text as="span" weight="medium">
            Prices used
          </Text>
          <Text as="span" type="supporting">
            {changed.length > 0
              ? `You changed ${changed.length === 1 ? 'one' : changed.length} of them`
              : `${RATES_PLACE}, ${RATES_AS_OF}`}
          </Text>
        </span>
      }
    >
      <VStack gap={6} hAlign="stretch" className="prices__body">
        <Text as="p" type="supporting">
          Change any price to match your city or your supplier. The check updates as you type.
        </Text>
        {GROUPS.map((group) => (
          <VStack key={group.id} gap={3} hAlign="stretch">
            <Heading level={3} className="prices__group">
              {group.title}
            </Heading>
            <Grid columns={{ minWidth: 220 }} gap={4}>
              {RATE_FIELDS.filter((field) => field.group === group.id).map((field) => {
                const isMargin = field.key === 'margin'
                const unit = isMargin ? 'On top of the cost' : field.unit.charAt(0).toUpperCase() + field.unit.slice(1)
                const lahore = `${grouped.format(DEFAULT_RATE_VALUES[field.key])}${isMargin ? '%' : ''}`
                return (
                  <InputGroup
                    key={field.key}
                    size="md"
                    label={field.label}
                    description={changed.includes(field.key) ? `${unit}. ${RATES_PLACE} price ${lahore}` : unit}
                  >
                    {!isMargin && <InputGroupText>Rs</InputGroupText>}
                    <TextInput
                      label={isMargin ? 'in percent' : 'in rupees'}
                      isLabelHidden
                      inputMode="decimal"
                      autoComplete="off"
                      value={rates[field.key]}
                      placeholder={grouped.format(DEFAULT_RATE_VALUES[field.key])}
                      onChange={(value) => onChange({ ...rates, [field.key]: value })}
                    />
                    {isMargin && <InputGroupText>%</InputGroupText>}
                  </InputGroup>
                )
              })}
            </Grid>
          </VStack>
        ))}
        {changed.length > 0 && (
          <Button
            variant="secondary"
            label={`Reset to ${RATES_PLACE} prices`}
            onClick={() => onChange({ ...DEFAULT_RATE_TEXT })}
          />
        )}
      </VStack>
    </Collapsible>
  )
}
