'use strict';

/**
 * GameController — the single orchestrator.
 *
 * Owns the game loop, phase transitions, and all cross-cutting
 * wiring between GameState and Renderer.
 *
 * Phases:  'menu'  →  'playing'  →  'dead'  →  'menu'
 */
class GameController {
  /**
   * @param {PIXI.Application} pixiApp
   */
  constructor(pixiApp) {
    this._state      = new GameState();
    this._renderer   = new Renderer(pixiApp);
    this._phase      = 'menu';
    this._pulse      = 0;
    this._lastTick   = 0;
    this._deathAlpha = 0;

    this._wireRendererCallbacks();
    this._setupInput();

    this._renderer.rebuildModeList(this._state.mode);
    this._renderer.rebuildButtons('menu');
    this._renderer.updateSpeedBar(0, false);

    pixiApp.ticker.add(this._loop.bind(this));
  }

  /** Attach renderer UI callbacks to controller actions. */
  _wireRendererCallbacks() {
    this._renderer._onModeSelect = i => {
      this._state.mode = i;
      this._renderer.rebuildModeList(i);
    };
    this._renderer._onPlay = () => this._startGame();
    this._renderer._onMenu = () => this._goMenu();
    this._renderer._onExit = () => {
      if (confirm('Exit game?')) window.close();
    };
  }

  /** Map keyboard arrows to snake direction queuing. */
  _setupInput() {
    const keyMap = {
      ArrowUp:    DIRECTIONS.UP,
      ArrowDown:  DIRECTIONS.DOWN,
      ArrowLeft:  DIRECTIONS.LEFT,
      ArrowRight: DIRECTIONS.RIGHT,
    };

    window.addEventListener('keydown', e => {
      if (this._phase !== 'playing') return;
      const dir = keyMap[e.key];
      if (dir) { e.preventDefault(); this._state.snake.queueDir(dir); }
    });
  }

  _startGame() {
    this._state.start();
    this._state.onEat = (pos, idx) => {
      this._renderer.emitEatParticles(pos.x, pos.y, idx);
    };

    this._phase      = 'playing';
    this._lastTick   = performance.now();
    this._deathAlpha = 0;

    this._renderer.hideModeList();
    this._renderer.rebuildButtons('playing');
  }

  _goMenu() {
    this._phase = 'menu';
    this._renderer.rebuildModeList(this._state.mode);
    this._renderer.rebuildButtons('menu');
  }

  _handleDeath() {
    this._phase = 'dead';
    this._renderer.showDeathScreen(this._state.score);
    this._renderer.rebuildButtons('dead');
    this._renderer.hideModeList();
    const { x, y } = this._state.snake.head;
    this._renderer.emitDeathParticles(x, y);
  }

  _loop() {
    this._pulse = (this._pulse + 0.06) % (Math.PI * 2);
    const pulse = 0.5 + 0.5 * Math.sin(this._pulse);

    if (this._phase === 'playing') {
      const now = performance.now();
      if (now - this._lastTick >= this._state.speed) {
        this._lastTick = now;
        const result = this._state.tick();
        if (result === 'dead') this._handleDeath();
      }
    }

    if (this._phase === 'dead') {
      this._deathAlpha = Math.min(0.65, this._deathAlpha + 0.04);
    }

    const isSpeedMode  = this._state.mode === 4;
    const speedRatio   = isSpeedMode
      ? 1 - (this._state.speed - CONFIG.game.minSpeed) / (CONFIG.game.baseSpeed - CONFIG.game.minSpeed)
      : 0;

    this._renderer.updateSpeedBar(speedRatio, isSpeedMode);

    this._renderer.drawFrame({
      snake:     this._state.snake,
      food:      this._state.food,
      walls:     this._state.walls,
      score:     this._state.score,
      bestScore: this._state.bestScore,
      phase:     this._phase,
    }, pulse, this._deathAlpha);
  }
}
