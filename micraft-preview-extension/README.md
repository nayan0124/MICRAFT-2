# Micraft Live Preview — Chrome Extension

A floating **side-panel live preview** for the Micraft Lead Intelligence Platform.
Click the extension icon to instantly preview any page of your running dev server — right alongside your VS Code or browser.

---

## Features

| Feature | Description |
|---|---|
| 🖥️ **Live iframe preview** | Embeds `localhost:3000` directly in the Chrome side panel |
| 🔗 **Quick-nav pills** | One-click to Dashboard, Discovery, Pipeline, Analytics, Login |
| 📱 **Device width toggle** | Switch between Desktop (full), Tablet (768px), Mobile (390px) |
| 🔄 **Auto-reconnect** | Pings the dev server every 5s; reloads automatically when it comes back online |
| 💾 **Remembers last URL** | Restores your last viewed path when you re-open the panel |
| ⌨️ **Keyboard shortcuts** | `Ctrl+R` = Refresh · `Ctrl+L` = Focus URL bar |
| 🎨 **Warm 3D Glass UI** | Matches the Micraft frontend design system (Rust, Rose, Sage, Amber) |

---

## Installation (Developer Mode)

1. **Start your dev server** first:
   ```bash
   cd "MICRAFT 2/frontend"
   npm run dev
   ```

2. Open Chrome and go to **`chrome://extensions`**

3. Enable **Developer mode** (top-right toggle)

4. Click **"Load unpacked"**

5. Select this folder:
   ```
   C:\Users\hp\OneDrive\Documents\MICRAFT 2\micraft-preview-extension
   ```

6. Click the **Micraft "M" icon** in your Chrome toolbar to open the side panel

---

## File Structure

```
micraft-preview-extension/
├── manifest.json          # Extension manifest (MV3)
├── background.js          # Service worker — opens panel on click, stores URL
├── icons/
│   ├── icon-16.png        # Toolbar icon
│   ├── icon-48.png        # Extensions page icon
│   └── icon-128.png       # Chrome Web Store icon
├── sidepanel/
│   ├── panel.html         # Side panel markup
│   ├── panel.css          # Warm 3D Glass styles
│   └── panel.js           # Panel logic (navigation, ping, device modes)
├── create-icons.js        # Node script to regenerate PNG icons
└── generate-icons.html    # Browser-based icon preview/download tool
```

---

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl + R` | Refresh preview |
| `Ctrl + L` | Focus URL path input |
| `Enter` (in URL input) | Navigate to path |

---

## Permissions Used

| Permission | Why |
|---|---|
| `sidePanel` | To open the preview in Chrome's side panel |
| `storage` | To remember the last URL path you were viewing |
| `tabs` | To open pages in a new tab via the "Open in browser" button |
| `host_permissions: localhost/*` | To fetch and embed `localhost:3000` pages in the iframe |
