import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { viteStaticCopy } from 'vite-plugin-static-copy';

const stockfishWorkerPath = 'assets/stockfish/stockfish-19-lite-single.js';
const instantiateStreamingCall = 'WebAssembly.instantiateStreaming(t,e)';
const instantiateCall =
  't.arrayBuffer().then(function(t){return WebAssembly.instantiate(t,e);})';

function patchStockfishWasm(source: string): string {
  if (source.includes(instantiateCall)) return source;
  if (!source.includes(instantiateStreamingCall)) {
    throw new Error('Could not patch Stockfish WebAssembly instantiation.');
  }

  return source.replace(instantiateStreamingCall, instantiateCall);
}

// `instantiateStreaming` requires `Content-Type: application/wasm`. Reading the
// bytes explicitly also works on static hosts that cannot customize responses.
function stockfishWasmMimeFallback(): Plugin {
  let outputFile = '';

  return {
    name: 'stockfish-wasm-mime-fallback',
    apply: 'build',
    configResolved(config) {
      outputFile = resolve(config.root, config.build.outDir, stockfishWorkerPath);
    },
    async closeBundle() {
      const source = await readFile(outputFile, 'utf8');
      const patchedSource = patchStockfishWasm(source);
      if (patchedSource !== source) await writeFile(outputFile, patchedSource);
    },
  };
}

export default defineConfig({
  plugins: [
    svelte({ emitCss: true }),
    viteStaticCopy({
      targets: [
        {
          src: 'node_modules/cm-chessboard/assets/pieces/standard.svg',
          dest: 'assets',
          rename: { stripBase: 4 },
        },
        {
          src: 'node_modules/cm-chessboard/assets/pieces/staunty.svg',
          dest: 'assets',
          rename: { stripBase: 4 },
        },
        {
          src: 'node_modules/cm-chessboard/assets/extensions/markers/markers.svg',
          dest: 'assets',
          rename: { stripBase: 5 },
        },
        {
          src: 'node_modules/stockfish/bin/stockfish-19-lite-single.js',
          dest: 'assets/stockfish',
          rename: { stripBase: 3 },
        },
        {
          src: 'node_modules/stockfish/bin/stockfish-19-lite-single.wasm',
          dest: 'assets/stockfish',
          rename: { stripBase: 3 },
        },
      ],
    }),
    stockfishWasmMimeFallback(),
  ],
  build: {
    lib: {
      entry: 'src/index.ts',
      name: 'ChessBoard',
      formats: ['es', 'umd'],
      fileName: 'index',
    },
  },
});
