/**
 * ParticleEngine.js
 * High performance, 60fps fullscreen canvas particle system.
 * Handles arrow trails, victory confetti, floating combo text, and zen ambient effects.
 */

class ParticleEngine {
  constructor() {
    this.canvas = null;
    this.ctx = null;
    this.particles = [];
    this.ambientParticles = [];
    this.floatingTexts = [];
    this.isRunning = false;
    this.currentTrailTheme = 'default';
    this.prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false;
  }

  init(canvasElement) {
    this.canvas = canvasElement;
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.initAmbientParticles();
    this.startLoop();
  }

  resize() {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth * window.devicePixelRatio;
    this.canvas.height = window.innerHeight * window.devicePixelRatio;
    if (this.ctx) {
      this.ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    }
  }

  initAmbientParticles() {
    if (this.prefersReducedMotion) return;
    this.ambientParticles = [];
    const count = Math.min(25, Math.floor(window.innerWidth / 20));
    for (let i = 0; i < count; i++) {
      this.ambientParticles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        radius: 1 + Math.random() * 2.2,
        alpha: 0.15 + Math.random() * 0.35,
        speedY: -(0.15 + Math.random() * 0.3),
        driftPhase: Math.random() * Math.PI * 2,
        driftSpeed: 0.008 + Math.random() * 0.012,
        color: Math.random() > 0.4 ? 'rgba(124, 124, 255, ' : 'rgba(56, 189, 248, '
      });
    }
  }

  startLoop() {
    if (this.isRunning) return;
    this.isRunning = true;
    const loop = () => {
      this.update();
      this.render();
      if (this.particles.length > 0 || this.floatingTexts.length > 0 || this.ambientParticles.length > 0) {
        requestAnimationFrame(loop);
      } else {
        this.isRunning = false;
      }
    };
    requestAnimationFrame(loop);
  }

  // --- Particle Spawners ---

  /** Spawns a trail particle behind an arrow */
  spawnArrowTrail(x, y, dirX, dirY, theme = 'default') {
    if (this.prefersReducedMotion) return;
    const colors = {
      default: ['#38bdf8', '#818cf8', '#ffffff'],
      sakura: ['#f472b6', '#fda4af', '#ffffff'],
      gold: ['#fbbf24', '#f59e0b', '#fffbeb'],
      cyber: ['#06b6d4', '#f43f5e', '#a855f7'],
      fire: ['#ef4444', '#f97316', '#fbbf24']
    };

    const palette = colors[theme] || colors.default;

    for (let i = 0; i < 6; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 20,
        y: y + (Math.random() - 0.5) * 20,
        vx: -dirX * (1 + Math.random() * 2) + (Math.random() - 0.5) * 1.5,
        vy: -dirY * (1 + Math.random() * 2) + (Math.random() - 0.5) * 1.5,
        size: 3 + Math.random() * 4,
        alpha: 1,
        decay: 0.03 + Math.random() * 0.03,
        color: palette[Math.floor(Math.random() * palette.length)],
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.1
      });
    }
    this.startLoop();
  }

  /** Victory Confetti Explosion */
  spawnConfetti(originX = window.innerWidth / 2, originY = window.innerHeight * 0.4) {
    const colors = ['#f43f5e', '#3b82f6', '#10b981', '#fbbf24', '#a855f7', '#ec4899', '#06b6d4'];
    const count = this.prefersReducedMotion ? 18 : 90;

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const speed = 6 + Math.random() * 12;

      this.particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        gravity: 0.28,
        drag: 0.96,
        size: 6 + Math.random() * 6,
        sizeY: 4 + Math.random() * 4,
        alpha: 1,
        decay: 0.008 + Math.random() * 0.008,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.2
      });
    }
    this.startLoop();
  }

  /** Spawns floating score / combo text */
  spawnFloatingText(text, x, y, color = '#fbbf24') {
    if (this.prefersReducedMotion) return;
    this.floatingTexts.push({
      text,
      x,
      y,
      vy: -2,
      alpha: 1,
      decay: 0.02,
      scale: 1.2,
      color
    });
    this.startLoop();
  }

  update() {
    // Update ambient particles
    for (const p of this.ambientParticles) {
      p.y += p.speedY;
      p.driftPhase += p.driftSpeed;
      p.x += Math.sin(p.driftPhase) * 0.4;

      if (p.y < -10) {
        p.y = window.innerHeight + 10;
        p.x = Math.random() * window.innerWidth;
      }
    }

    // Update active particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.gravity) p.vy += p.gravity;
      if (p.drag) {
        p.vx *= p.drag;
        p.vy *= p.drag;
      }
      p.rotation += p.rotSpeed || 0;
      p.alpha -= p.decay;

      if (p.alpha <= 0 || p.y > window.innerHeight + 50) {
        this.particles.splice(i, 1);
      }
    }

    // Update floating texts
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const t = this.floatingTexts[i];
      t.y += t.vy;
      t.alpha -= t.decay;
      if (t.alpha <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }
  }

  render() {
    if (!this.ctx) return;
    this.ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    // Draw ambient background particles
    for (const p of this.ambientParticles) {
      this.ctx.save();
      this.ctx.fillStyle = `${p.color}${p.alpha})`;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();
    }

    // Draw particles
    for (const p of this.particles) {
      this.ctx.save();
      this.ctx.globalAlpha = Math.max(0, p.alpha);
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate(p.rotation);
      this.ctx.fillStyle = p.color;

      if (p.sizeY) {
        // Confetti rectangle
        this.ctx.fillRect(-p.size / 2, -p.sizeY / 2, p.size, p.sizeY);
      } else {
        // Round sparkle
        this.ctx.beginPath();
        this.ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        this.ctx.fill();
      }
      this.ctx.restore();
    }

    // Draw floating texts
    for (const t of this.floatingTexts) {
      this.ctx.save();
      this.ctx.globalAlpha = Math.max(0, t.alpha);
      this.ctx.font = '800 20px Outfit, sans-serif';
      this.ctx.fillStyle = t.color;
      this.ctx.textAlign = 'center';
      this.ctx.shadowColor = 'rgba(0,0,0,0.5)';
      this.ctx.shadowBlur = 6;
      this.ctx.fillText(t.text, t.x, t.y);
      this.ctx.restore();
    }
  }
}

export const particleEngine = new ParticleEngine();
