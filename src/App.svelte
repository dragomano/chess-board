<script lang="ts">
  import { onMount } from 'svelte';
  import { Chess } from 'chess.js';
  import type { Square } from 'chess.js';
  import { INPUT_EVENT_TYPE, COLOR, BORDER_TYPE, Chessboard } from 'cm-chessboard/src/Chessboard';
  import { MARKER_TYPE, Markers } from 'cm-chessboard/src/extensions/markers/Markers';
  import type { ChessBoardOptions } from './index';
  import 'cm-chessboard/assets/chessboard.css';
  import 'cm-chessboard/assets/extensions/markers/markers.css';
  import { getMessage } from './locales';
  import type en from '../locales/en.json';

  type InputEventType = (typeof INPUT_EVENT_TYPE)[keyof typeof INPUT_EVENT_TYPE];

  interface MoveInputEvent {
    type: InputEventType;
    chessboard?: Chessboard;
    square?: Square;
    squareFrom?: Square;
    squareTo?: Square;
    legalMove?: boolean;
  }

  let {
    id,
    engineUrl,
    assetsUrl,
    assetsCache = false,
    boardStyle = 'default',
    pieceStyle = 'standard',
    borderType = 'frame',
    markerType = 'frame',
    skillLevel = 10,
    depth: initialDepth = 10,
    locale: initialLocale = 'en',
    translations,
  }: ChessBoardOptions = $props();

  /* svelte-ignore state_referenced_locally */
  let locale = $state(initialLocale);
  /* svelte-ignore state_referenced_locally */
  let depth = $state(initialDepth);

  export function setLocale(newLocale: string): void {
    locale = newLocale;
  }

  export function setDepth(newDepth: number): void {
    if (Number.isInteger(newDepth) && newDepth >= 1 && newDepth <= 25) {
      depth = newDepth;
    }
  }

  function t(key: keyof typeof en): string {
    return translations?.[key] ?? getMessage(locale, key);
  }

  let boardEl = $state<HTMLDivElement>();
  let game = $state<Chess | null>(null);
  let board = $state<InstanceType<typeof Chessboard> | null>(null);
  let stockfish = $state<Worker | null>(null);
  let isThinking = $state(false);
  let playerColor = $state(COLOR.white);
  let computerColor = $state(COLOR.black);
  let status = $state<keyof typeof en>();
  let statusDetail = $state<keyof typeof en>();
  let moveTimer: ReturnType<typeof setTimeout>;

  onMount(() => {
    startGame();

    return () => {
      clearTimeout(moveTimer);
      stockfish?.terminate();
      board?.destroy();
    };
  });

  function startGame() {
    if (!boardEl) return;

    clearTimeout(moveTimer);
    if (isThinking) {
      stockfish?.terminate();
      stockfish = null;
    }

    game = new Chess();
    isThinking = false;

    playerColor = Math.random() < 0.5 ? COLOR.white : COLOR.black;
    computerColor = playerColor === COLOR.white ? COLOR.black : COLOR.white;

    board?.destroy();

    board = new Chessboard(boardEl, {
      position: game.fen(),
      orientation: playerColor,
      assetsUrl,
      assetsCache,
      style: {
        cssClass: boardStyle,
        showCoordinates: true,
        borderType: BORDER_TYPE[borderType],
        pieces: { file: `${pieceStyle}.svg` },
        animationDuration: 300
      },
      extensions: [
        { class: Markers, props: { autoMarkers: MARKER_TYPE[markerType], sprite: 'markers.svg' } }
      ]
    });

    board.enableMoveInput(handleMoveInput, playerColor);

    updateStatus();

    if (!stockfish) {
      initStockfish();
    }

    if (computerColor === COLOR.white) {
      moveTimer = setTimeout(makeComputerMove, 1000);
    }
  }

  function handleMoveInput(event: MoveInputEvent) {
    if (isThinking || !game || !board) return false;

    const currentBoard = event.chessboard || board;

    switch (event.type) {
      case INPUT_EVENT_TYPE.moveInputStarted:
        if (!event.square) return false;
        if (game.isGameOver() || game.turn() !== playerColor) return false;

        const piece = game.get(event.square);

        if (!piece || piece.color !== playerColor) return false;

        const moves = game.moves({
          square: event.square,
          verbose: true
        });

        if (currentBoard.addLegalMovesMarkers) {
          currentBoard.addLegalMovesMarkers(moves);
        }

        return moves.length > 0;

      case INPUT_EVENT_TYPE.validateMoveInput:
        if (!event.squareFrom || !event.squareTo) return false;

        const possibleMoves = game.moves({
          square: event.squareFrom,
          verbose: true
        });

        const isValidMove = possibleMoves.some((move) => move.to === event.squareTo);

        if (!isValidMove) {
          return false;
        }

        game.move({
          from: event.squareFrom,
          to: event.squareTo,
          promotion: 'q'
        });

        return true;

      case INPUT_EVENT_TYPE.moveInputFinished:
      case INPUT_EVENT_TYPE.moveInputCanceled:
        currentBoard.removeLegalMovesMarkers?.();

        if (event.type === INPUT_EVENT_TYPE.moveInputFinished && event.legalMove) {
          currentBoard.setPosition(game.fen());
          updateStatus();

          if (!game.isGameOver() && game.turn() === computerColor) {
            moveTimer = setTimeout(makeComputerMove, 500);
          }
        }

        return true;

      default:
        return true;
    }
  }

  function initStockfish() {
    stockfish = new Worker(engineUrl);

    stockfish.postMessage('uci');
    stockfish.postMessage('setoption name Skill Level value ' + skillLevel);

    stockfish.onmessage = (msg: MessageEvent) => {
      const text = msg.data;

      if (typeof text !== 'string') return;

      if (text.startsWith('bestmove ')) {
        const bestMove = text.split(' ')[1];
        const currentGame = game;
        const currentBoard = board;

        if (
          bestMove &&
          bestMove !== '(none)' && bestMove !== 'null' &&
          currentGame &&
          currentBoard &&
          !currentGame.isGameOver() &&
          isThinking &&
          currentGame.turn() === computerColor
        ) {
          currentGame.move(bestMove);
          currentBoard.setPosition(currentGame.fen(), true);
        }

        isThinking = false;
        updateStatus();
      }

      if (text.includes('error') || text.includes('unknown')) {
        isThinking = false;
        updateStatus();
        console.error('Stockfish error:', text);
      }
    };

    stockfish.onerror = () => {
      isThinking = false;
      updateStatus();
    };
  }

  function makeComputerMove() {
    const currentGame = game;
    const currentStockfish = stockfish;

    if (!currentGame || !currentStockfish) return;

    if (currentGame.isGameOver() || isThinking || currentGame.turn() !== computerColor) return;

    isThinking = true;

    currentStockfish.postMessage(`position fen ${currentGame.fen()}`);
    currentStockfish.postMessage(`go depth ${depth}`);
  }

  function updateStatus() {
    const currentGame = game;

    if (!currentGame) return;

    statusDetail = undefined;
    if (currentGame.isGameOver()) {
      if (currentGame.isCheckmate()) {
        status = 'checkmate';
        statusDetail = currentGame.turn() === COLOR.white ? 'black_won' : 'white_won';
      } else if (currentGame.isDraw()) {
        status = 'game_draw';
      } else {
        status = 'game_over';
      }
    } else {
      status = currentGame.turn() === COLOR.white ? 'white_turn' : 'black_turn';
      if (currentGame.isCheck()) statusDetail = 'check';
    }
  }
</script>

<div data-chess-board={id} class="chess_board_container">
  <div bind:this={boardEl} class="board"></div>
  <div class="status">
    {#if isThinking}
      {t('thinking')}
    {:else if status}
      {t(status)}{statusDetail ? ` ${t(statusDetail)}` : ''}
    {/if}
  </div>
  <button class="button" onclick={startGame}>{t('new_game')}</button>
  <div class="info">
    <p>{t(playerColor === COLOR.white ? 'player_white' : 'player_black')}</p>
  </div>
</div>

<style lang="scss">
  .chess_board_container {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin: 20px;

    .board {
      width: 90%;
      margin: 20px;
      border: 1px solid #333;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    }

    .status {
      margin-top: 20px;
      font-size: 1.2em;
      font-weight: bold;
      color: #333;
    }

    button {
      margin-top: 10px;
      padding: 5px 10px;
      height: auto !important;
      font-size: 1em;
      cursor: pointer;
      background: #4caf50;
      color: white;
      border: none;
      border-radius: 4px;
    }

    button:hover {
      background: #45a049;
    }

    .info {
      margin-top: 15px;
      font-size: 0.9em;
      color: #666;
      text-align: center;
    }
  }
</style>
