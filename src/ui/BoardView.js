/**
 * BoardView.js
 * Interactive puzzle board renderer with 3D transforms, fluid flight physics, and toolbars powered by React Icons.
 */

import { Raycaster } from '../engine/Raycaster.js';
import { Solver } from '../engine/Solver.js';
import { soundEngine } from '../audio/SoundSynthesizer.js';
import { particleEngine } from '../fx/ParticleEngine.js';
import { gameState } from '../engine/GameState.js';
import { SKINS_CATALOG } from '../data/skinsCatalog.js';
import { ReactIconHTML } from './Icons.jsx';

export class BoardView {
  constructor({ onLevelComplete, onLevelFailed }) {
    this.container = document.getElementById('board-grid');
    this.footerTools = document.getElementById('board-footer-tools');
    this.comboBanner = document.getElementById('combo-banner');
    this.comboMultiplierElem = document.getElementById('combo-multiplier');

    this.onLevelComplete = onLevelComplete;
    this.onLevelFailed = onLevelFailed;

    this.levelData = null;
    this.grid = [];
    this.initialGrid = [];
    this.historyStack = [];
    
    this.comboCount = 0;
    this.comboTimer = null;
    this.mistakes = 0;
    this.startTime = 0;
    this.totalArrowsInitial = 0;
    this.isAnimating = false;
  }

  loadLevel(levelData) {
    this.levelData = levelData;
    this.grid = Solver.cloneGrid(levelData.grid);
    this.initialGrid = Solver.cloneGrid(levelData.grid);
    this.historyStack = [];
    this.comboCount = 0;
    this.mistakes = 0;
    this.startTime = Date.now();
    this.totalArrowsInitial = Solver.countRemainingArrows(this.grid);
    this.isAnimating = false;

    this.renderBoard();
    this.renderFooterTools();
    this.hideComboBanner();
  }

