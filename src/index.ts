import { mount as svelteMount, unmount as svelteUnmount } from 'svelte';
import App from './App.svelte';

export { getMessage } from './locales.js';

export interface ChessBoardOptions {
  id: string | number;
  engineUrl: string;
  assetsUrl: string;
  assetsCache?: boolean;
  boardStyle?: string;
  pieceStyle?: string;
  borderType?: string;
  markerType?: string;
  skillLevel?: number;
  depth?: number;
  locale?: string;
  translations?: Record<string, string>;
}

export interface ChessBoardInstance {
  destroy: () => Promise<void>;
  $set: (props: Record<string, unknown>) => void;
}

export function mount(
  target: HTMLElement,
  options: ChessBoardOptions
): ChessBoardInstance {
  const app = svelteMount(App, {
    target,
    props: options,
  });

  return {
    destroy: () => svelteUnmount(app),
    $set: (props) => {
      if (typeof props.locale === 'string') {
        app.setLocale(props.locale);
      }
      if (typeof props.depth === 'number') {
        app.setDepth(props.depth);
      }
    },
  };
}
