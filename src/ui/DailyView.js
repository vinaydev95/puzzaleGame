/**
 * DailyView.js
 * Daily Challenge calendar screen with streak counter, 3 stages per day, and monthly trophy showcase using React Icons.
 */

import { DailyChallengeManager } from '../modes/DailyChallenge.js';
import { gameState } from '../engine/GameState.js';
import { ReactIconHTML } from './Icons.jsx';

export class DailyView {
  constructor({ onPlayDailyPuzzle }) {
    this.container = document.getElementById('view-daily');
    this.onPlayDailyPuzzle = onPlayDailyPuzzle;
  }

  render() {
    if (!this.container) return;

    const todayStr = DailyChallengeManager.getTodayDateString();
    const trophies = DailyChallengeManager.getMonthlyTrophies();
    const streak = gameState.data.dailyStreak || 1;

    this.container.innerHTML = `
      <div style="padding: 18px; display: flex; flex-direction: column; gap: 16px;">
        <!-- Daily Header -->
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <div>
            <h2 style="font-size: 1.5rem;">Daily Logic Challenge</h2>
            <div class="hud-sub-title">${todayStr}</div>
          </div>
          <div class="hud-pill" style="border-color: #f59e0b; color: #f59e0b;">
            ${ReactIconHTML.Fire}
            <span>${streak} Day Streak</span>
          </div>
        </div>

        <!-- 3 Daily Stages Cards -->
        <div style="display: flex; flex-direction: column; gap: 10px;">
          <div class="pass-tier-row" style="padding: 14px;">
            <div style="display: flex; align-items: center; gap: 12px;">
              <div style="display: flex; align-items: center;">${ReactIconHTML.Sun}</div>
              <div>
                <div style="font-weight: 800; font-size: 0.95rem;">Stage 1: Morning Calm</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);">4x4 Grid • 50 Coins</div>
              </div>
            </div>
            <button class="btn-primary" style="padding: 8px 18px; font-size: 0.85rem;" data-stage="1">Play</button>
          </div>

          <div class="pass-tier-row" style="padding: 14px;">
            <div style="display: flex; align-items: center; gap: 12px;">
              <div style="display: flex; align-items: center;">${ReactIconHTML.Sparkles}</div>
              <div>
                <div style="font-weight: 800; font-size: 0.95rem;">Stage 2: Midday Rush</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);">5x5 Grid • 100 Coins + 3 Stars</div>
              </div>
            </div>
            <button class="btn-primary" style="padding: 8px 18px; font-size: 0.85rem;" data-stage="2">Play</button>
          </div>

          <div class="pass-tier-row" style="padding: 14px;">
            <div style="display: flex; align-items: center; gap: 12px;">
              <div style="display: flex; align-items: center;">${ReactIconHTML.Moon}</div>
              <div>
                <div style="font-weight: 800; font-size: 0.95rem;">Stage 3: Twilight Master</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);">6x6 Grid • 150 Coins + Trophy</div>
              </div>
            </div>
            <button class="btn-primary" style="padding: 8px 18px; font-size: 0.85rem;" data-stage="3">Play</button>
          </div>
        </div>

        <!-- Monthly Trophy Vault -->
        <div style="margin-top: 10px;">
          <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 8px;">
            ${ReactIconHTML.Trophy}
            <h3 style="font-size: 1.1rem;">Monthly Trophy Shelf</h3>
          </div>
          <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px;">
            ${trophies.map((t, idx) => `
              <div class="glass-panel" style="padding: 10px; text-align: center; border-radius: 16px; opacity: ${idx <= 1 ? 1 : 0.4};">
                <div style="margin: 4px 0;">${ReactIconHTML.Trophy}</div>
                <div style="font-size: 0.75rem; font-weight: 800; margin-top: 4px;">${t.name}</div>
                <div style="font-size: 0.65rem; color: var(--text-muted);">${idx <= 1 ? 'UNLOCKED' : 'LOCKED'}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    this.container.querySelectorAll('[data-stage]').forEach(btn => {
      btn.addEventListener('click', () => {
        const stage = parseInt(btn.dataset.stage, 10);
        const puzzle = DailyChallengeManager.getDailyPuzzle(todayStr, stage);
        if (this.onPlayDailyPuzzle) {
          this.onPlayDailyPuzzle({
            id: `daily_${stage}`,
            title: `Daily Stage ${stage}`,
            ...puzzle
          });
        }
      });
    });
  }
}
