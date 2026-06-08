'use strict';

/**
 * Renderer — all Pixi scene construction and per-frame drawing.
 *
 * Has no knowledge of game rules; receives plain data objects to draw.
 *
 * Public callbacks (set by GameController):
 *   _onPlay()
 *   _onMenu()
 *   _onExit()
 *   _onModeSelect(index)
 */
class Renderer {
  /**
   * @param {PIXI.Application} pixiApp
   */
  constructor(pixiApp) {
    this.app       = pixiApp;
    this.particles = null;

    const { pad, fieldW, guiWidth } = CONFIG.layout;

    this.layers = {
      bgGlow: this._addGfx(),
      field:  this._addContainer(pad, pad),
      gui:    this._addContainer(pad * 2 + fieldW, 0),
    };

    this.fieldGfx = {
      bg:      this._addGfxTo(this.layers.field),
      grid:    this._addGfxTo(this.layers.field),
      cells:   this._addGfxTo(this.layers.field),
      overlay: this._addGfxTo(this.layers.field),
    };

    this._buildFieldBg();
    this._buildGrid();
    this._buildBorderGlow();
    this._buildCornerBrackets();
    this._buildOverlayText();

    this.particles = new ParticleSystem(this.layers.field);

    this._buildGui();
  }

  _buildFieldBg() {
    const { fieldW, fieldH }    = CONFIG.layout;
    const { cols, rows, cell }  = CONFIG.grid;
    const g = this.fieldGfx.bg;

    g.beginFill(PALETTE.fieldBg);
    g.drawRect(0, 0, fieldW, fieldH);
    g.endFill();

    g.beginFill(0x1a2e4a, 0.5);
    for (let x = 1; x < cols; x++) {
      for (let y = 1; y < rows; y++) {
        g.drawRect(x * cell - 1, y * cell - 1, 2, 2);
      }
    }
    g.endFill();
  }

  _buildGrid() {
    const { cols, rows, cell } = CONFIG.grid;
    const { fieldW, fieldH }   = CONFIG.layout;
    const g = this.fieldGfx.grid;

    g.lineStyle(0.5, PALETTE.gridLine, 0.8);
    for (let x = 1; x < cols; x++) { g.moveTo(x * cell, 0);     g.lineTo(x * cell, fieldH); }
    for (let y = 1; y < rows; y++) { g.moveTo(0, y * cell);      g.lineTo(fieldW, y * cell); }

    g.lineStyle(1, PALETTE.gridLine, 1.5);
    g.drawRect(0, 0, fieldW, fieldH);
  }

  _buildBorderGlow() {
    const { fieldW, fieldH, pad } = CONFIG.layout;
    const g = this.layers.bgGlow;

    g.lineStyle(1.5, PALETTE.fieldGlow, 0.45);
    g.drawRect(pad - 2,  pad - 2,  fieldW + 4,  fieldH + 4);
    g.lineStyle(1,   PALETTE.fieldGlow, 0.18);
    g.drawRect(pad - 5,  pad - 5,  fieldW + 10, fieldH + 10);
    g.lineStyle(1,   PALETTE.fieldGlow, 0.07);
    g.drawRect(pad - 10, pad - 10, fieldW + 20, fieldH + 20);
  }

  _buildCornerBrackets() {
    const { fieldW, fieldH } = CONFIG.layout;
    const SIZE = 18, THICK = 2;
    const g = this._addGfxTo(this.layers.field);

    g.lineStyle(THICK, PALETTE.cornerBracket, 0.7);

    const corners = [
      [0,      0,      1,  1],
      [fieldW, 0,     -1,  1],
      [0,      fieldH, 1, -1],
      [fieldW, fieldH,-1, -1],
    ];
    corners.forEach(([x, y, sx, sy]) => {
      g.moveTo(x, y + sy * SIZE);
      g.lineTo(x, y);
      g.lineTo(x + sx * SIZE, y);
    });
  }

  _buildOverlayText() {
    const { fieldW, fieldH } = CONFIG.layout;
    const cx = fieldW / 2;

    this.overlayTitle = this._addTextTo(this.layers.field, '', {
      fontFamily: 'Rajdhani', fontSize: 44, fontWeight: '700',
      fill: PALETTE.dead, align: 'center',
    });
    this.overlayTitle.anchor.set(0.5);
    this.overlayTitle.x = cx;
    this.overlayTitle.y = fieldH / 2 - 20;
    this.overlayTitle.visible = false;

    this.overlaySub = this._addTextTo(this.layers.field, '', {
      fontFamily: 'Rajdhani', fontSize: 17, fontWeight: '400',
      fill: PALETTE.textDim, align: 'center',
    });
    this.overlaySub.anchor.set(0.5);
    this.overlaySub.x = cx;
    this.overlaySub.y = fieldH / 2 + 32;
    this.overlaySub.visible = false;
  }

