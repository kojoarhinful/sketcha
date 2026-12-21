import { useEffect, useRef } from 'react'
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
    const style = getComputedStyle(element)
    const scrollsVertically =
      /(auto|scroll)/.test(style.overflowY) && element.scrollHeight > element.clientHeight
    const scrollsHorizontally =
      /(auto|scroll)/.test(style.overflowX) && element.scrollWidth > element.clientWidth
    if (scrollsVertically || scrollsHorizontally) return true
    element = element.parentElement
  }
  return false
}

export default function App({ onReady }: { onReady?: () => void }) {
  const editorRef = useRef<Editor | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)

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

  function handleMount(editor: Editor) {
    editorRef.current = editor
    setTimeout(() => {
      onReady?.()
    }, 0)
  }

  return (
    <div ref={rootRef} className="sketcha-overlay">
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
