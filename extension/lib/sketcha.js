export async function isContentScriptLoaded(tabId) {
  try {
    await chrome.tabs.sendMessage(tabId, { type: 'sketcha:ping' })
    return true
  } catch {
    return false
  }
}

export async function ensureContentScript(tabId) {
  if (await isContentScriptLoaded(tabId)) return
  await chrome.scripting.executeScript({
    target: { tabId },
    files: ['overlay/overlay.js', 'content.js'],
  })
}

export async function toggleOverlay(tabId) {
  await ensureContentScript(tabId)
  return chrome.tabs.sendMessage(tabId, { type: 'sketcha:toggle' })
}

export async function getOverlayState(tabId) {
  if (!(await isContentScriptLoaded(tabId))) return { active: false }
  return chrome.tabs.sendMessage(tabId, { type: 'sketcha:get-state' })
}
