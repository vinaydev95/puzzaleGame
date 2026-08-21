/**
 * Solver.js
 * Backtracking solver for solvability verification, deadlock detection, and optimal hints.
 */

import { Raycaster } from './Raycaster.js';

export class Solver {
  static DEFAULT_MAX_NODES = 50000;

  static DEFAULT_DEADLINE_MS = 500;

  /**
   * Clones a 2D grid matrix deeply.
   */
  static cloneGrid(grid) {
    return grid.map(row => row.map(cell => (cell ? { ...cell } : null)));
  }

  /**
   * Finds all arrows that currently have an unobstructed flight path.
   */
  static getValidMoves(grid) {
    const validMoves = [];
    if (!Array.isArray(grid) || grid.length === 0 || !Array.isArray(grid[0])) {
      return validMoves;
    }

    const rows = grid.length;
    const cols = grid[0].length;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = grid[r][c];
        if (cell && cell.direction) {
          const clearance = Raycaster.checkClearance(grid, r, c);
          if (clearance.canMove) {
            validMoves.push({ r, c, tile: cell });
          }
        }
      }
    }
    return validMoves;
  }

  /**
   * Counts total remaining arrows on board.
   */
  static countRemainingArrows(grid) {
    if (!Array.isArray(grid) || grid.length === 0 || !Array.isArray(grid[0])) {
      return 0;
    }

    let count = 0;
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[0].length; c++) {
        if (grid[r][c] && grid[r][c].direction) {
          count++;
        }
      }
    }
    return count;
  }

  /**
   * Encodes the mutable parts of a board for failed-state memoization.
   * Directions never change inside the solver, while occupancy and ice do.
   */
  static getStateKey(grid) {
    return grid
      .map((row) =>
        row
          .map((cell) => {
            if (!cell) return '.';
            if (!cell.direction) return '#';
            return `${cell.direction[0]}${cell.isFrozen ? '1' : '0'}`;
          })
          .join(',')
      )
      .join('|');
  }

  /**
   * Solves the board using recursive backtracking.
   * The second argument remains backward compatible with the old numeric
   * `maxDepth` parameter, and also accepts a bounded-search options object.
   *
   * @param {Array<Array<Object|null>>} grid
   * @param {number|Object} options
   * @returns {{
   *   isSolvable: boolean,
   *   solution: Array<{r: number, c: number}>,
   *   status: 'solved'|'unsolvable'|'aborted',
   *   aborted: boolean,
   *   abortReason: string|null,
   *   nodesVisited: number,
   *   memoizedStates: number
   * }}
   */
  static solve(grid, options = {}) {
    const normalizedOptions =
      typeof options === 'number' ? { maxDepth: options } : options || {};
    const maxDepth = Number.isFinite(normalizedOptions.maxDepth)
      ? Math.max(0, Math.floor(normalizedOptions.maxDepth))
      : 200;
    const maxNodes = normalizedOptions.maxNodes === Infinity
      ? Infinity
      : Number.isFinite(normalizedOptions.maxNodes)
      ? Math.max(0, Math.floor(normalizedOptions.maxNodes))
      : this.DEFAULT_MAX_NODES;
    const deadlineMs = normalizedOptions.deadlineMs === Infinity
      ? Infinity
      : Number.isFinite(normalizedOptions.deadlineMs)
      ? Math.max(0, normalizedOptions.deadlineMs)
      : this.DEFAULT_DEADLINE_MS;

    if (!Array.isArray(grid) || grid.length === 0 || !Array.isArray(grid[0])) {
      return {
        isSolvable: false,
        solution: [],
        status: 'unsolvable',
        aborted: false,
        abortReason: null,
        nodesVisited: 0,
        memoizedStates: 0
      };
    }

    const currentGrid = this.cloneGrid(grid);
    const solution = [];
    const failedStates = new Set();
    const deadlineAt = deadlineMs === Infinity ? Infinity : Date.now() + deadlineMs;
    let nodesVisited = 0;
    let aborted = false;
    let abortReason = null;

    const abort = (reason) => {
      if (!aborted) {
        aborted = true;
        abortReason = reason;
      }
      return false;
    };

    const backtrack = (g, depth) => {
      if (this.countRemainingArrows(g) === 0) {
        return true;
      }
      if (depth > maxDepth) return abort('maxDepth');
      if (nodesVisited >= maxNodes) return abort('maxNodes');
      if (Date.now() >= deadlineAt) return abort('deadline');

      nodesVisited++;

      const stateKey = this.getStateKey(g);
      if (failedStates.has(stateKey)) return false;

      const validMoves = this.getValidMoves(g);
      if (validMoves.length === 0) {
        failedStates.add(stateKey);
        return false;
      }

      for (const move of validMoves) {
        // Apply move
        const savedTile = g[move.r][move.c];
        g[move.r][move.c] = null;
        
        // Melt adjacent ice
        const melted = Raycaster.meltAdjacentIce(g, move.r, move.c);
        solution.push({ r: move.r, c: move.c, tile: savedTile });

        if (backtrack(g, depth + 1)) {
          return true;
        }

        // Revert move
        solution.pop();
        g[move.r][move.c] = savedTile;
        for (const m of melted) {
          if (g[m.r][m.c]) g[m.r][m.c].isFrozen = true;
        }

        if (aborted) return false;
      }

      failedStates.add(stateKey);
      return false;
    };

    const isSolvable = backtrack(currentGrid, 0) && !aborted;
    if (!isSolvable) solution.length = 0;

    return {
      isSolvable,
      solution,
      status: isSolvable ? 'solved' : aborted ? 'aborted' : 'unsolvable',
      aborted,
      abortReason,
      nodesVisited,
      memoizedStates: failedStates.size
    };
  }

  /**
   * Finds the best next move hint.
   */
  static findHint(grid) {
    const result = this.solve(grid);
    if (result.isSolvable && result.solution.length > 0) {
      return result.solution[0];
    }
    // Fallback: Return any currently valid move
    const validMoves = this.getValidMoves(grid);
    return validMoves.length > 0 ? validMoves[0] : null;
  }

  /**
   * Checks if current board state is in deadlock (no moves possible).
   */
  static isDeadlocked(grid) {
    const remaining = this.countRemainingArrows(grid);
    if (remaining === 0) return false;
    return this.getValidMoves(grid).length === 0;
  }
}
