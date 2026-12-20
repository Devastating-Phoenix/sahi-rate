/*
  Rubber stamp, from 21st: https://21st.dev/@xevrion/components/xevrion-rubber-stamp
  By xevrion (xevrion/ui-lab), MIT licence: see THIRD-PARTY-NOTICES.md. Installed with `21st add xevrion/xevrion-rubber-stamp`.

  Adapted for Sahi Rate: the check presses its own verdict, so the approve, reject and undo keys and the demo
  document are gone; the die carries the English word over the Urdu one; the ink, wood and brass are read from the
  Field Manual theme's tokens. The press itself (lift, press, squash, lift) and the inked impression are xevrion's.
*/
import { useSyncExternalStore, useEffect, useId, useRef, useState } from "react"
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useTransform,
  type AnimationPlaybackControls,
  type MotionValue,
  type ValueAnimationTransition,
} from "motion/react"
import { cn } from "@/lib/utils"

// Motion's useReducedMotion reads the media query on the very first client
// render, but the server can't know it, so every component that renders
// differently under reduced motion broke hydration for those users. This
// reports false during hydration, matching the server HTML, then the real
// preference straight after, and follows it if it changes.
const query = "(prefers-reduced-motion: reduce)"

function subscribe(onChange: () => void) {
  const media = window.matchMedia(query)
  media.addEventListener("change", onChange)
  return () => media.removeEventListener("change", onChange)
}

export function useReducedMotion() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  )
}

export type StampTone = "good" | "warn" | "bad"

/** What the die says: the verdict in English and in Urdu, and whether it is fair. */
export interface StampFace {
  word: string
  urdu: string
  tone: StampTone
}

