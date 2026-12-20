import { useState } from 'react'
import { Button } from '@astryxdesign/core/Button'
import { ButtonGroup } from '@astryxdesign/core/ButtonGroup'
import { HStack } from '@astryxdesign/core/HStack'
import { useClipboard, useMediaQuery } from '@astryxdesign/core/hooks'
import { Icon } from '@astryxdesign/core/Icon'
import { Text } from '@astryxdesign/core/Text'
import { VStack } from '@astryxdesign/core/VStack'
import { Check, Copy, Printer } from 'lucide-react'
import type { Estimate } from '../estimate/types'
import { whatsappLink, whatsappText } from '../share'
import { SwapButton } from './ui/hover-swap-button'

export function ShareActions({ result, shareUrl }: { result: Estimate; shareUrl: string }) {
  // Astryx's clipboard hook: the write, a fallback where a frame refuses it, the reset timer and the announcement.
  const { copy, isCopied } = useClipboard({ announce: 'Link copied', resetAfterMs: 2500 })
  const [blocked, setBlocked] = useState(false)
  // Side by side the pair needs about 320px; narrower than that they stack.
  const narrow = useMediaQuery('(max-width: 420px)')

  return (
    <VStack gap={2} hAlign="stretch" className="share">
      <HStack gap={3} wrap="wrap" vAlign="center">
        <SwapButton
          label="Send on WhatsApp"
          icon={<WhatsAppMark />}
          href={whatsappLink(whatsappText(result, shareUrl))}
          target="_blank"
          rel="noreferrer"
        />
        <ButtonGroup label="Keep this check" orientation={narrow ? 'vertical' : 'horizontal'}>
          <Button
            variant="secondary"
            label={isCopied ? 'Link copied' : 'Copy link'}
            icon={<CopyGlyph copied={isCopied} />}
            onClick={async () => setBlocked(!(await copy(shareUrl)))}
          />
          <Button
            variant="secondary"
            label="Print or save as PDF"
            icon={<Icon icon={Printer} size="sm" />}
            onClick={() => window.print()}
          />
        </ButtonGroup>
      </HStack>
      <Text as="p" type="supporting" aria-live="polite">
        {blocked && 'This browser blocked copying. Copy the link from the address bar instead.'}
      </Text>
    </VStack>
  )
}

/** The copy glyph gives way to a tick for as long as the link is on the clipboard; each one pops in as it arrives. */
function CopyGlyph({ copied }: { copied: boolean }) {
  return (
    <span className="copy-icon" aria-hidden="true">
      {copied ? <Icon key="copied" icon={Check} size="sm" /> : <Icon key="copy" icon={Copy} size="sm" />}
    </span>
  )
}

function WhatsAppMark() {
  return (
    <svg className="share__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M12 2.2a9.7 9.7 0 0 0-8.4 14.6L2.3 21.8l5.1-1.3A9.7 9.7 0 1 0 12 2.2Zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9Zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.5 2.5 0 0 0 1.7-1.2 2 2 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3Z"
      />
    </svg>
  )
}
