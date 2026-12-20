import type { ReactNode } from 'react'
import { Collapsible } from '@astryxdesign/core/Collapsible'
import { Heading } from '@astryxdesign/core/Heading'
import { List, ListItem } from '@astryxdesign/core/List'
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHeader,
  TableHeaderCell,
  TableRow,
} from '@astryxdesign/core/Table'
import { Text } from '@astryxdesign/core/Text'
import { VStack } from '@astryxdesign/core/VStack'
import {
  BrickWall,
  Building,
  CircleDot,
  DoorOpen,
  Grid2x2,
  House,
  KeyRound,
  Layers,
  PaintRoller,
  PenLine,
  Shovel,
  type LucideIcon,
} from 'lucide-react'
import { hasUpperRoof, paymentStages, questions } from '../estimate/advice'
import { NBSP, percent, quantity, rs, rsShort, steel, steelRange } from '../estimate/format'
import type { Estimate, MaterialLine } from '../estimate/types'
import { MilestoneTimeline } from './ui/milestone-timeline'

/** A picture for each payment stage, so the plan reads as the house going up. */
const STAGE_ICONS: Record<string, LucideIcon> = {
  'At signing': PenLine,
  'Foundation and plinth done': Shovel,
  'Ground floor roof cast': House,
  'First floor roof cast': Building,
  'Brickwork done': BrickWall,
  'Plaster done': Layers,
  'Floors and tiles done': Grid2x2,
  'Doors, kitchen and wardrobes fitted': DoorOpen,
  'Paint and fittings done': PaintRoller,
  'Handover, once faults are fixed': KeyRound,
}

function amount(line: MaterialLine): string {
  return line.key === 'steel' ? steel(line.quantity.typical) : `${quantity(line.quantity.typical)}${NBSP}${line.unit}`
}

function amountRange(line: MaterialLine): string {
  const { low, high } = line.quantity
  return line.key === 'steel' ? steelRange(low, high) : `${quantity(low)}–${quantity(high)}`
}

function Ledger({ id, title, note, children }: { id: string; title: string; note?: ReactNode; children: ReactNode }) {
  return (
    <section className="ledger" aria-labelledby={id}>
      <VStack gap={3} hAlign="stretch">
        <Heading level={2} id={id} className="ledger__title">
          {title}
        </Heading>
        {note && <Text as="p">{note}</Text>}
        {children}
      </VStack>
    </section>
  )
}

/** What to do with the verdict: the extra costs, the questions, the material and when to pay. */
export function Report({ result }: { result: Estimate }) {
  const { input } = result
  const stages = paymentStages(input.scope)
  const asks = questions(input.scope, result.verdict, input.excluded)
  const materialTotal = result.materials?.reduce((sum, line) => sum + line.cost, 0) ?? 0

  return (
    <section className="report" aria-label="Before you sign">
      <VStack gap={10} hAlign="stretch" className="report__column">
        {result.excludedLines.length > 0 && (
          <Ledger
            id="left-out"
            title="Not in this quote"
            note="Budget for these on top. The check above leaves them out of the comparison."
          >
            <Table density="compact" dividers="rows">
              <TableBody>
                {result.excludedLines.map((line) => (
                  <TableRow key={line.key}>
                    <TableHeaderCell scope="row">{line.label}</TableHeaderCell>
                    <TableCell className="num">{rsShort(line.total)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableHeaderCell scope="row">All in, you would pay about</TableHeaderCell>
                  <TableCell className="num">{rsShort(result.quotedTotal + result.excludedTotal)}</TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </Ledger>
        )}

        <Ledger id="ask" title="Ask before you sign">
          <List hasDividers edge="flush">
            {asks.map((question) => (
              <ListItem
                key={question.ask}
                align="first-line"
                label={<Text weight="medium">{question.ask}</Text>}
                description={<Text type="supporting">{question.why}</Text>}
              />
            ))}
          </List>
        </Ledger>

        {result.materials && (
          <Ledger
            id="material"
            title="Material for this house"
            note={
              input.scope === 'labour'
                ? 'You are buying all of it, so count every delivery against this list.'
                : 'Check deliveries on site against it: count the cement bags and buy steel by weight.'
            }
          >
            <Table density="compact" dividers="rows">
              <TableHeader>
                <TableRow isHeaderRow>
                  <TableHeaderCell scope="col">Material</TableHeaderCell>
                  <TableHeaderCell scope="col" className="num">
                    Typical amount
                  </TableHeaderCell>
                  <TableHeaderCell scope="col" className="num">
                    At today’s price
                  </TableHeaderCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.materials.map((line) => (
                  <TableRow key={line.key}>
                    <TableHeaderCell scope="row">
                      {line.label}
                      {input.scope !== 'labour' && !line.inQuote && <small className="ledger__tag">you buy</small>}
                    </TableHeaderCell>
                    <TableCell className="num">
                      {amount(line)}
                      <small className="ledger__sub">{amountRange(line)}</small>
                    </TableCell>
                    <TableCell className="num">{rsShort(line.cost)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell scope="row" colSpan={2} className="ledger__total">
                    Material in total
                  </TableCell>
                  <TableCell className="num">{rsShort(materialTotal)}</TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </Ledger>
        )}
      </VStack>

      <VStack gap={10} hAlign="stretch" className="report__column">
        <Ledger
          id="stages"
          title="Pay in stages"
          note="Pay for work that is done, never far ahead of it. Amounts are shares of this quote."
        >
          <MilestoneTimeline
            className="ledger__stages"
            items={stages.map((stage, index) => {
              const paid = stages.slice(0, index + 1).reduce((sum, each) => sum + each.share, 0)
              return {
                id: stage.label,
                icon: STAGE_ICONS[stage.label] ?? CircleDot,
                meta: `Stage ${index + 1}`,
                badge: percent(stage.share),
                title: stage.label,
                description: `${rsShort(stage.share * result.quotedTotal)} now, ${percent(paid)} paid in total`,
              }
            })}
          />
          {hasUpperRoof(stages) && (
            <Text as="p" type="supporting">
              One storey? Pay both roof stages when the roof is cast.
            </Text>
          )}
        </Ledger>
      </VStack>

      <Collapsible className="breakdown" defaultIsOpen={false} trigger="How the typical price is worked out">
        <VStack gap={3} hAlign="stretch" className="breakdown__body">
          <Table density="compact" dividers="rows">
            <TableBody>
              {result.buildUp.map((line) => (
                <TableRow key={line.label}>
                  <TableHeaderCell scope="row">
                    {line.label}
                    {line.detail && <small className="ledger__sub">{line.detail}</small>}
                  </TableHeaderCell>
                  <TableCell className="num">{rs(line.perSqft)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableHeaderCell scope="row">Typical price per sq ft</TableHeaderCell>
                <TableCell className="num">{rs(result.typicalPerSqft)}</TableCell>
              </TableRow>
            </TableFooter>
          </Table>
          <Text as="p" type="supporting">
            Amounts are per sq ft of covered area, for a one or two storey house with 9 inch outer walls. Fair is within
            10% of the typical price.
          </Text>
        </VStack>
      </Collapsible>
    </section>
  )
}
