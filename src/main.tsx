import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@astryxdesign/core/reset.css'
import '@astryxdesign/core/astryx.css'
import './tailwind.css'
import { Theme } from '@astryxdesign/core/theme'
import { App } from './App'
import { defaultThemeSlug, themes } from './astryx-themes'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Theme theme={themes[defaultThemeSlug]} mode="light">
      <App />
    </Theme>
  </StrictMode>,
)