  _buildGui() {
    this._buildGuiBg();
    this._buildGuiScores();
    this._buildGuiDividers();

    this.modeContainer = new PIXI.Container();
    this.modeContainer.y = 264;
    this.layers.gui.addChild(this.modeContainer);

    this.btnContainer = new PIXI.Container();
    this.btnContainer.y = CONFIG.layout.totalH - 86;
    this.layers.gui.addChild(this.btnContainer);
  }

  _buildGuiBg() {
    const { guiWidth, totalH } = CONFIG.layout;

    const bg = this._addGfxTo(this.layers.gui);
    bg.beginFill(PALETTE.guiBg);
    bg.lineStyle(1, PALETTE.guiBorder, 1);
    bg.drawRect(0, 0, guiWidth, totalH);
    bg.endFill();

    const strip = this._addGfxTo(this.layers.gui);
    strip.beginFill(PALETTE.accent);
    strip.drawRect(0, 0, guiWidth, 3);
    strip.endFill();

    const title = this._addTextTo(this.layers.gui, 'SNAKE', {
      fontFamily: 'Rajdhani', fontSize: 34, fontWeight: '700',
      fill: PALETTE.accent, letterSpacing: 8,
    });
    title.x = guiWidth / 2 - title.width / 2;
    title.y = 14;

    const underline = this._addGfxTo(this.layers.gui);
    underline.beginFill(PALETTE.accent, 0.3);
    underline.drawRect(title.x, 51, title.width, 1);
    underline.endFill();

    const sub = this._addTextTo(this.layers.gui, 'ARCADE', {
      fontFamily: 'Share Tech Mono', fontSize: 11,
      fill: PALETTE.accentDim, letterSpacing: 8,
    });
    sub.x = guiWidth / 2 - sub.width / 2;
    sub.y = 52;
  }

  _buildGuiScores() {
    const { guiWidth } = CONFIG.layout;
    this._scoreValues = {};

    [
      { key: 'best',  label: 'BEST',  y: 84  },
      { key: 'score', label: 'SCORE', y: 148 },
    ].forEach(({ key, label, y }) => {
      const panel = this._addGfxTo(this.layers.gui);
      panel.beginFill(PALETTE.panel);
      panel.lineStyle(1, PALETTE.panelBorder, 1);
      panel.drawRoundedRect(12, y, guiWidth - 24, 52, 6);
      panel.endFill();

      const lbl = this._addTextTo(this.layers.gui, label, {
        fontFamily: 'Share Tech Mono', fontSize: 10,
        fill: PALETTE.textDim, letterSpacing: 3,
      });
      lbl.x = 24;
      lbl.y = y + 10;

      const val = this._addTextTo(this.layers.gui, '0', {
        fontFamily: 'Rajdhani', fontSize: 28, fontWeight: '700',
        fill: key === 'score' ? PALETTE.accent : PALETTE.text,
      });
      val.y = y + 16;
      this._scoreValues[key] = val;
    });

    this._speedBarBg = this._addGfxTo(this.layers.gui);
    this._speedBarBg.beginFill(PALETTE.panel);
    this._speedBarBg.lineStyle(1, PALETTE.panelBorder, 1);
    this._speedBarBg.drawRoundedRect(12, 212, guiWidth - 24, 20, 3);
    this._speedBarBg.endFill();

    this._speedBarFill  = this._addGfxTo(this.layers.gui);

    this._speedBarLabel = this._addTextTo(this.layers.gui, 'SPEED', {
      fontFamily: 'Share Tech Mono', fontSize: 9,
      fill: PALETTE.textDim, letterSpacing: 2,
    });
    this._speedBarLabel.x = 20;
    this._speedBarLabel.y = 215;
  }

  _buildGuiDividers() {
    const { guiWidth } = CONFIG.layout;

    [74, 240].forEach(y => {
      const d = this._addGfxTo(this.layers.gui);
      d.lineStyle(1, PALETTE.guiBorder, 1);
      d.moveTo(16, y);
      d.lineTo(guiWidth - 16, y);
    });

    const modeLabel = this._addTextTo(this.layers.gui, 'MODE', {
      fontFamily: 'Share Tech Mono', fontSize: 10,
      fill: PALETTE.textDim, letterSpacing: 3,
    });
    modeLabel.x = 20;
    modeLabel.y = 248;
  }

