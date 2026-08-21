/**
 * BlitzMode.js
 * 60-second fast-paced Time Attack Rush mode with combo multipliers.
 */

import { Generator } from '../engine/Generator.js';

export class BlitzMode {
  constructor(onTimeTick, onGameOver) {
    this.timeLeft = 60;
    this.score = 0;
    this.boardsCleared = 0;
    this.timerInterval = null;
    this.isActive = false;
    this.onTimeTick = onTimeTick;
    this.onGameOver = onGameOver;
  }

  start() {
    this.timeLeft = 60;
    this.score = 0;
    this.boardsCleared = 0;
    this.isActive = true;

    if (this.timerInterval) clearInterval(this.timerInterval);
    this.timerInterval = setInterval(() => {
      this.timeLeft = Math.max(0, this.timeLeft - 1);
      if (this.onTimeTick) this.onTimeTick(this.timeLeft);
      if (this.timeLeft === 0) {
        this.stop();
        if (this.onGameOver) this.onGameOver(this.score, this.boardsCleared);
      }
    }, 1000);
  }

  stop() {
    this.isActive = false;
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  getNextBoard() {
    // Progressively scale board size with boards cleared
    const size = this.boardsCleared < 2 ? 3 : this.boardsCleared < 6 ? 4 : 5;
    return Generator.generatePuzzle({
      rows: size,
      cols: size,
      difficulty: this.boardsCleared < 4 ? 'easy' : 'medium',
      includeSpecial: this.boardsCleared >= 5
    });
  }

  onBoardCleared(comboMultiplier = 1) {
    this.boardsCleared++;
    const points = 100 * comboMultiplier + this.boardsCleared * 20;
    this.score += points;
    // Add bonus time for quick clears
    this.timeLeft = Math.min(90, this.timeLeft + 4);
    return { points, bonusTime: 4 };
  }
}
