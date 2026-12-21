import { getOverlayState, toggleOverlay } from './lib/sketcha.js'

const ICON_PATHS = {
  inactive: {
    16: 'icons/icon16.png',
    32: 'icons/icon32.png',
    48: 'icons/icon48.png',
    128: 'icons/icon128.png',
  },
  active: {
    16: 'icons/icon-active16.png',
    32: 'icons/icon-active32.png',
    48: 'icons/icon-active48.png',
    128: 'icons/icon-active128.png',
  },
}

async function setActionState(tabId, active) {
  await chrome.action.setIcon({ tabId, path: active ? ICON_PATHS.active : ICON_PATHS.inactive })
  await chrome.action.setTitle({
    tabId,
    title: active ? 'Sketcha: stop drawing' : 'Sketcha: start drawing',
  })
}

async function syncActionState(tabId) {
  let active = false
  try {
    const state = await getOverlayState(tabId)
    active = Boolean(state?.active)
  } catch {
    active = false
  }
  await setActionState(tabId, active).catch(() => {})
}

async function toggleForTab(tabId) {
  try {
    const state = await toggleOverlay(tabId)
    await setActionState(tabId, Boolean(state?.active))
  } catch (error) {
    console.warn('Sketcha: cannot toggle the overlay on this page.', error)
    await setActionState(tabId, false).catch(() => {})
  }
}

chrome.action.onClicked.addListener((tab) => {
  if (tab.id) toggleForTab(tab.id)
})

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== 'toggle-overlay') return

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  if (!tab?.id) return
  await toggleForTab(tab.id)
})

chrome.tabs.onActivated.addListener(({ tabId }) => {
  syncActionState(tabId)
})

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.status === 'loading' || changeInfo.status === 'complete' || changeInfo.url) {
    syncActionState(tabId)
  }
})

chrome.runtime.onMessage.addListener((message, sender) => {
  if (message?.type !== 'sketcha:state-changed') return
  const tabId = sender.tab?.id
  if (tabId === undefined) return
  setActionState(tabId, Boolean(message.active)).catch(() => {})
})
