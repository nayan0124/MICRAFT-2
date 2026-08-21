// Service Worker — Micraft Live Preview Extension
// Opens the side panel when the user clicks the extension action icon.

chrome.action.onClicked.addListener(async (tab) => {
  await chrome.sidePanel.open({ windowId: tab.windowId });
});

// Persist the last URL so the panel can restore it on re-open
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  (async () => {
    if (message.type === 'SAVE_URL') {
      await chrome.storage.local.set({ lastUrl: message.url });
      sendResponse({ ok: true });
    } else if (message.type === 'GET_URL') {
      const { lastUrl = 'http://localhost:3000' } = await chrome.storage.local.get('lastUrl');
      sendResponse({ url: lastUrl });
    }
  })();
  return true; // keep the message channel open for async sendResponse
});
