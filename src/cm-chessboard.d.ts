declare module 'cm-chessboard/src/Chessboard' {
  export const INPUT_EVENT_TYPE: Record<string, string>;
  export const COLOR: Record<string, string>;
  export const BORDER_TYPE: Record<string, string>;

  export class Chessboard {
    constructor(element: HTMLElement, options?: any);
    destroy(): void;
    setPosition(fen: string, animated?: boolean): void;
    enableMoveInput(callback: any, color: string): void;
    addLegalMovesMarkers?(moves: import('chess.js').Move[]): void;
    removeLegalMovesMarkers?(): void;
  }
}

declare module 'cm-chessboard/src/extensions/markers/Markers' {
  export const MARKER_TYPE: Record<string, string>;
  export class Markers {}
}
