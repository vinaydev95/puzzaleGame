/**
 * LevelEditor.js
 * In-game visual level designer: create shapes, place arrows, verify solvability, export/import codes.
 */

import { Solver } from '../engine/Solver.js';

const MIN_GRID_SIZE = 4;
const MAX_GRID_SIZE = 7;
const VALID_DIRECTIONS = new Set(['up', 'right', 'down', 'left']);

function isSupportedSize(value) {
  return Number.isInteger(value) && value >= MIN_GRID_SIZE && value <= MAX_GRID_SIZE;
}

function normalizeImportedGrid(grid, rows, cols) {
  if (!Array.isArray(grid) || grid.length !== rows) return null;

  const normalized = [];
  for (let r = 0; r < rows; r++) {
    if (!Array.isArray(grid[r]) || grid[r].length !== cols) return null;

    const row = [];
    for (let c = 0; c < cols; c++) {
      const cell = grid[r][c];
      if (cell === null) {
        row.push(null);
      } else if (cell?.type === 'obstacle') {
        row.push({ id: `custom_${r}_${c}`, type: 'obstacle', direction: null });
      } else if (cell?.type === 'arrow' && VALID_DIRECTIONS.has(cell.direction)) {
        row.push({ id: `custom_${r}_${c}`, type: 'arrow', direction: cell.direction });
      } else {
        return null;
      }
    }
    normalized.push(row);
  }
  return normalized;
}

export class LevelEditor {
  constructor(rows = 5, cols = 5) {
    this.rows = rows;
    this.cols = cols;
    this.grid = Array.from({ length: rows }, () => Array(cols).fill(null));
    this.lastImportError = '';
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
    this.lastImportError = '';
    try {
      if (typeof codeStr !== 'string' || codeStr.length === 0 || codeStr.length > 12000) {
        this.lastImportError = 'That level code is not valid.';
        return false;
      }
      const decoded = JSON.parse(atob(codeStr));
      const rows = Number(decoded.rows);
      const cols = Number(decoded.cols);
      if (!isSupportedSize(rows) || !isSupportedSize(cols)) {
        this.lastImportError = `Level size must be between ${MIN_GRID_SIZE}×${MIN_GRID_SIZE} and ${MAX_GRID_SIZE}×${MAX_GRID_SIZE}.`;
        return false;
      }

      const normalizedGrid = normalizeImportedGrid(decoded.grid, rows, cols);
      if (!normalizedGrid) {
        this.lastImportError = 'The level grid or one of its tiles is invalid.';
        return false;
      }

      this.rows = rows;
      this.cols = cols;
      this.grid = normalizedGrid;
      return true;
    } catch {
      this.lastImportError = 'That level code is not valid.';
    }
    return false;
  }
}
