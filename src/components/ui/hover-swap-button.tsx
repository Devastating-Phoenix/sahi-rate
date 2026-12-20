/*
  Hover swap button, rebuilt from Jitter's "Button: Hover Effect" template:
  https://jitter.video/template/button-hover-effect/
  At rest the icon tile leads the label; under the pointer, or on keyboard focus, the tile hops to the far end as
  the label slides into its place. It moves with transform and opacity only, and simply swaps when reduced motion is
  asked for. It wears the theme's primary button: office blue, paper text, a 3px key edge that presses flat.
*/
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react"
import { cn } from "@/lib/utils"

type Common = { label: string; icon: ReactNode; className?: string }
type LinkProps = Common & { href: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "children" | "className">
type ButtonProps = Common & { href?: undefined } & Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    "children" | "className"
  >

const face = "flex items-center bg-signal text-on-signal shadow-[0_3px_0_var(--color-accent-deep)]"
const moves = "transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
const swapped = "group-hover:translate-x-3 group-hover:opacity-0 group-focus-visible:translate-x-3 group-focus-visible:opacity-0"
const arriving = "-translate-x-3 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"

/** The page's primary action: a link when it has an href, a button otherwise. */
export function SwapButton(props: LinkProps | ButtonProps) {
  const { label, icon, className, ...rest } = props
  const shell = cn(
    "group relative inline-flex h-11 shrink-0 gap-1 font-medium whitespace-nowrap no-underline select-none",
    "outline-none focus-visible:[outline:var(--focus-outline-width)_solid_var(--focus-outline-color)] focus-visible:[outline-offset:var(--focus-outline-offset)]",
    "active:translate-y-[3px] [&:active>span]:shadow-none",
    className,
  )
  const inner = (
    <>
      <span aria-hidden className={cn(face, moves, swapped, "w-11 justify-center")}>
        {icon}
      </span>
      <span className={cn(face, moves, "px-4 group-hover:-translate-x-12 group-focus-visible:-translate-x-12")}>
        {label}
      </span>
      <span aria-hidden className={cn(face, moves, arriving, "absolute inset-y-0 right-0 w-11 justify-center")}>
        {icon}
      </span>
    </>
  )
  if (rest.href !== undefined) {
    return (
      <a {...(rest as Omit<LinkProps, keyof Common>)} className={shell}>
        {inner}
      </a>
    )
  }
  return (
    <button type="button" {...(rest as Omit<ButtonProps, keyof Common>)} className={shell}>
      {inner}
    </button>
  )
}
