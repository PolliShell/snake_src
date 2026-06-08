'use strict';

// ─── Grid & Layout ────────────────────────────────────────────────────────────

const CONFIG = {
  grid: { cols: 20, rows: 20, cell: 30 },
  layout: { pad: 20, guiWidth: 220 },
  game: { baseSpeed: 185, minSpeed: 55, speedFactor: 0.9 },
};

CONFIG.layout.fieldW = CONFIG.grid.cols * CONFIG.grid.cell;
CONFIG.layout.fieldH = CONFIG.grid.rows * CONFIG.grid.cell;
CONFIG.layout.totalW = CONFIG.layout.fieldW + CONFIG.layout.pad * 3 + CONFIG.layout.guiWidth;
CONFIG.layout.totalH = CONFIG.layout.fieldH + CONFIG.layout.pad * 2;

// ─── Colour Palette ───────────────────────────────────────────────────────────

const PALETTE = {
  bg:          0x080c14,
  fieldBg:     0x060a14,
  gridLine:    0x0c1220,
  fieldGlow:   0x0ea5e9,

  snakeHead:   0x00f5d4,
  snakeBody:   0x06b6d4,
  snakeMid:    0x0e7490,
  snakeTail:   0x0c3d52,
  snakeGlow:   0x00f5d4,

  food:        0x4ade80,
  foodGlow:    0x86efac,
  food2:       0xf97316,
  food2Glow:   0xfdba74,

  wall:        0x7c3aed,
  wallInner:   0x4c1d95,
  wallGlow:    0xa78bfa,

  guiBg:       0x080e1a,
  guiBorder:   0x162d4a,
  panel:       0x0b1626,
  panelBorder: 0x162d4a,

  accent:      0x00f5d4,
  accentDim:   0x0891b2,
  text:        0xe2e8f0,
  textDim:     0x3a5070,

  btnPlay:     0x0ea5e9,
  btnPlayHov:  0x38bdf8,
  btnMenu:     0x162d4a,
  btnMenuHov:  0x1e3f66,

  dead:        0xff2244,
  speedBar:    0xf43f5e,
  cornerBracket: 0x00f5d4,
};

// ─── Directions ───────────────────────────────────────────────────────────────

const DIRECTIONS = {
  UP:    { x:  0, y: -1 },
  DOWN:  { x:  0, y:  1 },
  LEFT:  { x: -1, y:  0 },
  RIGHT: { x:  1, y:  0 },
};

const OPPOSITE = { UP: 'DOWN', DOWN: 'UP', LEFT: 'RIGHT', RIGHT: 'LEFT' };

// ─── Game Modes ───────────────────────────────────────────────────────────────

const MODES = [
  { name: 'Classic',  icon: '◆', color: 0x0ea5e9 },
  { name: 'God Mode', icon: '∞', color: 0xa855f7 },
  { name: 'Walls',    icon: '▦', color: 0x7c3aed },
  { name: 'Portal',   icon: '⬡', color: 0xf97316 },
  { name: 'Speed',    icon: '▲', color: 0xf43f5e },
];
