/*
  Partition bar, rebuilt from the 21st component "Partition Bar" by 8starlabs:
  https://21st.dev/@8starlabs/components/partition-bar
  Its code sits behind 21st's paid fetch, so this was written from its live preview and its published usage
  (a PartitionBar holding PartitionBarSegment parts, styled with class-variance-authority): one bar split into
  segments sized by their share, the chosen segment dark, each with its title and value centred under it.
  The corners are square here, as everything is in the Field Manual theme.
*/
import type { HTMLAttributes, ReactNode } from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

export default function PartitionBar({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex w-full gap-0.5", className)} {...props} />
}

const segmentBar = cva("h-3.5 w-full", {
  variants: {
    variant: {
      default: "bg-bar",
      active: "bg-ink",
      alert: "bg-warn",
    },
  },
  defaultVariants: { variant: "default" },
})

type SegmentProps = VariantProps<typeof segmentBar> & {
  /** The segment's share of the bar, in any unit the other segments share. */
  num: number
  children?: ReactNode
  className?: string
}

export function PartitionBarSegment({ num, variant, children, className }: SegmentProps) {
  return (
    <div
      data-variant={variant ?? "default"}
      className={cn("group flex min-w-0 flex-col items-center gap-2", className)}
      style={{ flexGrow: num, flexBasis: 0 }}
    >
      <div className={segmentBar({ variant })} />
      <div className="flex flex-col items-center text-center">{children}</div>
    </div>
  )
}

export function PartitionBarSegmentTitle({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "text-sm leading-snug text-ink-muted",
        "group-data-[variant=active]:font-medium group-data-[variant=active]:text-ink",
        "group-data-[variant=alert]:font-medium group-data-[variant=alert]:text-warn-ink",
        className,
      )}
    >
      {children}
    </span>
  )
}

export function PartitionBarSegmentValue({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("text-sm leading-snug whitespace-nowrap text-ink-muted tabular-nums", className)}>
      {children}
    </span>
  )
}