  renderBoard() {
    if (!this.container || !this.levelData) return;

    const { rows, cols } = this.levelData;
    this.container.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    this.container.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
    this.container.innerHTML = '';

    // Get current equipped skin styling
    const skin = SKINS_CATALOG.find(s => s.id === gameState.data.equippedSkin) || SKINS_CATALOG[0];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = this.grid[r][c];
        const cellElem = document.createElement('div');
        cellElem.className = 'tile-cell';
        cellElem.dataset.r = r;
        cellElem.dataset.c = c;

        if (cell && cell.type === 'obstacle') {
          cellElem.innerHTML = `
            <div class="arrow-tile tile-obstacle">
              <svg class="obstacle-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect width="18" height="18" x="3" y="3" rx="4"/><path d="m15 9-6 6M9 9l6 6"/></svg>
            </div>
          `;
        } else if (cell && cell.direction) {
          const dirClass = `dir-${cell.direction}`;
          const frozenClass = cell.isFrozen ? 'tile-frozen' : '';
          const rotatorClass = cell.isRotator ? 'tile-rotator' : '';

          const tileBtn = document.createElement('div');
          tileBtn.className = `arrow-tile ${dirClass} ${frozenClass} ${rotatorClass}`;
          tileBtn.id = `tile_${r}_${c}`;

          if (skin.tileBg) tileBtn.style.background = skin.tileBg;
          if (skin.borderColor) tileBtn.style.borderColor = skin.borderColor;
          if (skin.glow) tileBtn.style.boxShadow = skin.glow;

          tileBtn.innerHTML = `
            <svg class="arrow-svg" style="fill: ${skin.arrowColor || 'var(--arrow-color)'};" viewBox="0 0 24 24">
              <path d="M12 3 L20 12 L15 12 L15 21 L9 21 L9 12 L4 12 Z"/>
            </svg>
            ${cell.isRotator ? `<svg class="rotator-badge" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>` : ''}
            ${cell.isFrozen ? `<div class="ice-overlay"></div>` : ''}
          `;

          cellElem.appendChild(tileBtn);
          cellElem.addEventListener('click', (e) => this.handleTileClick(r, c, e));
        } else {
          cellElem.classList.add('empty');
        }

        this.container.appendChild(cellElem);
      }
    }
  }

  handleTileClick(r, c, event) {
    const tile = this.grid[r][c];
    if (!tile || !tile.direction || this.isAnimating) return;

    soundEngine.init();

    // Rotator mechanic: if tap is on a rotator that is blocked, rotate it 90 deg clockwise
    const clearance = Raycaster.checkClearance(this.grid, r, c);

    if (clearance.canMove) {
      this.executeFlight(r, c, tile, event);
    } else {
      if (tile.isRotator) {
        // Rotate 90 deg
        const dirs = ['up', 'right', 'down', 'left'];
        const nextIdx = (dirs.indexOf(tile.direction) + 1) % 4;
        tile.direction = dirs[nextIdx];
        soundEngine.playTap();
        this.renderBoard();
        return;
      }
      this.executeBlocked(r, c);
    }
  }

  executeFlight(r, c, tile, event) {
    const tileElem = document.getElementById(`tile_${r}_${c}`);
    if (!tileElem) return;

    // Save history for Undo
    this.historyStack.push({
      gridSnapshot: Solver.cloneGrid(this.grid),
      r,
      c,
      tile: { ...tile }
    });

    // Combo system
    this.comboCount++;
    this.updateCombo();
    soundEngine.playCombo(this.comboCount - 1);
    soundEngine.playFly(tile.direction);

    // Particle flight trail
    const rect = tileElem.getBoundingClientRect();
    const dirMap = {
      up: { dx: 0, dy: -1 },
      right: { dx: 1, dy: 0 },
      down: { dx: 0, dy: 1 },
      left: { dx: -1, dy: 0 }
    };
    const vec = dirMap[tile.direction] || { dx: 0, dy: -1 };
    particleEngine.spawnArrowTrail(
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
      vec.dx,
      vec.dy,
      gameState.data.equippedTrail
    );

    // Add animation flight class
    tileElem.classList.add(`flying-${tile.direction}`);
    this.isAnimating = true;

    setTimeout(() => {
      // Clear from matrix
      this.grid[r][c] = null;

      // Melt adjacent ice blocks
      Raycaster.meltAdjacentIce(this.grid, r, c);

      this.renderBoard();
      this.isAnimating = false;

      // Check level completion
      const remaining = Solver.countRemainingArrows(this.grid);
      if (remaining === 0) {
        this.handleVictory();
      }
    }, 220);
  }

  executeBlocked(r, c) {
    const tileElem = document.getElementById(`tile_${r}_${c}`);
    if (!tileElem) return;

    soundEngine.playBlocked();
    this.mistakes++;
    this.resetCombo();

    tileElem.classList.add('tile-blocked');
    setTimeout(() => {
      tileElem.classList.remove('tile-blocked');
    }, 360);
  }

  updateCombo() {
    if (this.comboCount >= 2) {
      this.comboMultiplierElem.textContent = `x${this.comboCount}`;
      this.comboBanner.classList.remove('hidden');

      if (this.comboCount > gameState.data.stats.maxCombo) {
        gameState.data.stats.maxCombo = this.comboCount;
      }
    }

    if (this.comboTimer) clearTimeout(this.comboTimer);
    this.comboTimer = setTimeout(() => {
      this.resetCombo();
    }, 2400);
  }

  resetCombo() {
    this.comboCount = 0;
    this.hideComboBanner();
  }

  hideComboBanner() {
    if (this.comboBanner) {
      this.comboBanner.classList.add('hidden');
    }
  }

  undoMove() {
    if (this.historyStack.length === 0) return;
    soundEngine.playTap();
    const last = this.historyStack.pop();
    this.grid = last.gridSnapshot;
    this.renderBoard();
  }

  showHint() {
    soundEngine.init();
    const hint = Solver.findHint(this.grid);
    if (hint) {
      soundEngine.playStarPing(0);
      const tileElem = document.getElementById(`tile_${hint.r}_${hint.c}`);
      if (tileElem) {
        tileElem.classList.add('tile-hint');
        setTimeout(() => {
          tileElem.classList.remove('tile-hint');
        }, 2500);
      }
    }
  }

  restartLevel() {
    soundEngine.playTap();
    this.grid = Solver.cloneGrid(this.initialGrid);
    this.historyStack = [];
    this.resetCombo();
    this.mistakes = 0;
    this.renderBoard();
  }

  handleVictory() {
    const timeSeconds = Math.max(2, Math.floor((Date.now() - this.startTime) / 1000));
    let stars = 3;
    if (this.mistakes >= 3) stars = 1;
    else if (this.mistakes >= 1) stars = 2;

    soundEngine.playVictory();
    particleEngine.spawnConfetti();

    if (this.onLevelComplete) {
      this.onLevelComplete({
        levelId: this.levelData.id,
        stars,
        timeSeconds,
        mistakes: this.mistakes,
        arrowCount: this.totalArrowsInitial
      });
    }
  }

  renderFooterTools() {
    if (!this.footerTools) return;

    this.footerTools.innerHTML = `
      <button class="tool-btn" id="tool-undo" title="Undo Move">
        ${ReactIconHTML.Undo}
        <span>UNDO</span>
      </button>

      <button class="tool-btn" id="tool-hint" title="Get Hint" style="border-color: #10b981; color: #10b981;">
        ${ReactIconHTML.Hint}
        <span>HINT</span>
      </button>

      <button class="tool-btn" id="tool-restart" title="Restart Board">
        ${ReactIconHTML.Restart}
        <span>RESTART</span>
      </button>
    `;

    document.getElementById('tool-undo')?.addEventListener('click', () => this.undoMove());
    document.getElementById('tool-hint')?.addEventListener('click', () => this.showHint());
    document.getElementById('tool-restart')?.addEventListener('click', () => this.restartLevel());
  }
}
