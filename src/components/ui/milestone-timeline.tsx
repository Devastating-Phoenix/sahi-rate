/*
  Milestone timeline, rebuilt from the 21st component "Milestone Timeline" by olewandowski1:
  https://21st.dev/@olewandowski1/components/timeline-1
  Its code sits behind 21st's paid fetch, so this was written from its live preview: a column of icon tiles on a
  thin rail, each beside a meta line and a badge, a title and a note. Here it carries the payment stages, with
  square tiles and badges as the Field Manual theme has them.
*/
import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

export interface Milestone {
  id: string
  icon: LucideIcon
  meta: ReactNode
  badge?: ReactNode
  title: ReactNode
  description?: ReactNode
}

/** An ordered run of milestones down a rail; the order is the meaning, so it is a real ordered list. */
export function MilestoneTimeline({ items, className }: { items: Milestone[]; className?: string }) {
  return (
    <ol className={cn("grid", className)}>
      {items.map((item, index) => {
        const Icon = item.icon
        const last = index === items.length - 1
        return (
          <li key={item.id} className="relative grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4">
            {!last && (
              <span aria-hidden className="absolute top-10 bottom-0 left-5 w-px -translate-x-1/2 bg-rule-strong/35" />
            )}
            <span
              aria-hidden
              className="flex size-10 items-center justify-center border border-rule-strong/35 bg-paper text-ink"
            >
              <Icon className="size-[18px]" strokeWidth={1.5} />
            </span>
            <div className={cn("min-w-0 pt-2", !last && "pb-6")}>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="text-sm text-ink-muted tabular-nums">{item.meta}</span>
                {item.badge && (
                  <span className="border border-rule-strong px-2 py-0.5 text-sm font-medium text-ink tabular-nums">
                    {item.badge}
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-base font-medium text-ink">{item.title}</p>
              {item.description && <p className="mt-0.5 text-sm text-ink-muted">{item.description}</p>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
