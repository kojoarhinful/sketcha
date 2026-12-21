import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import tldrawCss from 'tldraw/tldraw.css?inline'
import overlayCss from './styles.css?inline'
import App from './App'

export function mount(container: ShadowRoot, onReady?: () => void) {
  if (container.querySelector('#sketcha-root')) return

  const style = document.createElement('style')
  style.textContent = `${tldrawCss}\n${overlayCss}`
  container.appendChild(style)

  const root = document.createElement('div')
  root.id = 'sketcha-root'
  container.appendChild(root)

  createRoot(root).render(
    <StrictMode>
      <App onReady={onReady} />
    </StrictMode>
  )
}

Object.assign(globalThis, { SketchaOverlay: { mount } })
