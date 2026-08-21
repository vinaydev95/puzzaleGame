/**
 * ZenInfinite.js
 * Stress-free endless procedural puzzle generator with custom grid dimensions and difficulty.
 */

import { Generator } from '../engine/Generator.js';

export class ZenInfinite {
  static getInfinitePuzzle(size = 5, difficulty = 'medium') {
    return Generator.generatePuzzle({
      rows: size,
      cols: size,
      difficulty,
      includeSpecial: true
    });
  }
}
