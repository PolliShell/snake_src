'use strict';

const Utils = {
  /**
   * Returns a random grid cell not in the excluded set.
   * @param {number} cols
   * @param {number} rows
   * @param {Set<string>} excluded  — keys in "x,y" format
   * @returns {{ x: number, y: number } | null}
   */
  randomCell(cols, rows, excluded = new Set()) {
    let pos, attempts = 0;
    do {
      pos = {
        x: Math.floor(Math.random() * cols),
        y: Math.floor(Math.random() * rows),
      };
      attempts++;
    } while (excluded.has(`${pos.x},${pos.y}`) && attempts < 500);

    return attempts < 500 ? pos : null;
  },

  /**
   * Builds a Set of "x,y" strings from one or more arrays of {x, y} objects.
   * @param {...Array<{x:number, y:number}>} arrays
   * @returns {Set<string>}
   */
  occupiedSet(...arrays) {
    return new Set(arrays.flat().map(p => `${p.x},${p.y}`));
  },

  /** Linear interpolation. */
  lerp(a, b, t) {
    return a + (b - a) * t;
  },
};
