import type { ReactNode } from 'react'
import { Card } from '@astryxdesign/core/Card'
import { Heading } from '@astryxdesign/core/Heading'
import { HStack } from '@astryxdesign/core/HStack'
import { Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow } from '@astryxdesign/core/Table'
import { Text } from '@astryxdesign/core/Text'
import { VStack } from '@astryxdesign/core/VStack'
import { ArrowRight } from 'lucide-react'
import { headline, VERDICTS } from '../estimate/advice'
import { FINISH_LEVELS } from '../estimate/defaults'
import { count, NBSP, rangeRate, rangeShort, rsRate, rsShort } from '../estimate/format'
import type { Estimate, Scope } from '../estimate/types'
import { RangeLine } from './RangeLine'
import { ShareActions } from './ShareActions'
import { SwapButton } from './ui/hover-swap-button'
import { NumberTicker } from './ui/number-ticker'
import { RubberStamp } from './ui/xevrion-rubber-stamp'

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

/** The check: one plate beside the form, empty until the area and the quote are in. */
export function Slip({ result, shareUrl, onExample }: Props) {
  return (
    <Card className="plate">
      {result ? <FilledSlip result={result} shareUrl={shareUrl} /> : <EmptySlip onExample={onExample} />}
    </Card>
  )
}

function EmptySlip({ onExample }: { onExample: () => void }) {
  return (
    <VStack gap={4} hAlign="start">
      <Heading level={2} className="plate__title">
        Quote check
      </Heading>
      <Text as="p" type="large">
        Your check appears here as you fill in the quote.
      </Text>
      <Text as="p">You need two things: the covered area of the house and the price the contractor quoted.</Text>
      <Text as="p" type="supporting">
        It sets your quote against the typical price and the fair range, then lists the material for the house and the
        payment stages.
      </Text>
      <VStack gap={2} hAlign="start" className="plate__example">
        <SwapButton
          label="Try an example"
          icon={<ArrowRight className="share__icon" strokeWidth={1.5} aria-hidden="true" />}
          onClick={onExample}
        />
        <Text as="p" type="supporting">
          A 10 marla, two-storey house quoted at Rs{NBSP}3,650 per sq ft.
        </Text>
      </VStack>
    </VStack>
  )
}

function differenceText(result: Estimate): ReactNode {
  if (Math.abs(result.ratio - 1) < 0.015) return 'That’s about the typical price for a house this size.'
  const more = result.differenceTotal > 0
  return (
    <>
      That’s about{' '}
      <strong>
        <NumberTicker value={rsShort(Math.abs(result.differenceTotal))} />
      </strong>{' '}
      {more ? 'more' : 'less'} than the
      typical price for a house this size.
    </>
  )
}

function FilledSlip({ result, shareUrl }: { result: Estimate; shareUrl: string }) {
  const { input } = result
  const verdict = VERDICTS[result.verdict]
  const finishNote =
    input.scope === 'complete' || input.scope === 'finishing'
      ? `, ${FINISH_LEVELS[input.finish].label.toLowerCase()} finish`
      : ''

  return (
    <VStack gap={6} hAlign="stretch">
      <VStack gap={1}>
        <Heading level={2} className="plate__title">
          Quote check
        </Heading>
        <Text as="p" type="supporting">
          {SCOPE_NAMES[input.scope]}
          {finishNote}, {count(input.coveredSqft)}
          {NBSP}sq{NBSP}ft{input.area === 'premium' ? ', DHA or similar' : ''}
        </Text>
      </VStack>

      <HStack gap={6} wrap="wrap" vAlign="center" className="verdict">
        <RubberStamp face={{ word: verdict.stamp, urdu: verdict.urdu, tone: verdict.tone }} />
        <VStack gap={1} className="verdict__text">
          <Text as="p" type="large" className="verdict__line">
            {headline(result)}
          </Text>
          <Text as="p">{verdict.advice}</Text>
        </VStack>
      </HStack>
      <p className="sr-only" aria-live="polite">
        {verdict.stamp}. {headline(result)}
      </p>

      <Table density="compact" dividers="rows">
        <TableHeader>
          <TableRow isHeaderRow>
            <TableHeaderCell scope="col">
              <span className="sr-only">Price</span>
            </TableHeaderCell>
            <TableHeaderCell scope="col" className="num">
              Per sq ft
            </TableHeaderCell>
            <TableHeaderCell scope="col" className="num">
              Whole house
            </TableHeaderCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableHeaderCell scope="row" className="figures__quote">
              Your quote
            </TableHeaderCell>
            <TableCell className="num figures__quote">{rsRate(result.quotedPerSqft)}</TableCell>
            <TableCell className="num figures__quote">
              <NumberTicker value={rsShort(result.quotedTotal)} />
            </TableCell>
          </TableRow>
          <TableRow>
            <TableHeaderCell scope="row">Typical price</TableHeaderCell>
            <TableCell className="num">{rsRate(result.typicalPerSqft)}</TableCell>
            <TableCell className="num">
              <NumberTicker value={rsShort(result.typicalTotal)} />
            </TableCell>
          </TableRow>
          <TableRow>
            <TableHeaderCell scope="row">Fair range</TableHeaderCell>
            <TableCell className="num">{rangeRate(result.fairLowPerSqft, result.fairHighPerSqft)}</TableCell>
            <TableCell className="num">
              <NumberTicker value={rangeShort(result.fairLowTotal, result.fairHighTotal)} />
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>

      <RangeLine result={result} />

      <Text as="p">{differenceText(result)}</Text>

      <ShareActions result={result} shareUrl={shareUrl} />
    </VStack>
  )
}
