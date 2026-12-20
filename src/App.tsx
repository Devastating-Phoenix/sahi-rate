import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { Grid } from '@astryxdesign/core/Grid'
import { Heading } from '@astryxdesign/core/Heading'
import { Link } from '@astryxdesign/core/Link'
import { Text } from '@astryxdesign/core/Text'
import { VStack } from '@astryxdesign/core/VStack'
import { PricesPanel } from './components/PricesPanel'
import { QuoteForm } from './components/QuoteForm'
import { Report } from './components/Report'
import { SiteFooter } from './components/SiteFooter'
import { Slip } from './components/Slip'
import { StampMark } from './components/Stamp'
import { headline, VERDICTS } from './estimate/advice'
import { RATES_AS_OF, RATES_PLACE } from './estimate/defaults'
import { estimate } from './estimate/estimate'
import { EXAMPLE_FORM, fromQuery, ratesFromText, toInput, toQuery, type FormState, type RateText } from './state'

/** True while any of the element is in the top 85% of the screen, above where the bottom bar sits. */
function useOnScreen(ref: RefObject<HTMLElement | null>): boolean {
  const [onScreen, setOnScreen] = useState(true)
  useEffect(() => {
    const element = ref.current
    if (!element || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), {
      rootMargin: '0px 0px -15% 0px',
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])
  return onScreen
}

export function App() {
  const [initial] = useState(() => fromQuery(window.location.search))
  const [form, setForm] = useState<FormState>(initial.form)
  const [rates, setRates] = useState<RateText>(initial.rates)
  const result = useMemo(() => estimate(toInput(form), ratesFromText(rates)), [form, rates])

  // The address bar always holds the current check, so copying it shares exactly what is on screen.
  const query = toQuery(form, rates)
  useEffect(() => {
    window.history.replaceState(null, '', query ? `?${query}` : window.location.pathname)
  }, [query])
  const shareUrl = `${window.location.origin}${import.meta.env.BASE_URL}${query ? `?${query}` : ''}`

  const checkRef = useRef<HTMLElement>(null)
  const checkOnScreen = useOnScreen(checkRef)

  const showExample = () => {
    setForm(EXAMPLE_FORM)
    // On a phone the check sits below the form; on a wide screen it is already in view.
    const check = checkRef.current
    if (check && check.getBoundingClientRect().top > window.innerHeight * 0.5) {
      check.scrollIntoView({ block: 'start' })
    }
  }

  return (
    <>
      <header className="masthead">
        <a className="brand" href={import.meta.env.BASE_URL}>
          <StampMark className="brand__mark" />
          <Text as="span" className="brand__name">
            Sahi Rate
          </Text>
          <bdi className="brand__urdu" lang="ur" dir="rtl">
            صحیح ریٹ
          </bdi>
        </a>
        <Text as="p" type="supporting">
          {RATES_PLACE} prices, checked {RATES_AS_OF}
        </Text>
      </header>

      <main className="layout">
        <Grid columns={1} className="bench">
          <section className="desk" aria-labelledby="page-title">
            <VStack gap={3} hAlign="start" className="intro">
              <Heading level={1} id="page-title" className="intro__title">
                Is your contractor’s quote fair?
              </Heading>
              <Text as="p" className="intro__lead">
                Enter the quote and the size of your house. Sahi Rate checks it against today’s prices for cement,
                steel, bricks and labour, then tells you what to ask before you sign.
              </Text>
              {!result && (
                <Link onClick={showExample} className="intro__example">
                  See an example check
                </Link>
              )}
            </VStack>
            <QuoteForm form={form} onChange={setForm} />
            <PricesPanel rates={rates} onChange={setRates} />
          </section>

          <aside className="check" id="check" ref={checkRef} aria-label="Quote check">
            <Slip result={result} shareUrl={shareUrl} onExample={showExample} />
          </aside>
        </Grid>

        {result && <Report result={result} />}
      </main>

      <SiteFooter />

      {result && !checkOnScreen && (
        <p className="peek">
          <strong className={`peek__word peek__word--${VERDICTS[result.verdict].tone}`}>
            {VERDICTS[result.verdict].stamp}
          </strong>
          <Text as="span" className="peek__text">
            {headline(result)}
          </Text>
          <a className="peek__link" href="#check">
            See the check
          </a>
        </p>
      )}
    </>
  )
}
