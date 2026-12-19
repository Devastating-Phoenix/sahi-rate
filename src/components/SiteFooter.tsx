import { RATES_AS_OF, RATES_PLACE, SOURCES } from '../estimate/defaults'

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__block">
          <h2 className="site-footer__title">A guide, not a quote</h2>
          <p>
            Building costs change with the city, the design and the site. Sahi Rate starts from {RATES_PLACE} prices
            checked on {RATES_AS_OF}. Change any price to match yours.
          </p>
          <p>
            Made for Banao Express in December 2026.{' '}
            <a href="https://github.com/Devastating-Phoenix/sahi-rate">The code is on GitHub</a>.
          </p>
        </div>
        <div className="site-footer__block">
          <h2 className="site-footer__title">Where the prices come from</h2>
          <ul className="sources">
            {SOURCES.map((source) => (
              <li key={source.url}>
                <a href={source.url} target="_blank" rel="noreferrer">
                  {source.what}
                </a>
                <span className="sources__where">{source.where}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}
