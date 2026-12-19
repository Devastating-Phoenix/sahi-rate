import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { PricesPanel } from './components/PricesPanel'
import { QuoteForm } from './components/QuoteForm'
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
    <div className="page">
      <header className="masthead">
        <a className="brand" href={import.meta.env.BASE_URL}>
          <StampMark className="brand__mark" />
          <span className="brand__name">Sahi Rate</span>
          <span className="brand__urdu" lang="ur" dir="rtl">
            صحیح ریٹ
          </span>
        </a>
        <p className="masthead__note">
          {RATES_PLACE} prices, checked {RATES_AS_OF}
        </p>
      </header>

      <main className="layout">
        <div className="intro">
          <h1 className="intro__title">Is your contractor’s quote fair?</h1>
          <p className="intro__lead">
            Enter the quote and the size of your house. Sahi Rate checks it against today’s prices for cement, steel,
            bricks and labour, then tells you what to ask before you sign.
          </p>
          {!result && (
            <button type="button" className="link-button intro__example" onClick={showExample}>
              See an example check
            </button>
          )}
        </div>

        <div className="bench">
          <QuoteForm form={form} onChange={setForm} />
          <PricesPanel rates={rates} onChange={setRates} />
        </div>

        <section className="result" id="check" ref={checkRef} aria-label="Quote check">
          <Slip result={result} shareUrl={shareUrl} onExample={showExample} />
        </section>
      </main>

      <SiteFooter />

      {result && !checkOnScreen && (
        <div className="peek">
          <span className={`peek__word peek__word--${VERDICTS[result.verdict].tone}`}>
            {VERDICTS[result.verdict].stamp}
          </span>
          <span className="peek__text">{headline(result)}</span>
          <a className="peek__link" href="#check">
            See the check
          </a>
        </div>
      )}
    </div>
  )
}
