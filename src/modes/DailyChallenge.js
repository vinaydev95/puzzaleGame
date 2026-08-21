/**
 * DailyChallenge.js
 * 365-day calendar challenge with deterministic daily seeds, streak tracker, and trophies.
 */

import { Generator } from '../engine/Generator.js';

export class DailyChallengeManager {
  static getTodayDateString() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  /**
   * Generates a deterministic daily puzzle for a specific date and stage (1, 2, or 3)
   */
  static getDailyPuzzle(dateStr = this.getTodayDateString(), stage = 1) {
    // Generate deterministic puzzle based on date seed
    const seed = this.hashDateString(dateStr + `_stage_${stage}`);
    const size = stage === 1 ? 4 : stage === 2 ? 5 : 6;
    const difficulty = stage === 1 ? 'easy' : stage === 2 ? 'medium' : 'hard';

    // Seeded procedural generation
    return Generator.generatePuzzle({
      rows: size,
      cols: size,
      difficulty,
      includeSpecial: stage >= 2,
      seed
    });
  }

  static hashDateString(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash);
  }

  static getMonthlyTrophies() {
    const months = [
      { name: 'January', trophy: '❄️ Frost Diamond' },
      { name: 'February', trophy: '💖 Amethyst Heart' },
      { name: 'March', trophy: '🌱 Jade Sprout' },
      { name: 'April', trophy: '🌸 Sakura Blossom' },
      { name: 'May', trophy: '🌿 Emerald Leaf' },
      { name: 'June', trophy: '☀️ Sol Radiance' },
      { name: 'July', trophy: '🌊 Sapphire Tide' },
      { name: 'August', trophy: '🔥 Ruby Ember' },
      { name: 'September', trophy: '🍁 Amber Maple' },
      { name: 'October', trophy: '🔮 Obsidian Eye' },
      { name: 'November', trophy: '🌙 Silver Moon' },
      { name: 'December', trophy: '👑 Cosmic Crown' }
    ];
    return months;
  }
}
