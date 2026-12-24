import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom/server'
import { App } from './App'

export function render(url: string, base: string): string {
  return renderToString(
    <StaticRouter basename={base} location={url}>
      <App />
    </StaticRouter>,
  )
}
