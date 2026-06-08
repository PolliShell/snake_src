'use strict';

/**
 * GameState — game rules, mode logic, food/wall spawning.
 *
 * Has no knowledge of Pixi or rendering.
 *
 * Public callbacks (set by GameController):
 *   onEat(pos, foodIndex)  — fires when food is consumed
 */
class GameState {
  constructor() {
    const { cols, rows } = CONFIG.grid;

    this.snake     = new Snake(cols, rows);
    this.food      = [];
    this.walls     = [];
    this.score     = 0;
    this.bestScore = 0;
    this.mode      = 0;
    this.speed     = CONFIG.game.baseSpeed;

    /** @type {((pos: {x,y}, foodIndex: number) => void) | null} */
    this.onEat = null;
  }

  /** Reset all mutable state and spawn initial food. */
  start() {
    this.snake.reset();
    this.food  = [];
    this.walls = [];
    this.score = 0;
    this.speed = CONFIG.game.baseSpeed;

    this._spawnFood();
    if (this.mode === 3) this._spawnFood(); // Portal needs two foods
  }

  /**
   * Advance the game by one step.
   * @returns {'ok' | 'dead'}
   */
  tick() {
    const godMode    = this.mode === 1;
    const wallsMode  = this.mode === 2;
    const portalMode = this.mode === 3;
    const speedMode  = this.mode === 4;

    const head = this.snake.step(/* wrap = */ godMode);

    if (!godMode) {
      if (this.snake.isOutOfBounds())   return 'dead';
      if (this.snake.isSelfColliding()) return 'dead';
    }

    if (wallsMode && this.walls.some(w => w.x === head.x && w.y === head.y)) {
      return 'dead';
    }

    if (portalMode) this._handlePortalEat(head);
    else            this._handleNormalEat(head, wallsMode, speedMode);

    if (this.score > this.bestScore) this.bestScore = this.score;
    return 'ok';
  }

  _handleNormalEat(head, wallsMode, speedMode) {
    const idx = this.food.findIndex(f => f.x === head.x && f.y === head.y);
    if (idx === -1) return;

    const eatPos = { x: head.x, y: head.y };
    this.food.splice(idx, 1);
    this.score++;
    this.snake.grow(1);
    this._spawnFood();

    if (wallsMode) this._spawnWall();
    if (speedMode) {
      this.speed = Math.max(
        CONFIG.game.minSpeed,
        this.speed * CONFIG.game.speedFactor,
      );
    }

    this.onEat?.(eatPos, 0);
  }

  _handlePortalEat(head) {
    const idx = this.food.findIndex(f => f.x === head.x && f.y === head.y);
    if (idx === -1) return;

    const eatPos  = { x: head.x, y: head.y };
    const other   = this.food[1 - idx];

    this.snake.body[0] = { x: other.x, y: other.y };
    this.food = [];
    this.score++;
    this.snake.grow(1);
    this._spawnFood();
    this._spawnFood();

    this.onEat?.(eatPos, 1);
  }

  _spawnFood() {
    const occupied = Utils.occupiedSet(this.snake.body, this.walls, this.food);
    const pos = Utils.randomCell(CONFIG.grid.cols, CONFIG.grid.rows, occupied);
    if (pos) this.food.push(pos);
  }

  _spawnWall() {
    const occupied = Utils.occupiedSet(this.snake.body, this.walls, this.food);
    const pos = Utils.randomCell(CONFIG.grid.cols, CONFIG.grid.rows, occupied);
    if (pos) this.walls.push(pos);
  }
}
