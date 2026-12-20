# Sahi Rate

Check a house construction quote in Pakistan against today’s prices, in about two minutes.

**Live:** https://devastating-phoenix.github.io/sahi-rate/

**Try a filled-in example:** [a 10 marla, two-storey house quoted at Rs 3,650 per sq ft](https://devastating-phoenix.github.io/sahi-rate/?sqft=3525&rate=3650)

![Sahi Rate checking a quote of Rs 3,650 per sq ft for a 10 marla house: the stamp says High, 14% above the typical price of Rs 3,210](docs/screenshot.png)

## The problem

A family building a house gets one or two quotes from contractors, usually as a single rate per square foot:
“grey structure, Rs 3,650”. They have no easy way to tell whether that is fair. Cement and steel prices move
every week, quotes leave things out without saying so, and many families are paying from abroad and cannot
visit the site. Overpaying by 10% for the grey structure of a 10 marla, two-storey house is about Rs 11 lakh.

## What Sahi Rate does

You enter what the quote covers, the covered area (or the plot size in marla and the number of storeys) and the
contractor’s rate or total. The check updates as you type:

- **A verdict** stamped on the slip, in English and Urdu: too low, low, fair, high or too high.
- **The fair range** per square foot and for the whole house, in lakh and crore, drawn against the quote.
- **What the quote leaves out.** Tick steel, plaster, wiring pipes or anything else the contractor won’t
  supply, and Sahi Rate takes it out of the comparison and shows what it will cost you.
- **The material the house needs:** bricks, cement bags, steel in tonnes, sand and crush, with a range for
  each, so the family can count deliveries on site.
- **Questions to ask before signing**, chosen for the kind of quote and the verdict.
- **Payment stages** with amounts, so money is paid for work done and never far ahead of it.
- **Your own prices.** Every rate can be changed to match another city or a supplier’s price.
- **Sharing.** The address always holds the whole check, so “Send on WhatsApp” or “Copy link” sends exactly
  what is on screen. “Print or save as PDF” prints just the slip, to take to the contractor.

There is no sign-up and no server. Nothing you type leaves your device unless you share it.

## How the fair price is worked out

All figures are Lahore prices checked on 19 December 2026 (see the sources below). For a grey structure, per
square foot of covered area:

| Item | Typical amount per sq ft | Price | Rs per sq ft |
| --- | --- | --- | ---: |
| Bricks (awwal) | 25 bricks | Rs 18,500 per 1,000 | 463 |
| Cement | 0.47 bags | Rs 1,620 a bag | 761 |
| Steel (saria) | 1.7 kg | Rs 265 a kg | 451 |
| Sand | 1.9 cft | Rs 80 a cft | 152 |
| Crush (bajri) | 1.0 cft | Rs 140 a cft | 140 |
| Labour, plaster included | | | 600 |
| Pipes, DPC, shuttering and site costs | | | 350 |
| Contractor’s margin | | 10% | 292 |
| **Typical grey structure** (rows are rounded) | | | **3,208** |

- **Complete house** adds finishing: Rs 3,000 (basic), Rs 4,000 (standard) or Rs 5,800 (premium) per sq ft.
- **Finishing only** uses the finishing rate alone. **Labour only** uses the labour rate.
- **DHA, Bahria and similar societies** add 7%.
- **The fair range** is 10% either side of the typical price. Under 80% of typical is “too low”, which
  usually means cheaper material or a quote that will grow later; over 125% is “too high”.
- **Material quantities** come with a low and high figure per sq ft, because designs differ.

The rules live in [`src/estimate`](src/estimate) as plain functions with tests, separate from the screens.

## Sources

| What | Where |
| --- | --- |
| Cement, Lahore average Rs 1,622 a bag | [Pakistan Times, 19 Dec 2026](https://www.pakistantimes.com/cement-steel-prices-pakistan-19-december-2026-20169/) |
| Steel, Rs 252 to 263 a kg | [steelprice.pk, 17 Dec 2026](https://steelprice.pk/) |
| Awwal bricks, Rs 17,000 to 20,000 per 1,000 in Lahore | [The M Square, 2026](https://themsquare.com.pk/bricks-rate-in-lahore/) |
| Sand and crush per cft in Lahore | [Civil Construction Guide, Nov 2026](https://civilconstructionguide.com/grey-structure-material-rates-in-pakistan/) |
| Grey structure Rs 3,000 to 3,500 per sq ft; standard finishing Rs 4,200 | [Avenir Developments, Dec 2026](https://avenirdevelopments.com/house-construction-cost/) |
| Grey structure Rs 2,800 to 3,600; labour Rs 450 to 680 per sq ft | [Glorious Builders, 2026](https://gloriousbuilders.com/grey-structure-construction-cost-in-lahore-with-materials-and-labour/) |
| Finishing only Rs 3,900 to 5,300; complete Rs 6,700 to 8,800 per sq ft | [ACCO, 2026](https://acco.com.pk/house-construction-cost-lahore/) |

## Limits

Sahi Rate is a guide, not a quote. It does not see the drawings, the soil or the site. It starts from Lahore
prices; other cities should change the rates under “Prices used”. Basements, very large spans and unusual
designs cost more than it shows.

## Who would pay

Checking a quote stays free for families: that is what brings people in. Money could come from:

- **A detailed check**, for a fee per quote: the family uploads the contractor’s item-wise breakdown (BOQ) and
  gets every line compared, not just the total.
- **Overseas Pakistanis** building at home, who pay for peace of mind and cannot visit the site.
- **Suppliers and banks.** Cement and steel dealers, and lenders that finance house building, could pay to
  reach families at the moment they are choosing a contractor.

## Run it

You need Node 20 or newer.

```sh
npm install
npm run dev      # http://localhost:5173
npm test         # the estimate rules, formatting, links and messages
npm run build    # type-check and build into dist/
```

Every push to `main` runs the tests, builds the site and publishes it to GitHub Pages
([workflow](.github/workflows/deploy.yml)).

## How the code is laid out

- [`src/estimate`](src/estimate): prices, quantities and the rules that turn a quote into a verdict, the
  material list, questions and payment stages. No React here; all of it is tested.
- [`src/state.ts`](src/state.ts): the form, and turning it into a short web address and back.
- [`src/share.ts`](src/share.ts): the WhatsApp message.
- [`src/components`](src/components): the form, the prices panel, the check and the report, built from
  [Astryx](https://astryx.atmeta.com) components.
- [`src/components/ui`](src/components/ui): the rubber stamp, number ticker, partition bar, milestone timeline and
  hover swap button (see Credits). They are styled with Tailwind, which only reads this folder
  ([`src/tailwind.css`](src/tailwind.css)).
- [`src/themes/field-manual`](src/themes/field-manual): the Astryx theme: manila paper, blue-black ink and rules, one
  office blue, brick red for warnings, square edges. Type is Archivo, Oswald on the stamp and Noto Nastaliq Urdu for
  the Urdu words.
- [`src/styles.css`](src/styles.css): the page's own layout, on top of the theme.

## Credits

- The verdict stamp is [Rubber Stamp](https://21st.dev/@xevrion/components/xevrion-rubber-stamp) by xevrion,
  from 21st.dev under the MIT License ([notice](THIRD-PARTY-NOTICES.md)). It was installed with the 21st CLI and
  changed to press each new verdict in English and Urdu.
- Rebuilt from their live previews on 21st.dev, whose code sits behind a paid fetch:
  [Milestone Timeline](https://21st.dev/@olewandowski1/components/timeline-1) by olewandowski1 for the payment
  stages, [Partition Bar](https://21st.dev/@8starlabs/components/partition-bar) by 8starlabs for the measuring scale
  and [Number Ticker Currency Counter](https://21st.dev/@shadcnspace/components/number-ticker-02) by shadcnspace for
  the rolling totals.
- The theme's colours are rebuilt as an Astryx theme from the live preview of
  [ChemE PM Industrial Field Manual](https://21st.dev/@samkylai/themes/cheme-pm-industrial-field-manual-1787337455005)
  by samuel on 21st.dev.
- The WhatsApp button's hover swap is rebuilt from Jitter's
  [Button: Hover Effect](https://jitter.video/template/button-hover-effect/) template.
- Icons are [Lucide](https://lucide.dev); the stamp moves with [Motion](https://motion.dev).

Built from scratch for Banao Express, December 2026, with React, TypeScript and Vite.
