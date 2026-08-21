/**
 * BuilderView.js
 * In-app interactive level builder and custom puzzle designer using React Icons.
 */

import { LevelEditor } from '../modes/LevelEditor.js';
import { soundEngine } from '../audio/SoundSynthesizer.js';
import { ReactIconHTML } from './Icons.jsx';

export class BuilderView {
  constructor({ onTestPlayCustomLevel }) {
    this.container = document.getElementById('view-builder');
    this.onTestPlayCustomLevel = onTestPlayCustomLevel;
    this.editor = new LevelEditor(5, 5);
  }

  render() {
    if (!this.container) return;

    this.container.innerHTML = `
      <div style="padding: 18px; display: flex; flex-direction: column; gap: 14px; height: 100%;">
        <!-- Builder Header -->
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <div>
            <h2 style="font-size: 1.4rem;">Level Creator</h2>
            <div class="hud-sub-title">Tap tiles to place arrows & obstacles</div>
          </div>
          <div style="display: flex; gap: 6px;">
            <select id="builder-size-select" style="background: var(--bg-card); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 12px; padding: 6px 10px; font-weight: 700;">
              <option value="4" ${this.editor.rows === 4 ? 'selected' : ''}>4 x 4</option>
              <option value="5" ${this.editor.rows === 5 ? 'selected' : ''}>5 x 5</option>
              <option value="6" ${this.editor.rows === 6 ? 'selected' : ''}>6 x 6</option>
              <option value="7" ${this.editor.rows === 7 ? 'selected' : ''}>7 x 7</option>
            </select>
          </div>
        </div>

        <!-- Interactive Board Grid -->
        <div style="display: flex; justify-content: center; align-items: center; flex: 1;">
          <div id="builder-grid" class="board-grid" style="max-width: 320px; aspect-ratio: 1 / 1;"></div>
        </div>

        <!-- Solvability Status Banner -->
        <div id="builder-status-banner" style="font-size: 0.85rem; font-weight: 800; text-align: center; min-height: 20px; color: var(--text-secondary);">
          Tap cells to cycle (Empty → ↑ → → → ↓ → ← → Obstacle)
        </div>

        <!-- Builder Actions -->
        <div style="grid-template-columns: 1fr 1fr; display: grid; gap: 10px;">
          <button class="btn-secondary" id="btn-verify-solver" style="gap: 6px;">
            ${ReactIconHTML.Search}
            <span>Check Solver</span>
          </button>
          <button class="btn-primary" id="btn-test-play" style="gap: 6px;">
            ${ReactIconHTML.PlaySmall}
            <span>Test Play</span>
          </button>
          <button class="btn-secondary" id="btn-copy-code" style="gap: 6px;">
            ${ReactIconHTML.Copy}
            <span>Copy Code</span>
          </button>
          <button class="btn-secondary" id="btn-import-code" style="gap: 6px;">
            ${ReactIconHTML.Import}
            <span>Import Code</span>
          </button>
        </div>
      </div>
    `;

    this.renderGrid();

    // Grid size change
    document.getElementById('builder-size-select')?.addEventListener('change', (e) => {
      const size = parseInt(e.target.value, 10);
      this.editor.resize(size, size);
      this.renderGrid();
    });

    // Check solvability
    document.getElementById('btn-verify-solver')?.addEventListener('click', () => {
      const res = this.editor.verifySolvability();
      const banner = document.getElementById('builder-status-banner');
      if (res.isSolvable) {
        soundEngine.playVictory();
        banner.innerHTML = `<span style="color: #10b981; display: inline-flex; align-items: center; gap: 4px;">${ReactIconHTML.Check} 100% Solvable! (${res.solution.length} Steps)</span>`;
      } else {
        soundEngine.playBlocked();
        banner.innerHTML = `<span style="color: #ef4444; display: inline-flex; align-items: center; gap: 4px;">${ReactIconHTML.Close} Puzzle is Deadlocked or Unsolvable</span>`;
      }
    });

    // Test Play
    document.getElementById('btn-test-play')?.addEventListener('click', () => {
      const res = this.editor.verifySolvability();
      if (!res.isSolvable) {
        alert('Puzzle must be solvable before testing!');
        return;
      }
      if (this.onTestPlayCustomLevel) {
        this.onTestPlayCustomLevel({
          id: 'custom_test',
          title: 'Custom Level',
          rows: this.editor.rows,
          cols: this.editor.cols,
          grid: this.editor.grid
        });
      }
    });

    // Copy code
    document.getElementById('btn-copy-code')?.addEventListener('click', () => {
      const code = this.editor.exportCode();
      navigator.clipboard?.writeText(code);
      soundEngine.playUpgrade();
      alert('Level code copied to clipboard!');
    });

    // Import code
    document.getElementById('btn-import-code')?.addEventListener('click', () => {
      const code = prompt('Paste your level code:');
      if (code && this.editor.importCode(code)) {
        soundEngine.playUpgrade();
        this.render();
      } else if (code) {
        alert('Invalid level code!');
      }
    });
  }

  renderGrid() {
    const gridElem = document.getElementById('builder-grid');
    if (!gridElem) return;

    const { rows, cols } = this.editor;
    gridElem.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    gridElem.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
    gridElem.innerHTML = '';

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = this.editor.grid[r][c];
        const cellDiv = document.createElement('div');
        cellDiv.className = 'tile-cell';

        if (cell && cell.type === 'obstacle') {
          cellDiv.innerHTML = `<div class="arrow-tile tile-obstacle"><span style="font-size: 1.2rem;">🛑</span></div>`;
        } else if (cell && cell.direction) {
          const dirClass = `dir-${cell.direction}`;
          cellDiv.innerHTML = `
            <div class="arrow-tile ${dirClass}">
              <svg class="arrow-svg" viewBox="0 0 24 24"><path d="M12 3 L20 12 L15 12 L15 21 L9 21 L9 12 L4 12 Z"/></svg>
            </div>
          `;
        } else {
          cellDiv.innerHTML = `<div class="arrow-tile" style="opacity: 0.3; border-style: dashed;"></div>`;
        }

        cellDiv.addEventListener('click', () => {
          soundEngine.init();
          soundEngine.playTap();
          this.editor.cycleCell(r, c);
          this.renderGrid();
        });

        gridElem.appendChild(cellDiv);
      }
    }
  }
}
