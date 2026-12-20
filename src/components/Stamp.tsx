/** The wordmark's square stamp with a tick in it. The verdict itself is the 21st rubber stamp in ./ui. */
export function StampMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect x="2.25" y="2.25" width="27.5" height="27.5" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <rect x="6.5" y="6.5" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.25" />
      <path d="M10.75 16.4l3.5 3.5 7-7.8" fill="none" stroke="currentColor" strokeWidth="2.75" strokeLinecap="square" />
    </svg>
  )
}