  rebuildModeList(selectedMode) {
    const c = this.modeContainer;
    c.removeChildren();
    c.visible = true;

    MODES.forEach((mode, i) => {
      const row = new PIXI.Container();
      row.x = 10;
      row.y = i * 36;
      row.interactive = true;
      row.buttonMode  = true;
      row.on('pointerdown', () => this._onModeSelect?.(i));

      const selected = (i === selectedMode);
      const color    = mode.color;

      if (selected) {
        const hl = new PIXI.Graphics();
        hl.beginFill(color, 0.1);
        hl.drawRoundedRect(0, 0, CONFIG.layout.guiWidth - 20, 30, 4);
        hl.endFill();
        row.addChild(hl);
      }

      const radio = new PIXI.Graphics();
      radio.lineStyle(1.5, selected ? color : PALETTE.textDim, 1);
      radio.drawCircle(20, 15, 8);
      if (selected) {
        radio.beginFill(color);
        radio.drawCircle(20, 15, 4);
        radio.endFill();
      }
      row.addChild(radio);

      const icon = new PIXI.Text(mode.icon, {
        fontFamily: 'Rajdhani', fontSize: 14,
        fill: selected ? color : PALETTE.textDim,
      });
      icon.x = 38;
      icon.y = 7;
      row.addChild(icon);

      const lbl = new PIXI.Text(mode.name, {
        fontFamily: 'Rajdhani', fontSize: 16,
        fontWeight: selected ? '700' : '400',
        fill: selected ? PALETTE.text : PALETTE.textDim,
      });
      lbl.x = 56;
      lbl.y = 7;
      row.addChild(lbl);

      const hit = new PIXI.Graphics();
      hit.beginFill(0xffffff, 0);
      hit.drawRect(0, 0, CONFIG.layout.guiWidth - 20, 32);
      hit.endFill();
      row.addChild(hit);

      c.addChild(row);
    });
  }

  hideModeList() { this.modeContainer.visible = false; }

  rebuildButtons(phase) {
    const c  = this.btnContainer;
    const gw = CONFIG.layout.guiWidth;
    c.removeChildren();

    if (phase === 'playing') {
      c.addChild(this._makeButton('MENU', gw / 2 - 48, 0, 96, 38,
        PALETTE.btnMenu, PALETTE.btnMenuHov, () => this._onMenu?.()));
    } else {
      c.addChild(this._makeButton('PLAY', 12, 0, 92, 38,
        PALETTE.btnPlay, PALETTE.btnPlayHov, () => this._onPlay?.()));
      c.addChild(this._makeButton('EXIT', gw - 104, 0, 92, 38,
        PALETTE.btnMenu, PALETTE.btnMenuHov, () => this._onExit?.()));
    }
  }

  /**
   * Main draw call — invoke once per animation frame.
   * @param {{ snake, food, walls, score, bestScore, phase }} state
   * @param {number} pulse  0–1 sine wave value for animations
   * @param {number} deathAlpha  0–0.65 fade-in for death overlay
   */
  drawFrame(state, pulse, deathAlpha) {
    this._drawCells(state, pulse);
    this._drawOverlay(state.phase, deathAlpha);
    this._drawScores(state.score, state.bestScore);
    this.particles.update();
    this.particles.draw();
  }

  updateSpeedBar(ratio, visible) {
    const { guiWidth } = CONFIG.layout;
    const g = this._speedBarFill;

    this._speedBarBg.visible    = visible;
    this._speedBarLabel.visible = visible;
    g.clear();

    if (!visible) return;

    const w = Math.round((guiWidth - 28) * ratio);
    g.beginFill(PALETTE.speedBar, 0.15);
    g.drawRoundedRect(14, 213, guiWidth - 28, 18, 3);
    g.endFill();
    g.beginFill(PALETTE.speedBar, 0.9);
    g.drawRoundedRect(14, 213, w, 18, 3);
    g.endFill();
  }

  showDeathScreen(score) {
    this.overlayTitle.text = 'GAME OVER';
    this.overlaySub.text   = `score  ${score}  ·  press MENU to continue`;
  }

  emitEatParticles(cellX, cellY, foodIndex) {
    const color = foodIndex === 0 ? PALETTE.food : PALETTE.food2;
    this.particles.emit(cellX, cellY, color, 10);
  }

  emitDeathParticles(cellX, cellY) {
    this.particles.emit(cellX, cellY, PALETTE.dead, 20);
  }