type Impression = {
  id: number
  face: StampFace
  rotate: number
  seed: number
  x: number
  y: number
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const
// The press accelerates into the paper like a hand pushing down, so the
// moment of contact lands hard instead of drifting in.
const EASE_PRESS = [0.55, 0, 1, 0.45] as const
// Hand stamps never land square; +-6deg reads as human without looking drunk.
const MAX_TILT = 6
// Nor dead centre: a few px of drift per press.
const MAX_DRIFT = 4
// Where the stamp hovers before it comes down, and where it lifts back to.
const HOVER_Y = -36
const LIFT_Y = -48
// A verdict that is still changing while the family types waits this long
// before it is pressed, so a half-typed quote never gets stamped.
const SETTLE_MS = 320

// Small deterministic PRNG, so one seed gives one tilt, drift and ink grain.
function mulberry32(seed: number) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function rollImpression(id: number, face: StampFace): Impression {
  const seed = Math.floor(Math.random() * 10_000)
  const rand = mulberry32(seed)
  return {
    id,
    face,
    seed,
    rotate: (rand() * 2 - 1) * MAX_TILT,
    x: (rand() * 2 - 1) * MAX_DRIFT,
    y: (rand() * 2 - 1) * MAX_DRIFT,
  }
}

// Stamp-pad ink from the theme: office blue when the price is fair, the
// theme's brick warning red when it is off.
const INK: Record<StampTone, string> = {
  good: "var(--color-stamp-ink)",
  warn: "var(--color-warning)",
  bad: "var(--color-warning)",
}
// The stamp's wooden handle and mount, and the brass ring between them.
const WOOD_LIGHT = "var(--stamp-wood-light)"
const WOOD = "var(--stamp-wood)"
const WOOD_DARK = "var(--stamp-wood-dark)"
const BRASS = "var(--stamp-brass)"
const LABEL_PAPER = "var(--stamp-label)"
const CUSHION = "var(--stamp-cushion)"
const SHEEN = "var(--stamp-sheen)"

/** The verdict, pressed onto the check by a desk stamp. It presses again whenever the verdict changes. */
export function RubberStamp({ face, className }: { face: StampFace; className?: string }) {
  const reduceMotion = useReducedMotion()
  const [impression, setImpression] = useState<Impression | null>(null)
  const [ink, setInk] = useState<StampFace>(face)
  const presses = useRef(0)
  const run = useRef(0)
  const running = useRef<AnimationPlaybackControls[]>([])
  const pressed = useRef<string | null>(null)

  const toolY = useMotionValue(LIFT_Y)
  const toolOpacity = useMotionValue(0)
  const toolRotate = useMotionValue(0)
  const squashX = useMotionValue(1)
  const squashY = useMotionValue(1)
  const pageY = useMotionValue(0)
  // 0 when the stamp is at its highest, 1 on the paper.
  const near = useTransform(
    () => toolOpacity.get() * (1 - Math.min(1, -toolY.get() / -LIFT_Y)),
  )
  const shadowOpacity = useTransform(near, (n) => n * 0.28)
  const shadowScale = useTransform(near, (n) => 1.15 - n * 0.15)

  useEffect(() => {
    const list = running.current
    return () => list.forEach((c) => c.stop())
  }, [])

  const go = (
    mv: MotionValue<number>,
    to: number | number[],
    transition: ValueAnimationTransition<number>,
  ) => {
    const c = animate(mv, to, transition)
    running.current.push(c)
    return c
  }

  const stopAll = () => {
    running.current.forEach((c) => c.stop())
    running.current.length = 0
  }

  // The whole press runs about 0.6s. It is a staged physical sequence (lift,
  // press, squash, lift) where no single move is over 200ms, and pressing
  // again at any point restarts it from wherever the stamp is.
  const stamp = async (next: StampFace) => {
    const id = ++run.current
    stopAll()
    const mark = rollImpression(++presses.current, next)

    if (reduceMotion) {
      toolOpacity.jump(0)
      setImpression(mark)
      return
    }

    setInk(next)
    toolRotate.jump(mark.rotate)
    squashX.jump(1)
    squashY.jump(1)
    // A press mid-lift carries on from wherever the stamp is.
    if (toolOpacity.get() === 0) toolY.jump(LIFT_Y)

    // Lifted over the page.
    await Promise.all([
      go(toolY, HOVER_Y, { duration: 0.14, ease: EASE_OUT }),
      go(toolOpacity, 1, { duration: 0.1, ease: EASE_OUT }),
    ])
    if (id !== run.current) return

    // Down.
    await go(toolY, 0, { duration: 0.09, ease: EASE_PRESS })
    if (id !== run.current) return

    // Contact: the ink lands, the rubber squashes a touch and the page gives
    // by 1.5px. Kept within 0.95 to 1.03 so it reads as weight, not cartoon.
    setImpression(mark)
    go(squashY, [1, 0.95, 1], { duration: 0.16, ease: EASE_OUT })
    go(squashX, [1, 1.03, 1], { duration: 0.16, ease: EASE_OUT })
    go(pageY, [0, 1.5, 0], { duration: 0.18, ease: EASE_OUT })

    // Held a beat on the paper, then lifted away. The fade trails the lift
    // so you see it leave rather than vanish in place.
    go(toolY, LIFT_Y, { duration: 0.2, delay: 0.08, ease: EASE_OUT })
    go(toolOpacity, 0, { duration: 0.16, delay: 0.14, ease: EASE_OUT })
  }

  // The first verdict lands as soon as the check appears; a changed one once it has settled.
  const key = `${face.word}|${face.urdu}|${face.tone}`
  useEffect(() => {
    if (pressed.current === key) return
    const timer = window.setTimeout(
      () => {
        pressed.current = key
        void stamp(face)
      },
      pressed.current === null ? 0 : SETTLE_MS,
    )
    return () => window.clearTimeout(timer)
    // `stamp` and `face` are read fresh each render; `key` says when the die changed.
  }, [key])

  return (
    <motion.div
      aria-hidden
      style={{ y: pageY }}
      className={cn("pointer-events-none relative h-24 w-[13.5rem] shrink-0", className)}
    >
      {/* The box a form leaves for the stamp. It stays under the ink, the
          way a printed box does on paper. */}
      <div className="absolute inset-0 flex items-center justify-center border border-dashed border-ink/25">
        {/* Fades under a fresh impression so the two words never compete. */}
        <span
          className={cn(
            "font-body text-sm text-ink-muted transition-[opacity] duration-200 ease-out",
            impression && "opacity-0",
          )}
        >
          Verdict
        </span>
      </div>

      <AnimatePresence initial={false}>
        {impression && <Ink key={impression.id} mark={impression} reduce={!!reduceMotion} />}
      </AnimatePresence>

      {/* The stamp's shadow on the page, tightening and darkening as it
          comes down: the cue that says "this is about to land". */}
      <motion.span
        className="absolute inset-x-2 -bottom-1 h-5 rounded-[50%] bg-ink blur-[6px]"
        style={{ opacity: shadowOpacity, scaleX: shadowScale }}
      />

      <motion.div
        style={{
          y: toolY,
          opacity: toolOpacity,
          rotate: toolRotate,
          scaleX: squashX,
          scaleY: squashY,
        }}
        // Squashes from the rubber face, not the middle of the handle.
        className="absolute bottom-0 -left-1 w-[14rem] origin-bottom"
      >
        <StampTool face={ink} />
      </motion.div>
    </motion.div>
  )
}

function Ink({ mark, reduce }: { mark: Impression; reduce: boolean }) {
  const filter = `ink-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`
  return (
    <motion.svg
      viewBox="0 0 216 96"
      // Ink soaks into the paper: it darkens what is under it, so the
      // printed box shows through.
      className="absolute inset-0 size-full overflow-visible mix-blend-multiply"
      style={{ x: mark.x, rotate: mark.rotate, color: INK[mark.face.tone] }}
      initial={reduce ? { opacity: 0, y: mark.y } : { opacity: 0, y: mark.y, scale: 1.02 }}
      animate={{ opacity: 0.9, y: mark.y, scale: 1 }}
      // Lifts off softer and quicker than it went down.
      exit={
        reduce
          ? { opacity: 0, transition: { duration: 0.15 } }
          : {
              opacity: 0,
              y: mark.y - 8,
              scale: 1.02,
              transition: { duration: 0.18, ease: EASE_OUT },
            }
      }
      transition={{ duration: 0.1, ease: EASE_OUT }}
    >
      <defs>
        <filter
          id={filter}
          x="-4%"
          y="-10%"
          width="108%"
          height="120%"
          colorInterpolationFilters="sRGB"
        >
          {/* Fine grain: speckled dropouts where the rubber missed. */}
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves={2}
            seed={mark.seed}
            result="grain"
          />
          <feColorMatrix
            in="grain"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -5 0 0 0 3.7"
            result="speckle"
          />
          {/* Broad pressure: one side of a hand stamp always inks heavier. */}
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.02"
            numOctaves={1}
            seed={mark.seed + 1}
            result="pressure"
          />
          <feColorMatrix
            in="pressure"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.4 0 0 0 0.25"
            result="density"
          />
          <feComposite in="SourceGraphic" in2="speckle" operator="in" result="grained" />
          <feComposite in="grained" in2="density" operator="in" result="inked" />
          {/* Rough edges: rubber and paper fibre wobble the outline. */}
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.05"
            numOctaves={2}
            seed={mark.seed + 2}
            result="wobble"
          />
          <feDisplacementMap
            in="inked"
            in2="wobble"
            scale={2.5}
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
      <g filter={`url(#${filter})`} fill="none" stroke="currentColor">
        <rect x="2" y="2" width="212" height="92" rx="3" strokeWidth={3.5} />
        <rect x="7.5" y="7.5" width="201" height="81" rx="1.5" strokeWidth={1.25} />
        <text
          x="108"
          y="36"
          textAnchor="middle"
          dominantBaseline="central"
          fill="currentColor"
          stroke="none"
          fontSize="34"
          fontWeight={700}
          letterSpacing="2"
          className="font-stamp"
        >
          {mark.face.word.toUpperCase()}
        </text>
        <text
          x="108"
          y="67"
          textAnchor="middle"
          dominantBaseline="central"
          direction="rtl"
          fill="currentColor"
          stroke="none"
          fontSize="24"
          letterSpacing="0"
          className="font-urdu"
        >
          {mark.face.urdu}
        </text>
      </g>
    </motion.svg>
  )
}

// A front view of a desk stamp: a turned wooden knob and neck, a brass
// ferrule, the wooden mount with its index label, the foam cushion and the
// inked rubber die.
function StampTool({ face }: { face: StampFace }) {
  const id = useId().replace(/[^a-zA-Z0-9-]/g, "")
  const ink = INK[face.tone]
  return (
    <svg viewBox="0 0 224 132" className="w-full overflow-visible" aria-hidden>
      <defs>
        {/* Light from the top left, as on the rest of the page. */}
        <radialGradient id={`${id}-knob`} cx="0.36" cy="0.3" r="0.75">
          <stop offset="0" style={{ stopColor: WOOD_LIGHT }} />
          <stop offset="0.55" style={{ stopColor: WOOD }} />
          <stop offset="1" style={{ stopColor: WOOD_DARK }} />
        </radialGradient>
        <linearGradient id={`${id}-turned`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" style={{ stopColor: WOOD_DARK }} />
          <stop offset="0.35" style={{ stopColor: WOOD_LIGHT }} />
          <stop offset="1" style={{ stopColor: WOOD_DARK }} />
        </linearGradient>
        <linearGradient id={`${id}-block`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" style={{ stopColor: WOOD_LIGHT }} />
          <stop offset="1" style={{ stopColor: WOOD }} />
        </linearGradient>
      </defs>
      {/* Knob and neck. */}
      <path d="M104 36C104 44 106 48 106 58H118C118 48 120 44 120 36Z" fill={`url(#${id}-turned)`} />
      <ellipse cx="112" cy="22" rx="23" ry="19" fill={`url(#${id}-knob)`} />
      <ellipse cx="104" cy="13" rx="8" ry="4" style={{ fill: SHEEN }} />
      {/* Brass ferrule. */}
      <rect x="100" y="56" width="24" height="10" rx="2.5" style={{ fill: BRASS }} />
      <rect x="100" y="58" width="24" height="2" style={{ fill: SHEEN }} />
      {/* The mount, with a little end grain and a lighter top edge. */}
      <rect x="6" y="66" width="212" height="42" rx="6" fill={`url(#${id}-block)`} />
      <path
        d="M16 76C60 73 90 79 134 76S198 74 208 77M14 98C58 95 100 101 150 97S200 96 210 99"
        fill="none"
        strokeOpacity={0.35}
        strokeWidth={1}
        style={{ stroke: WOOD_DARK }}
      />
      <rect x="6" y="66" width="212" height="2.5" rx="1.25" style={{ fill: SHEEN }} />
      {/* The index label, printed with what the die says. */}
      <rect x="70" y="78" width="84" height="18" rx="2" style={{ fill: LABEL_PAPER }} />
      <text
        x="112"
        y="87.5"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="9"
        fontWeight={700}
        letterSpacing="1.5"
        className="font-stamp"
        style={{ fill: ink }}
      >
        {face.word.toUpperCase()}
      </text>
      {/* Foam cushion and the rubber die, wet with ink. */}
      <rect x="9" y="108" width="206" height="6" style={{ fill: CUSHION }} />
      <rect x="10" y="114" width="204" height="18" rx="2.5" style={{ fill: ink }} />
      <rect x="12" y="115" width="200" height="2" rx="1" style={{ fill: SHEEN }} />
    </svg>
  )
}
