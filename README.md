# logseq-image-quick-width

A [Logseq](https://logseq.com) plugin for quickly resizing images.

## Features

**Right-click any block containing an image** to set its width to one of three configurable values (default: 400 / 600 / 800 px). The `{:width NNN}` attribute is written inline immediately after the image markdown, preserving surrounding text and newlines.

**Command palette: "Image Quick Width: Remove height attributes on current page"** — scans the currently open page and strips `:height` from image attribute blocks, leaving only `:width`. Useful after drag-resizing images in Logseq, which adds both `:width` and `:height`.

## Installation

Load as an unpacked plugin:

1. Enable Developer mode: Logseq Settings → Developer mode → ON
2. Open plugin manager: `t p`
3. Click **Load unpacked plugin** → select this directory

## Configuration

Plugin settings (accessible via the plugin card in `t p`):

| Setting | Default | Description |
|---|---|---|
| Button 1 width | 400 px | Width applied by the first context menu item |
| Button 2 width | 600 px | Width applied by the second context menu item |
| Button 3 width | 800 px | Width applied by the third context menu item |

## Development

```bash
npm install
npm run build   # one-shot build
npm run dev     # watch mode
```

On NixOS, prefix with `nix-shell -p nodejs --run "..."`.

After rebuilding, click the reload icon on the plugin card in Logseq.

> **Note:** Only works with file-based Logseq graphs (`"unsupportedGraphType": "db"`).
