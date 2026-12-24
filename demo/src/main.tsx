import { hydrateRoot } from 'react-dom/client'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/inter-tight/index.css'
import '@fontsource/lora/index.css'
import '@fontsource-variable/jetbrains-mono/index.css'
import 'material-symbols/outlined.css'
import '../../src/styles.css'
import '../site.css'
import '../landing.css'
import './inspector.css'
import 'katex/dist/katex.min.css'
import { App } from './App'

const container = document.getElementById('root')
if (!container) throw new Error('SevenEditor demo: missing #root')

const app = (
  <BrowserRouter basename={import.meta.env.BASE_URL}>
    <App />
  </BrowserRouter>
)

if (container.hasChildNodes()) {
  hydrateRoot(container, app)
} else {
  createRoot(container).render(app)
}
