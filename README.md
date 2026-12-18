# imgyank

Chrome extension that yanks all images loaded on the active tab into a folder under Downloads.

## Build

```bash
bun install
bun run build # copies src/ → out/ (gitignored)
```

Load `out/` unpacked via chrome://extensions → Developer mode → "Load unpacked".