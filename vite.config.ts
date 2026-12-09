import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { viteStaticCopy } from 'vite-plugin-static-copy';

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
