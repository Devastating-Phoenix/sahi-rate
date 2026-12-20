/*
  Number ticker, rebuilt from the 21st component "Number Ticker Currency Counter" by shadcnspace:
  https://21st.dev/@shadcnspace/components/number-ticker-02
  Its code sits behind 21st's paid fetch, so this was written from watching its live preview: every digit rolls on
  its own wheel to the new value, while the currency sign, the separators and the words stay where they are.
*/
import { cn } from "@/lib/utils"

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"]

/**
 * A formatted amount, such as "Rs 1.29 crore", whose digits roll to each new value. Characters are matched from the
 * right, so the units keep their wheel as the number grows. Screen readers, and copying, get the plain text once.
 */
export function NumberTicker({ value, className }: { value: string; className?: string }) {
  const chars = Array.from(value)
  return (
    <span className={cn("inline-block whitespace-nowrap tabular-nums", className)}>
      <span className="sr-only">{value}</span>
      <span aria-hidden className="inline-flex items-baseline select-none">
        {chars.map((char, index) => {
          const fromEnd = chars.length - index
          return /\d/.test(char) ? (
            <Wheel key={fromEnd} digit={Number(char)} />
          ) : (
            <span key={fromEnd} className="whitespace-pre">
              {char}
            </span>
          )
        })}
      </span>
    </span>
  )
}

function Wheel({ digit }: { digit: number }) {
  return (
    // Clipped with clip-path, not overflow, so the wheel keeps the text's baseline.
    <span className="relative inline-block [clip-path:inset(0)]">
      {/* Sizes the wheel to one figure; the strip of ten rolls behind it. */}
      <span className="invisible">0</span>
      <span
        className="absolute inset-x-0 top-0 flex flex-col transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        style={{ transform: `translateY(${-digit * 10}%)` }}
      >
        {DIGITS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </span>
    </span>
  )
}