  _drawCells({ snake, food, walls }, pulse) {
    const { cell } = CONFIG.grid;
    const g = this.fieldGfx.cells;
    g.clear();

    walls.forEach(w  => this._drawWall(g, w, cell, pulse));
    food.forEach((f, i) => this._drawFood(g, f, cell, i, pulse));
    this._drawSnake(g, snake, cell);
  }

  _drawWall(g, w, cell, pulse) {
    const x = w.x * cell, y = w.y * cell;

    g.lineStyle(1, PALETTE.wallGlow, 0.15 + pulse * 0.12);
    g.drawRect(x, y, cell, cell);

    g.lineStyle(1, PALETTE.wallInner, 1);
    g.beginFill(PALETTE.wall, 0.85);
    g.drawRect(x + 1, y + 1, cell - 2, cell - 2);
    g.endFill();

    g.lineStyle(0);
    g.beginFill(PALETTE.wallInner, 0.7);
    g.drawRect(x + 4, y + 4, cell - 8, cell - 8);
    g.endFill();

    g.beginFill(PALETTE.wallGlow, 0.12 + pulse * 0.08);
    g.drawRect(x + 8, y + 8, cell - 16, cell - 16);
    g.endFill();
  }

  _drawFood(g, f, cell, index, pulse) {
    const cx    = f.x * cell + cell / 2;
    const cy    = f.y * cell + cell / 2;
    const color = index === 0 ? PALETTE.food  : PALETTE.food2;
    const glow  = index === 0 ? PALETTE.foodGlow : PALETTE.food2Glow;

    g.lineStyle(1, color, 0.2 + pulse * 0.15);
    g.drawCircle(cx, cy, 10 + pulse * 3);
    g.lineStyle(0);

    g.beginFill(color, 0.06 + pulse * 0.06);
    g.drawRect(f.x * cell, f.y * cell, cell, cell);
    g.endFill();

    const s = 7 + pulse * 1.5;
    g.beginFill(color, 0.9);
    g.moveTo(cx,     cy - s);
    g.lineTo(cx + s, cy    );
    g.lineTo(cx,     cy + s);
    g.lineTo(cx - s, cy    );
    g.closePath();
    g.endFill();

    const si = s * 0.45;
    g.beginFill(glow, 0.9 + pulse * 0.1);
    g.moveTo(cx,      cy - si);
    g.lineTo(cx + si, cy     );
    g.lineTo(cx,      cy + si);
    g.lineTo(cx - si, cy     );
    g.closePath();
    g.endFill();

    g.beginFill(0xffffff, 0.95);
    g.drawCircle(cx - si * 0.4, cy - si * 0.4, 1.5);
    g.endFill();
  }

  _drawSnake(g, snake, cell) {
    const len  = snake.body.length;
    const half = cell / 2;

    g.lineStyle(cell * 0.3, PALETTE.snakeTail, 0.6);
    for (let i = 0; i < len - 1; i++) {
      const a = snake.body[i], b = snake.body[i + 1];
      g.moveTo(a.x * cell + half, a.y * cell + half);
      g.lineTo(b.x * cell + half, b.y * cell + half);
    }
    g.lineStyle(0);

    for (let i = len - 1; i >= 0; i--) {
      const { x, y } = snake.body[i];
      const px       = x * cell;
      const py       = y * cell;
      const ratio    = i / Math.max(len - 1, 1);

      if (i === 0) {
        this._drawSnakeHead(g, px, py, cell, snake.dir);
      } else {
        this._drawSnakeSegment(g, px, py, cell, ratio);
      }
    }
  }

  _drawSnakeSegment(g, x, y, cell, ratio) {
    const pad   = 3 + ratio * 3.5;
    const alpha = 0.95 - ratio * 0.55;
    const color = ratio < 0.25 ? PALETTE.snakeBody
                : ratio < 0.6  ? PALETTE.snakeMid
                :                PALETTE.snakeTail;

    g.beginFill(color, alpha);
    g.drawRoundedRect(x + pad, y + pad, cell - pad * 2, cell - pad * 2, 4);
    g.endFill();

    if (ratio < 0.4) {
      const fade = 1 - ratio / 0.4;
      g.beginFill(PALETTE.snakeBody, 0.15 * fade);
      g.drawRoundedRect(x + pad, y + pad, cell - pad * 2, (cell - pad * 2) * 0.4, 3);
      g.endFill();
    }
  }

