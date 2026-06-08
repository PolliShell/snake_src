'use strict';

/**
 * Snake entity — pure game logic, zero rendering.
 *
 * Responsibilities:
 *   - Maintain body segments
 *   - Queue and apply direction changes (no reversals allowed)
 *   - Advance one step per tick (with optional wall-wrap)
 *   - Report out-of-bounds and self-collision
 */
class Snake {
  /**
   * @param {number} cols  Grid width
   * @param {number} rows  Grid height
   */
  constructor(cols, rows) {
    this.cols = cols;
    this.rows = rows;
    this.reset();
  }

  /** Place snake in the centre of the grid, pointing right. */
  reset() {
    const cx = Math.floor(this.cols / 2);
    const cy = Math.floor(this.rows / 2);

    this.body      = [{ x: cx, y: cy }, { x: cx - 1, y: cy }, { x: cx - 2, y: cy }];
    this.dir       = DIRECTIONS.RIGHT;
    this.nextDir   = DIRECTIONS.RIGHT;
    this.growQueue = 0;
  }

  /**
   * Queue a direction change.
   * Silently ignores attempts to reverse into the current direction.
   * @param {{ x: number, y: number }} dir
   */
  queueDir(dir) {
    const next = Object.keys(DIRECTIONS).find(k => DIRECTIONS[k] === dir);
    const curr = Object.keys(DIRECTIONS).find(k => DIRECTIONS[k] === this.dir);
    if (next && OPPOSITE[next] !== curr) this.nextDir = dir;
  }

  /**
   * Advance one step.
   * @param {boolean} wrap  Whether to wrap around grid edges (God Mode).
   * @returns {{ x: number, y: number }}  New head position.
   */
  step(wrap = false) {
    this.dir = this.nextDir;

    let nx = this.head.x + this.dir.x;
    let ny = this.head.y + this.dir.y;

    if (wrap) {
      nx = ((nx % this.cols) + this.cols) % this.cols;
      ny = ((ny % this.rows) + this.rows) % this.rows;
    }

    this.body.unshift({ x: nx, y: ny });

    if (this.growQueue > 0) this.growQueue--;
    else this.body.pop();

    return this.head;
  }

  /**
   * Schedule growth by n segments (applied over the next n ticks).
   * @param {number} n
   */
  grow(n = 1) { this.growQueue += n; }

  /** @returns {{ x: number, y: number }} */
  get head() { return this.body[0]; }

  /** @returns {boolean} */
  isOutOfBounds() {
    return this.head.x < 0 || this.head.x >= this.cols
        || this.head.y < 0 || this.head.y >= this.rows;
  }

  /** @returns {boolean} */
  isSelfColliding() {
    return this.body.slice(1).some(s => s.x === this.head.x && s.y === this.head.y);
  }
}
