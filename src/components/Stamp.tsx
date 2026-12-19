import { VERDICTS } from '../estimate/advice'
import type { Verdict } from '../estimate/types'

/** The verdict, inked like a rubber stamp. Give it a key of the verdict so a new one lands again. */
export function Stamp({ verdict }: { verdict: Verdict }) {
  const { stamp, urdu, tone } = VERDICTS[verdict]
  return (
    <div className={`stamp stamp--${tone}`}>
      <span className="stamp__word">{stamp}</span>
      <span className="stamp__urdu" lang="ur" dir="rtl">
        {urdu}
      </span>
    </div>
  )
}

export function StampMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect x="2.25" y="2.25" width="27.5" height="27.5" rx="6" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <rect x="6.5" y="6.5" width="19" height="19" rx="3" fill="none" stroke="currentColor" strokeWidth="1.25" />
      <path
        d="M10.75 16.4l3.5 3.5 7-7.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
