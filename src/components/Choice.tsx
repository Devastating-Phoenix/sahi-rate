import type { ReactNode } from 'react'

interface Props {
  name: string
  checked: boolean
  onSelect: () => void
  className: string
  children: ReactNode
}

/** A radio button dressed as a tile or a segment. The real input stays for keyboards and screen readers. */
export function Choice({ name, checked, onSelect, className, children }: Props) {
  return (
    <label className={checked ? `${className} is-checked` : className}>
      <input type="radio" name={name} checked={checked} onChange={onSelect} />
      {children}
    </label>
  )
}
