import { useEffect, useState } from 'react'
import type { Estimate } from '../estimate/types'
import { whatsappLink, whatsappText } from '../share'

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Older browsers, or a page opened inside an app that blocks the clipboard.
    const field = document.createElement('textarea')
    field.value = text
    field.setAttribute('readonly', '')
    field.style.position = 'fixed'
    field.style.opacity = '0'
    document.body.append(field)
    field.select()
    const copied = document.execCommand('copy')
    field.remove()
    return copied
  }
}

export function ShareActions({ result, shareUrl }: { result: Estimate; shareUrl: string }) {
  const [copied, setCopied] = useState<'yes' | 'no' | null>(null)

  useEffect(() => {
    if (copied === null) return
    const timer = window.setTimeout(() => setCopied(null), 2500)
    return () => window.clearTimeout(timer)
  }, [copied])

  return (
    <div className="share">
      <a
        className="button button--whatsapp"
        href={whatsappLink(whatsappText(result, shareUrl))}
        target="_blank"
        rel="noreferrer"
      >
        <WhatsAppMark />
        Send on WhatsApp
      </a>
      <button type="button" className="button" onClick={async () => setCopied((await copyText(shareUrl)) ? 'yes' : 'no')}>
        {copied === 'yes' ? 'Link copied' : 'Copy link'}
      </button>
      <button type="button" className="button" onClick={() => window.print()}>
        Print or save as PDF
      </button>
      <p className="share__status" aria-live="polite">
        {copied === 'no' ? 'This browser blocked copying. Copy the link from the address bar instead.' : ''}
      </p>
    </div>
  )
}

function WhatsAppMark() {
  return (
    <svg className="button__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M12 2.2a9.7 9.7 0 0 0-8.4 14.6L2.3 21.8l5.1-1.3A9.7 9.7 0 1 0 12 2.2Zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9Zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.5 2.5 0 0 0 1.7-1.2 2 2 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3Z"
      />
    </svg>
  )
}
