# logseq-image-quick-width

A [Logseq](https://logseq.com) plugin for quickly resizing images.

## Features

**Hover over any image** to reveal three width buttons in the bottom-left corner. Click a button to instantly set `{:width NNN}` on that image block.

![Hover buttons screenshot](screenshot.png)

The `{:width NNN}` attribute is written inline immediately after the image markdown, preserving surrounding text and newlines.

**Context menu backup** — right-clicking any block also exposes "Image: Set width NNNpx" items. These work identically to the hover buttons and are useful if the hover overlay is not accessible.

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
| Button 1 width | 400 px | Width applied by the first hover button and context menu item |
| Button 2 width | 600 px | Width applied by the second hover button and context menu item |
| Button 3 width | 800 px | Width applied by the third hover button and context menu item |

## Development

```bash
npm install
npm run build   # one-shot build
npm run dev     # watch mode
```

On NixOS, prefix with `nix-shell -p nodejs --run "..."`.

After rebuilding, click the reload icon on the plugin card in Logseq.

> **Note:** Only works with file-based Logseq graphs (`"unsupportedGraphType": "db"`).