  _drawSnakeHead(g, x, y, cell, dir) {
    g.lineStyle(2, PALETTE.snakeGlow, 0.25);
    g.drawRoundedRect(x, y, cell, cell, 6);

    g.beginFill(PALETTE.snakeHead);
    g.lineStyle(1.5, PALETTE.snakeGlow, 0.75);
    g.drawRoundedRect(x + 2, y + 2, cell - 4, cell - 4, 5);
    g.endFill();

    g.lineStyle(0);
    g.beginFill(0xffffff, 0.2);
    g.drawRoundedRect(x + 4, y + 4, cell - 8, (cell - 8) * 0.35, 3);
    g.endFill();

    const cx   = x + cell / 2;
    const cy   = y + cell / 2;
    const perp = dir.x !== 0 ? { x: 0, y: 1 } : { x: 1, y: 0 };

    g.beginFill(PALETTE.fieldBg);
    g.drawCircle(cx + dir.x * 5 - perp.x * 4, cy + dir.y * 5 - perp.y * 4, 2.8);
    g.drawCircle(cx + dir.x * 5 + perp.x * 4, cy + dir.y * 5 + perp.y * 4, 2.8);
    g.endFill();

    g.beginFill(PALETTE.snakeGlow, 0.7);
    g.drawCircle(cx + dir.x * 5 - perp.x * 4, cy + dir.y * 5 - perp.y * 4, 1.2);
    g.drawCircle(cx + dir.x * 5 + perp.x * 4, cy + dir.y * 5 + perp.y * 4, 1.2);
    g.endFill();
  }

  _drawOverlay(phase, deathAlpha) {
    const { fieldW, fieldH } = CONFIG.layout;
    const g = this.fieldGfx.overlay;
    g.clear();

    if (phase !== 'dead') {
      this.overlayTitle.visible = false;
      this.overlaySub.visible   = false;
      return;
    }

    g.beginFill(0x000000, deathAlpha * 0.85);
    g.drawRect(0, 0, fieldW, fieldH);
    g.endFill();

    const ea = deathAlpha * 0.35;
    g.beginFill(PALETTE.dead, ea);
    g.drawRect(0,          0,          fieldW, 6);
    g.drawRect(0,          fieldH - 6, fieldW, 6);
    g.drawRect(0,          0,          6,      fieldH);
    g.drawRect(fieldW - 6, 0,          6,      fieldH);
    g.endFill();

    g.beginFill(PALETTE.dead, 0.03);
    for (let row = 0; row < CONFIG.grid.rows; row += 2) {
      g.drawRect(0, row * CONFIG.grid.cell, fieldW, CONFIG.grid.cell);
    }
    g.endFill();

    this.overlayTitle.visible = true;
    this.overlaySub.visible   = true;
  }

  _drawScores(score, bestScore) {
    const { guiWidth } = CONFIG.layout;
    const update = (key, value) => {
      const t = this._scoreValues[key];
      t.text = String(value);
      t.x    = guiWidth - 24 - t.width;
    };
    update('best',  bestScore);
    update('score', score);
  }

  _addGfx() {
    const g = new PIXI.Graphics();
    this.app.stage.addChild(g);
    return g;
  }

  _addContainer(x = 0, y = 0) {
    const c = new PIXI.Container();
    c.x = x; c.y = y;
    this.app.stage.addChild(c);
    return c;
  }

  _addGfxTo(container) {
    const g = new PIXI.Graphics();
    container.addChild(g);
    return g;
  }

  _addTextTo(container, str, style) {
    const t = new PIXI.Text(str, style);
    container.addChild(t);
    return t;
  }

  _makeButton(label, x, y, w, h, colorBase, colorHover, onClick) {
    const c = new PIXI.Container();
    c.x = x; c.y = y;
    c.interactive = true;
    c.buttonMode  = true;

    const bg   = new PIXI.Graphics();
    const draw = col => {
      bg.clear();
      bg.beginFill(col, 0.3);
      bg.lineStyle(1, col, 0.8);
      bg.drawRoundedRect(0, 0, w, h, 4);
      bg.endFill();
    };
    draw(colorBase);
    c.addChild(bg);

    const txt = this._addTextTo(c, label, {
      fontFamily: 'Rajdhani', fontSize: 15, fontWeight: '700',
      fill: 0xffffff, letterSpacing: 2,
    });
    txt.x = w / 2 - txt.width  / 2;
    txt.y = h / 2 - txt.height / 2;

    c.on('pointerover', () => draw(colorHover));
    c.on('pointerout',  () => draw(colorBase));
    c.on('pointerdown', onClick);
    return c;
  }
}
