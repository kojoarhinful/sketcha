import { useEffect, useRef, useState } from 'react'
import { getAssetUrlsByImport } from '@tldraw/assets/imports.vite.js'
import { Tldraw, type Editor } from 'tldraw'

function encodeCssUrl(url: string) {
  if (!url.startsWith('data:image/svg+xml')) return url
  return url.replace(
    /['"()\s\\]/g,
    (char) => `%${char.charCodeAt(0).toString(16).padStart(2, '0')}`
  )
}

const assetUrls = getAssetUrlsByImport(encodeCssUrl)
const licenseKey = import.meta.env.VITE_TLDRAW_LICENSE_KEY
const tldrawOptions = { camera: { wheelBehavior: 'none' as const } }

function TransparentBackground() {
  return null
}

function hasScrollableAncestor(target: EventTarget | null) {
  let element = target instanceof Element ? target : null
  while (element) {
    const overflowsVertically = element.scrollHeight > element.clientHeight
    const overflowsHorizontally = element.scrollWidth > element.clientWidth
    if (overflowsVertically || overflowsHorizontally) {
      const style = getComputedStyle(element)
      if (
        (overflowsVertically && /(auto|scroll)/.test(style.overflowY)) ||
        (overflowsHorizontally && /(auto|scroll)/.test(style.overflowX))
      ) {
        return true
      }
    }
    element = element.parentElement
  }
  return false
}

function getOverlayHost(element: HTMLElement | null) {
  const root = element?.getRootNode()
  if (!(root instanceof ShadowRoot) || !(root.host instanceof HTMLElement)) return null
  return root.host
}

export default function App({ onReady }: { onReady?: () => void }) {
  const editorRef = useRef<Editor | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const readyCalledRef = useRef(false)
  const [interactive, setInteractive] = useState(false)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    function syncScreenBounds() {
      const editor = editorRef.current
      if (!editor) return
      editor.updateViewportScreenBounds(editor.getContainer())
    }

    function handleWheel(event: WheelEvent) {
      if (event.ctrlKey) {
        event.preventDefault()
        event.stopPropagation()
        return
      }
      if (hasScrollableAncestor(event.target)) return
      event.stopPropagation()
    }

    const resizeObserver = new ResizeObserver(syncScreenBounds)
    resizeObserver.observe(root)
    root.addEventListener('wheel', handleWheel, { capture: true, passive: false })
    window.addEventListener('scroll', syncScreenBounds, { passive: true })

    return () => {
      resizeObserver.disconnect()
      root.removeEventListener('wheel', handleWheel, { capture: true })
      window.removeEventListener('scroll', syncScreenBounds)
    }
  }, [])

  useEffect(() => {
    const host = getOverlayHost(rootRef.current)
    if (!host) return

    host.style.setProperty('pointer-events', interactive ? 'none' : 'auto', 'important')
    if (interactive) host.setAttribute('data-sketcha-interactive', '')
    else host.removeAttribute('data-sketcha-interactive')

    const editor = editorRef.current
    if (editor) {
      if (interactive) editor.blur()
      else editor.focus()
    }

    return () => {
      host.style.setProperty('pointer-events', 'auto', 'important')
      host.removeAttribute('data-sketcha-interactive')
    }
  }, [interactive])

  useEffect(() => {
    const host = getOverlayHost(rootRef.current)
    if (!host || interactive) return
    const overlayHost = host
    const body = host.ownerDocument.body

    function stopKeyboardEvent(event: KeyboardEvent) {
      if (!event.composedPath().includes(overlayHost)) return
      event.stopPropagation()
    }

    body.addEventListener('keydown', stopKeyboardEvent)
    body.addEventListener('keyup', stopKeyboardEvent)
    return () => {
      body.removeEventListener('keydown', stopKeyboardEvent)
      body.removeEventListener('keyup', stopKeyboardEvent)
    }
  }, [interactive])

  useEffect(() => {
    const shadow = rootRef.current?.getRootNode()
    if (!(shadow instanceof ShadowRoot)) return

    function resetMode() {
      setInteractive(false)
    }

    shadow.addEventListener('sketcha:reset-mode', resetMode)
    return () => shadow.removeEventListener('sketcha:reset-mode', resetMode)
  }, [])

  function handleMount(editor: Editor) {
    editorRef.current = editor
    if (readyCalledRef.current) return
    readyCalledRef.current = true
    setTimeout(() => {
      onReady?.()
    }, 0)
  }

  return (
    <div ref={rootRef} className="sketcha-overlay">
      <button
        type="button"
        className="sketcha-mode-toggle"
        onClick={(event) => {
          event.currentTarget.blur()
          setInteractive((value) => !value)
        }}
        title={interactive ? 'Switch back to sketching' : 'Click through to the page'}
      >
        {interactive ? 'Sketch' : 'Interact'}
      </button>
      <Tldraw
        licenseKey={licenseKey}
        assetUrls={assetUrls}
        options={tldrawOptions}
        components={{ Background: TransparentBackground }}
        onMount={handleMount}
      />
    </div>
  )
}
