# @dragomano/chess-board

Chess game against Stockfish AI. Built with Svelte 5, framework-agnostic output.

## Install

```bash
pnpm install @dragomano/chess-board
```

## Usage

```js
import { mount } from '@dragomano/chess-board';
import '@dragomano/chess-board/style.css';

const game = mount(document.getElementById('board'), {
  id: 'board1',
  engineUrl: '/assets/stockfish/stockfish-19-lite-single.js',
  assetsUrl: '/assets/',
  locale: 'en',
});

// Change the language and the depth of the next search, or remove the game.
game.$set({ locale: 'ru', depth: 6 });
await game.destroy();
```

### Options

| Option | Type | Default | Description |
|---|---|---|---|
| `id` | `string` or `number` | required | Unique board instance ID |
| `engineUrl` | `string` | required | URL to Stockfish JS worker |
| `assetsUrl` | `string` | required | Base URL with a trailing slash for the pieces and markers SVGs |
| `assetsCache` | `boolean` | `false` | Cache SVG sprites in the document when all boards use the same sprites |
| `boardStyle` | `string` | `'default'` | Board style: `'default'`, `'green'`, `'blue'`, `'chess-club'` |
| `pieceStyle` | `string` | `'standard'` | Piece style: `'standard'`, `'staunty'` |
| `borderType` | `string` | `'frame'` | Border: `'thin'`, `'frame'`, `'none'` |
| `markerType` | `string` | `'frame'` | Marker type (see cm-chessboard docs) |
| `skillLevel` | `number` | `10` | Stockfish skill level (0–20) |
| `depth` | `number` | `10` | Search depth in plies (1–25) |
| `locale` | `string` | `'en'` | Language code |
| `translations` | `Record<string,string>` | — | Custom translations |

### Built-in locales

Available: `en`, `ru`, `de`, `fr`, `es`, `es-419`, `it`, `pt`, `nl`, `pl`, `uk`, `sv`, `da`, `nb`, `cs`, `sl`, `el`, `tr`, `ar`.

### Static assets

Serve the contents of `dist/assets/` from the same origin as the page. Keep `standard.svg`, `staunty.svg`, and `markers.svg` directly under `assetsUrl`. Serve the Stockfish JavaScript and WASM files from the same directory with the WASM MIME type `application/wasm`.
