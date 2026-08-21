/**
 * Generator.js
 * Reverse-construction procedural puzzle generator.
 * Produces guaranteed 100% solvable puzzles of any size and shape.
 */

import { Solver } from './Solver.js';
import { DIRECTION_VECTORS } from './Raycaster.js';

export const DIRECTIONS = ['up', 'right', 'down', 'left'];

export class Generator {
  /**
   * Generates a solvable board of size (rows, cols)
   * @param {Object} options
   * @param {number} options.rows - Grid row count (3 to 8)
   * @param {number} options.cols - Grid column count (3 to 8)
   * @param {string} options.difficulty - 'easy', 'medium', 'hard', 'expert'
   * @param {Array<Array<boolean>>} [options.shapeMask] - Optional boolean mask for irregular shapes
   * @param {Function} [options.rng] - Optional random source returning values in [0, 1)
   * @param {number|string} [options.seed] - Optional deterministic seed (ignored when rng is supplied)
   * @param {Object} [options.solveOptions] - Optional bounded verification overrides
   * @returns {{grid: Array<Array<Object|null>>, rows: number, cols: number, difficulty: string, arrowCount: number}}
   */
  static generatePuzzle({
    rows = 5,
    cols = 5,
    difficulty = 'medium',
    shapeMask = null,
    includeSpecial = false,
    rng = null,
    seed = null,
    solveOptions = null
  }) {
    const random = typeof rng === 'function'
      ? rng
      : seed !== null && seed !== undefined
      ? this.createSeededRng(seed)
      : Math.random;
    let attempts = 0;
    const maxAttempts = 15;

    while (attempts < maxAttempts) {
      attempts++;
      const grid = Array.from({ length: rows }, () => Array(cols).fill(null));

      // Collect all available valid cell coordinates
      const availableCells = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (!shapeMask || shapeMask[r]?.[c]) {
            availableCells.push({ r, c });
          }
        }
      }

      // Shuffle cell placement order
      this.shuffle(availableCells, random);

      // Target density based on difficulty
      const densityMap = {
        easy: 0.65,
        medium: 0.8,
        hard: 0.9,
        expert: 0.95
      };
      const density = densityMap[difficulty] || 0.8;
      const targetCount = Math.floor(availableCells.length * density);
      const cellsToFill = availableCells.slice(0, targetCount);

      const placements = [];

      // Reverse unwinding placement:
      // An arrow at (r, c) facing `dir` is valid to place IF its path to the boundary is currently EMPTY
      for (const cell of cellsToFill) {
        const possibleDirections = this.getPossibleReverseDirections(grid, cell.r, cell.c, rows, cols);
        if (possibleDirections.length > 0) {
          const chosenDir = possibleDirections[Math.floor(random() * possibleDirections.length)];

          grid[cell.r][cell.c] = {
            id: `tile_${attempts}_${cell.r}_${cell.c}`,
            direction: chosenDir,
            isRotator: includeSpecial && random() < 0.15,
            isFrozen: false
          };
          placements.push({ r: cell.r, c: cell.c });
        }
      }

      if (includeSpecial) {
        this.addSafeFrozenTiles(grid, placements, random);
      }

      const arrowCount = Solver.countRemainingArrows(grid);

      // Verification is deliberately bounded. Reverse construction gives us a
      // known solution, so exceeding this budget indicates a bug or malformed
      // input rather than a reason to block the UI indefinitely.
      const solveResult = Solver.solve(grid, {
        maxDepth: Math.max(64, arrowCount + 5),
        maxNodes: 10000,
        deadlineMs: 100,
        ...(solveOptions || {})
      });
      if (solveResult.isSolvable && arrowCount >= Math.max(4, targetCount * 0.7)) {
        return {
          grid,
          rows,
          cols,
          difficulty,
          arrowCount
        };
      }
    }

    // Fallback: Create a simple guaranteed fallback grid
    return this.createFallbackPuzzle(rows, cols);
  }

  /**
   * Finds which directions have a clear path to the edge right now.
   */
  static getPossibleReverseDirections(grid, r, c, rows, cols) {
    const validDirs = [];

    for (const dir of DIRECTIONS) {
      const vec = DIRECTION_VECTORS[dir];
      let cr = r + vec.dr;
      let cc = c + vec.dc;
      let isClear = true;

      while (cr >= 0 && cr < rows && cc >= 0 && cc < cols) {
        if (grid[cr][cc] !== null) {
          isClear = false;
          break;
        }
        cr += vec.dr;
        cc += vec.dc;
      }

      if (isClear) {
        validDirs.push(dir);
      }
    }

    return validDirs;
  }

  /**
   * Freezes only arrows that have an orthogonally adjacent arrow placed later.
   * Reverse removal clears that later neighbor first, guaranteeing the ice can
   * melt without turning verification into an exhaustive unsolvable search.
   */
  static addSafeFrozenTiles(grid, placements, rng = Math.random) {
    const placementOrder = new Map(
      placements.map((cell, index) => [`${cell.r}:${cell.c}`, index])
    );
    const neighbors = [
      { dr: -1, dc: 0 },
      { dr: 1, dc: 0 },
      { dr: 0, dc: -1 },
      { dr: 0, dc: 1 }
    ];

    placements.forEach((cell, index) => {
      const hasLaterNeighbor = neighbors.some(({ dr, dc }) => {
        const neighborIndex = placementOrder.get(`${cell.r + dr}:${cell.c + dc}`);
        return neighborIndex !== undefined && neighborIndex > index;
      });

      if (hasLaterNeighbor && rng() < 0.12) {
        grid[cell.r][cell.c].isFrozen = true;
      }
    });
  }

  static shuffle(arr, rng = Math.random) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  static normalizeSeed(seed) {
    if (typeof seed === 'number' && Number.isFinite(seed)) {
      return seed >>> 0;
    }

    const text = String(seed);
    let hash = 2166136261;
    for (let i = 0; i < text.length; i++) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  /** Mulberry32: compact, deterministic, and sufficient for puzzle layouts. */
  static createSeededRng(seed) {
    let state = this.normalizeSeed(seed);
    return () => {
      state = (state + 0x6d2b79f5) >>> 0;
      let value = state;
      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
  }

  static createFallbackPuzzle(rows = 4, cols = 4) {
    const grid = Array.from({ length: rows }, () => Array(cols).fill(null));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        let dir = 'up';
        if (r === 0) dir = 'up';
        else if (r === rows - 1) dir = 'down';
        else if (c === 0) dir = 'left';
        else dir = 'right';

        grid[r][c] = {
          id: `fallback_${r}_${c}`,
          direction: dir
        };
      }
    }
    return { grid, rows, cols, difficulty: 'easy', arrowCount: rows * cols };
  }
}
