# imgyank

Chrome extension that yanks all `<img>` elements on the active tab into a folder under Downloads. CSS backgrounds and canvas output are not included.

## Use

1. Open the extension popup.
2. Set the save folder under Downloads (default: `imgyank`; nested paths are supported). The setting is saved to Chrome sync storage.
3. Click **yank!**.

Files are named `NNNN-<original-name>` (for example, `0001-photo.jpg`), and data URLs use `image-<n>`. Chrome automatically uniquifies filename conflicts.

## Build

```bash
bun install
bun run build # copies src/ → out/ (gitignored)
```

Load `out/` unpacked via chrome://extensions → Developer mode → "Load unpacked".

The extension requests `downloads`, `storage`, and `activeTab` permissions, plus access to all sites. Restricted pages such as `chrome://` cannot be read; if the popup cannot read the page, reload the tab and try again.
