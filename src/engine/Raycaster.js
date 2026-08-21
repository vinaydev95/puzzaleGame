/**
 * Raycaster.js
 * Computes flight clearance and trajectory collision along arrow vectors.
 */

export const DIRECTION_VECTORS = {
  up: { dr: -1, dc: 0 },
  down: { dr: 1, dc: 0 },
  left: { dr: 0, dc: -1 },
  right: { dr: 0, dc: 1 }
};

export class Raycaster {
  /**
   * Checks if an arrow tile at (startR, startC) can fly unobstructed off the board.
   * @param {Array<Array<Object|null>>} grid - 2D grid matrix of tiles
   * @param {number} startR - Row index
   * @param {number} startC - Col index
   * @returns {{ canMove: boolean, blockedBy: Object|null, path: Array<{r: number, c: number}> }}
   */
  static checkClearance(grid, startR, startC) {
    const rows = grid.length;
    const cols = grid[0].length;
    const tile = grid[startR][startC];

    if (!tile || !tile.direction) {
      return { canMove: false, blockedBy: null, path: [] };
    }

    // Frozen tiles cannot move until adjacent tiles clear
    if (tile.isFrozen) {
      return { canMove: false, blockedBy: { r: startR, c: startC, reason: 'frozen' }, path: [] };
    }

    const vector = DIRECTION_VECTORS[tile.direction];
    if (!vector) {
      return { canMove: false, blockedBy: null, path: [] };
    }

    let r = startR + vector.dr;
    let c = startC + vector.dc;
    const flightPath = [];

    while (r >= 0 && r < rows && c >= 0 && c < cols) {
      const currentCell = grid[r][c];

      // If cell contains another arrow or obstacle
      if (currentCell !== null) {
        // Portal mechanic support
        if (currentCell.type === 'portal' && currentCell.targetR !== undefined) {
          flightPath.push({ r, c, isPortal: true });
          r = currentCell.targetR + vector.dr;
          c = currentCell.targetC + vector.dc;
          continue;
        }

        // Blocked by another entity
        return {
          canMove: false,
          blockedBy: { r, c, tile: currentCell },
          path: flightPath
        };
      }

      flightPath.push({ r, c });
      r += vector.dr;
      c += vector.dc;
    }

    // Path is completely clear to edge of the board
    return {
      canMove: true,
      blockedBy: null,
      path: flightPath
    };
  }

  /**
   * Checks if any adjacent cell was cleared to melt frozen tiles.
   */
  static meltAdjacentIce(grid, clearedR, clearedC) {
    const neighbors = [
      { r: clearedR - 1, c: clearedC },
      { r: clearedR + 1, c: clearedC },
      { r: clearedR, c: clearedC - 1 },
      { r: clearedR, c: clearedC + 1 }
    ];

    const rows = grid.length;
    const cols = grid[0].length;
    const melted = [];

    for (const n of neighbors) {
      if (n.r >= 0 && n.r < rows && n.c >= 0 && n.c < cols) {
        const cell = grid[n.r][n.c];
        if (cell && cell.isFrozen) {
          cell.isFrozen = false;
          melted.push({ r: n.r, c: n.c });
        }
      }
    }
    return melted;
  }
}
