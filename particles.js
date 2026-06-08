'use strict';

/**
 * ParticleSystem — visual-only burst effects for eat and death events.
 *
 * Owns a single PIXI.Graphics layer; updates and redraws every frame.
 */
class ParticleSystem {
  /**
   * @param {PIXI.Container} container  Parent Pixi container to draw into.
   */
  constructor(container) {
    this.gfx       = new PIXI.Graphics();
    this.particles = [];
    container.addChild(this.gfx);
  }

  /**
   * Spawn a burst of particles centred on grid cell (cx, cy).
   * @param {number} cx         Grid column index
   * @param {number} cy         Grid row index
   * @param {number} color      Hex colour (0xRRGGBB)
   * @param {number} [count=8]  Number of particles to emit
   */
  emit(cx, cy, color, count = 8) {
    const { cell } = CONFIG.grid;
    const ox = cx * cell + cell / 2;
    const oy = cy * cell + cell / 2;

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
      const speed = 1.2 + Math.random() * 2.5;

      this.particles.push({
        x:     ox,
        y:     oy,
        vx:    Math.cos(angle) * speed,
        vy:    Math.sin(angle) * speed,
        life:  1,
        decay: 0.045 + Math.random() * 0.03,
        size:  2.5 + Math.random() * 3,
        color,
      });
    }
  }

  /**
   * Advance physics for all live particles and cull dead ones.
   * Call once per frame before draw().
   */
  update() {
    this.particles = this.particles.filter(p => p.life > 0);
    this.particles.forEach(p => {
      p.x    += p.vx;
      p.y    += p.vy;
      p.vx   *= 0.92;
      p.vy   *= 0.92;
      p.life -= p.decay;
    });
  }

  /**
   * Redraw all live particles.
   * Call once per frame after update().
   */
  draw() {
    const g = this.gfx;
    g.clear();

    this.particles.forEach(p => {
      const r = p.size * p.life;

      g.beginFill(p.color, p.life * 0.9);
      g.drawCircle(p.x, p.y, r);
      g.endFill();

      g.beginFill(0xffffff, p.life * 0.5);
      g.drawCircle(p.x, p.y, r * 0.35);
      g.endFill();
    });
  }
}
