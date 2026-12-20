import { Grid } from '@astryxdesign/core/Grid'
import { Heading } from '@astryxdesign/core/Heading'
import { Link } from '@astryxdesign/core/Link'
import { Text } from '@astryxdesign/core/Text'
import { VStack } from '@astryxdesign/core/VStack'
import { RATES_AS_OF, RATES_PLACE, SOURCES } from '../estimate/defaults'

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <Grid columns={{ minWidth: 300 }} gap={10} className="site-footer__inner">
        <VStack gap={3}>
          <Heading level={2} className="site-footer__title">
            A guide, not a quote
          </Heading>
          <Text as="p">
            Building costs change with the city, the design and the site. Sahi Rate starts from {RATES_PLACE} prices
            checked on {RATES_AS_OF}. Change any price to match yours.
          </Text>
          <Text as="p">
            Made for Banao Express in December 2026.{' '}
            <Link href="https://github.com/Devastating-Phoenix/sahi-rate">The code is on GitHub</Link>.
          </Text>
        </VStack>
        <VStack gap={3}>
          <Heading level={2} className="site-footer__title">
            Where the prices come from
          </Heading>
          <ul className="sources">
            {SOURCES.map((source) => (
              <li key={source.url}>
                <Link href={source.url} target="_blank" rel="noreferrer">
                  {source.what}
                </Link>
                <Text as="span" type="supporting">
                  {source.where}
                </Text>
              </li>
            ))}
          </ul>
        </VStack>
      </Grid>
    </footer>
  )
}
