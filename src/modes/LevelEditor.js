/**
 * LevelEditor.js
 * In-game visual level designer: create shapes, place arrows, verify solvability, export/import codes.
 */

import { Solver } from '../engine/Solver.js';

export class LevelEditor {
  constructor(rows = 5, cols = 5) {
    this.rows = rows;
    this.cols = cols;
    this.grid = Array.from({ length: rows }, () => Array(cols).fill(null));
  }

  resize(newRows, newCols) {
    const newGrid = Array.from({ length: newRows }, () => Array(newCols).fill(null));
    for (let r = 0; r < Math.min(this.rows, newRows); r++) {
      for (let c = 0; c < Math.min(this.cols, newCols); c++) {
        newGrid[r][c] = this.grid[r][c];
      }
    }
    this.rows = newRows;
    this.cols = newCols;
    this.grid = newGrid;
  }

  /**
   * Cycles cell content: Empty -> Up -> Right -> Down -> Left -> Obstacle -> Empty
   */
  cycleCell(r, c) {
    const current = this.grid[r][c];
    if (!current) {
      this.grid[r][c] = { id: `custom_${r}_${c}`, direction: 'up', type: 'arrow' };
    } else if (current.type === 'arrow') {
      if (current.direction === 'up') current.direction = 'right';
      else if (current.direction === 'right') current.direction = 'down';
      else if (current.direction === 'down') current.direction = 'left';
      else if (current.direction === 'left') {
        this.grid[r][c] = { id: `custom_${r}_${c}`, type: 'obstacle', direction: null };
      }
    } else if (current.type === 'obstacle') {
      this.grid[r][c] = null;
    }
    return this.grid[r][c];
  }

  verifySolvability() {
    return Solver.solve(this.grid);
  }

  exportCode() {
    return btoa(JSON.stringify({ rows: this.rows, cols: this.cols, grid: this.grid }));
  }

  importCode(codeStr) {
    try {
      const decoded = JSON.parse(atob(codeStr));
      if (decoded.rows && decoded.cols && Array.isArray(decoded.grid)) {
        this.rows = decoded.rows;
        this.cols = decoded.cols;
        this.grid = decoded.grid;
        return true;
      }
    } catch (e) {
      console.error('Invalid level code:', e);
    }
    return false;
  }
}
