(() => {
  if (globalThis.__sketchaContentScript) return
  globalThis.__sketchaContentScript = true

  const HOST_ID = 'sketcha-overlay-host'
  let host = null
  let shadowRoot = null
  let ready = false
  let visible = false
  let resizeObserver = null
  let domObserver = null
  let bodyObserver = null
  let observedBody = null

  function syncHostBounds() {
    if (!host || !host.isConnected) return
    host.style.setProperty('width', '0px', 'important')
    host.style.setProperty('height', '0px', 'important')
    const rect = host.getBoundingClientRect()
    const left = (parseFloat(host.style.left) || 0) - (rect.left + window.scrollX)
    const top = (parseFloat(host.style.top) || 0) - (rect.top + window.scrollY)
    host.style.setProperty('left', `${left}px`, 'important')
    host.style.setProperty('top', `${top}px`, 'important')
    const width = Math.max(
      document.documentElement.clientWidth,
      document.documentElement.scrollWidth,
      document.body?.scrollWidth ?? 0
    )
    host.style.setProperty('width', `${width}px`, 'important')
    const height = Math.max(
      window.innerHeight,
      document.documentElement.scrollHeight,
      document.body?.scrollHeight ?? 0
    )
    host.style.setProperty('height', `${height}px`, 'important')
  }

  function ensureHostAttached() {
    if (!host) return false
    const body = document.body
    if (!body || body.contains(host)) return false
    body.appendChild(host)
    return true
  }

  function observePageSize() {
    observedBody = document.body
    if (typeof ResizeObserver === 'undefined') return
    resizeObserver?.disconnect()
    resizeObserver = new ResizeObserver(syncHostBounds)
    resizeObserver.observe(document.documentElement)
    if (document.body) resizeObserver.observe(document.body)
  }

  function observeBodyChildren() {
    if (!bodyObserver) return
    bodyObserver.disconnect()
    if (document.body) bodyObserver.observe(document.body, { childList: true })
  }

  function handleDomChange() {
    const reattached = ensureHostAttached()
    const bodyChanged = Boolean(document.body) && observedBody !== document.body
    if (bodyChanged) {
      observePageSize()
      observeBodyChildren()
    }
    if (reattached || bodyChanged) syncHostBounds()
  }

  function handlePageHide() {
    resizeObserver?.disconnect()
    domObserver?.disconnect()
    bodyObserver?.disconnect()
  }

  function handlePageShow(event) {
    if (!event.persisted) return
    ensureHostAttached()
    observePageSize()
    domObserver?.observe(document.documentElement, { childList: true })
    observeBodyChildren()
    syncHostBounds()
  }

  function observePageHeight() {
    window.addEventListener('resize', syncHostBounds, { passive: true })
    window.addEventListener('load', syncHostBounds)
    window.addEventListener('pagehide', handlePageHide)
    window.addEventListener('pageshow', handlePageShow)
    observePageSize()
    domObserver = new MutationObserver(handleDomChange)
    domObserver.observe(document.documentElement, { childList: true })
    bodyObserver = new MutationObserver(handleDomChange)
    observeBodyChildren()
  }

  function createOverlay() {
    host = document.createElement('div')
    host.id = HOST_ID

    const hostStyles = {
      all: 'initial',
      position: 'absolute',
      top: '0',
      left: '0',
      width: '100%',
      height: '0px',
      'min-width': '0',
      'min-height': '0',
      'max-width': 'none',
      'max-height': 'none',
      'z-index': '2147483647',
      display: 'none',
      margin: '0',
      padding: '0',
      border: '0',
      background: 'transparent',
      'pointer-events': 'auto',
      visibility: 'visible',
      opacity: '1',
      transform: 'none',
      transition: 'none',
      animation: 'none',
    }
    for (const [property, value] of Object.entries(hostStyles)) {
      host.style.setProperty(property, value, 'important')
    }

    document.body.appendChild(host)
    shadowRoot = host.attachShadow({ mode: 'open' })
    syncHostBounds()
    observePageHeight()

    globalThis.SketchaOverlay.mount(shadowRoot, () => {
      ready = true
      if (visible) revealOverlay()
      else syncHostBounds()
    })
  }

  function revealOverlay() {
    if (!host) return
    ensureHostAttached()
    host.style.setProperty('display', 'block', 'important')
    shadowRoot?.dispatchEvent(new CustomEvent('sketcha:reset-mode'))
    syncHostBounds()
    shadowRoot?.querySelector('.tl-container')?.focus({ preventScroll: true })
  }

  function showOverlay() {
    visible = true
    if (!host) {
      createOverlay()
      return
    }
    ensureHostAttached()
    if (ready) revealOverlay()
  }

  function hideOverlay() {
    visible = false
    host?.style.setProperty('display', 'none', 'important')
  }

  function toggleOverlay() {
    if (visible) hideOverlay()
    else showOverlay()
    return visible
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    switch (message?.type) {
      case 'sketcha:ping':
        sendResponse({ ok: true })
        break
      case 'sketcha:get-state':
        sendResponse({ active: visible })
        break
      case 'sketcha:toggle':
        sendResponse({ active: toggleOverlay() })
        break
    }
  })
})()
