import { defineTheme } from '@astryxdesign/core/theme'

/**
 * Field Manual: manila form paper, blue-black ink, black rules, square edges and one office blue.
 * Rebuilt by hand from the palette of "ChemE PM Industrial Field Manual" by samuel on 21st,
 * https://21st.dev/@samkylai/themes/cheme-pm-industrial-field-manual-1787337455005
 * Every colour and font on the page is declared here and nowhere else.
 */
const paper = 'oklch(94.4% 0.01 81.5)'
const paper2 = 'oklch(84.8% 0.032 81.4)'
const paper3 = 'oklch(78.2% 0.054 81.2)'
const plate = 'oklch(91.9% 0.018 84.6)'
const plateInk = 'oklch(97.2% 0.008 84)'
const ink = 'oklch(17.9% 0.008 248.3)'
const ink2 = 'oklch(30% 0.012 248)'
const muted = 'oklch(41.4% 0.019 248.3)'
const blue = 'oklch(41.3% 0.081 249)'
const blueDeep = 'oklch(32% 0.07 249)'
const brick = 'oklch(46.6% 0.102 40.2)'

export const fieldManualTheme = defineTheme({
  name: 'field-manual',
  typography: {
    scale: { base: 16, ratio: 1.2 },
    body: { family: 'Archivo', fallbacks: 'ui-sans-serif, system-ui, sans-serif' },
    heading: { weight: 'medium' },
  },
  radius: { base: 0, multiplier: 0 },
  motion: { tempo: 0.75, character: 'crisp' },
  tokens: {
    '--color-background-body': paper,
    '--color-background-surface': plateInk,
    '--color-background-card': plate,
    '--color-background-muted': paper2,
    '--color-background-popover': plate,
    '--color-background-inverted': ink,
    '--color-text-primary': ink,
    '--color-text-secondary': muted,
    '--color-text-accent': ink,
    '--color-text-warning': brick,
    '--color-text-error': brick,
    '--color-icon-primary': ink,
    '--color-icon-secondary': muted,
    '--color-icon-accent': ink,
    '--color-icon-warning': brick,
    '--color-border': ink,
    '--color-border-emphasized': ink,
    '--color-border-control': ink2,
    '--color-border-warning': brick,
    '--color-border-error': brick,
    '--color-accent': blue,
    '--color-on-accent': paper,
    '--color-accent-muted': plate,
    '--color-warning': brick,
    '--color-on-warning': paper,
    '--color-overlay-hover': 'oklch(17.9% 0.008 248.3 / 0.06)',
    '--color-overlay-pressed': 'oklch(17.9% 0.008 248.3 / 0.12)',
    '--color-track': paper3,
    '--focus-outline-color': blue,
    '--focus-outline-width': '2px',
    '--focus-outline-offset': '2px',
    '--shadow-low': 'none',
    '--shadow-med': 'none',
  },
  localTokens: {
    '--color-paper-2': paper2,
    '--color-paper-3': paper3,
    '--color-plate-ink': plateInk,
    '--color-placeholder': 'oklch(52% 0.02 248)',
    '--color-ink-2': ink2,
    '--color-accent-deep': blueDeep,
    '--color-stamp-ink': blueDeep,
    // Brick lifted so a warning still reads on the dark verdict bar at the foot of the phone layout.
    '--color-warning-light': 'oklch(80% 0.075 42)',
    '--shadow-cast': `6px 6px 0 ${ink}`,
    '--shadow-pressed': 'inset 0 2px 3px oklch(17.9% 0.008 248.3 / 0.3)',
    '--rule-bar': '3px',
    '--rule-hair': '1px',
    '--font-family-stamp': '"Oswald", "Archivo", ui-sans-serif, sans-serif',
    '--font-family-urdu': '"Noto Nastaliq Urdu", serif',
  },
  components: {
    button: {
      base: { fontWeight: 'var(--font-weight-medium)' },
      'variant:primary': {
        backgroundColor: 'var(--color-accent)',
        color: 'var(--color-on-accent)',
        boxShadow: '0 3px 0 var(--color-accent-deep)',
        ':active': { transform: 'translateY(3px)', boxShadow: 'none' },
      },
      'variant:secondary': {
        backgroundColor: 'var(--color-background-muted)',
        color: 'var(--color-text-primary)',
        borderWidth: '2px',
        borderStyle: 'solid',
        borderColor: 'var(--color-border-emphasized)',
        ':active': { boxShadow: 'var(--shadow-pressed)' },
      },
    },
    'segmented-control': {
      base: { backgroundColor: 'var(--color-paper-2)' },
    },
    'segmented-control-item': {
      selected: {
        backgroundColor: 'var(--color-plate-ink)',
        color: 'var(--color-text-primary)',
        boxShadow: 'inset 0 0 0 2px var(--color-border-emphasized)',
      },
    },
    'input-group': {
      base: {
        backgroundColor: 'var(--color-plate-ink)',
        boxShadow: 'var(--shadow-pressed)',
      },
    },
  },
})

export const colorModes = ['light']
