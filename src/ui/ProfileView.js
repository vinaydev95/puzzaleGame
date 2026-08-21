/**
 * ProfileView.js
 * Cognitive Brain IQ stats dashboard, lifetime records, and extra game modes launcher using React Icons.
 */

import { gameState } from '../engine/GameState.js';
import { ReactIconHTML } from './Icons.jsx';

export class ProfileView {
  constructor({ onStartBlitz, onStartInfinite, onOpenBuilder }) {
    this.container = document.getElementById('view-profile');
    this.onStartBlitz = onStartBlitz;
    this.onStartInfinite = onStartInfinite;
    this.onOpenBuilder = onOpenBuilder;
  }

  render() {
    if (!this.container) return;

    const { brainScore, stats, maxUnlockedLevel } = gameState.data;

    this.container.innerHTML = `
      <div style="padding: 18px; display: flex; flex-direction: column; gap: 16px;">
        <!-- Profile & Brain IQ Header -->
        <div style="display: flex; align-items: center; gap: 14px;">
          <div style="width: 56px; height: 56px; border-radius: 20px; background: var(--accent-gradient); display: flex; align-items: center; justify-content: center; box-shadow: var(--accent-glow);">
            ${ReactIconHTML.Brain}
          </div>
          <div>
            <h2 style="font-size: 1.4rem;">Cognitive Logic Rating</h2>
            <div class="hud-sub-title">Grandmaster Prodigy • IQ ${brainScore}</div>
          </div>
        </div>

        <!-- Cognitive Metrics Breakdown -->
        <div class="glass-panel" style="padding: 16px; display: flex; flex-direction: column; gap: 12px;">
          <div style="font-size: 0.85rem; font-weight: 800; color: var(--text-secondary);">COGNITIVE PERFORMANCE INDEX</div>

          <div class="iq-stat-row">
            <span>Spatial Reasoning</span>
            <div class="iq-stat-bar"><div class="iq-stat-fill" style="width: ${Math.min(100, stats.spatialScore / 1.8)}%;"></div></div>
            <span style="font-weight: 800; color: #38bdf8;">${stats.spatialScore} / 180</span>
          </div>

          <div class="iq-stat-row">
            <span>Mental Processing Speed</span>
            <div class="iq-stat-bar"><div class="iq-stat-fill" style="width: ${Math.min(100, stats.speedScore / 1.8)}%;"></div></div>
            <span style="font-weight: 800; color: #a855f7;">${stats.speedScore} / 180</span>
          </div>

          <div class="iq-stat-row">
            <span>Focus & Pattern Accuracy</span>
            <div class="iq-stat-bar"><div class="iq-stat-fill" style="width: ${Math.min(100, stats.focusScore / 1.8)}%;"></div></div>
            <span style="font-weight: 800; color: #10b981;">${stats.focusScore} / 180</span>
          </div>
        </div>

        <!-- Lifetime Stats Grid -->
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px;">
          <div class="glass-panel" style="padding: 12px; text-align: center;">
            <div style="font-size: 1.3rem; font-weight: 900; color: #fbbf24;">${stats.levelsCompleted}</div>
            <div style="font-size: 0.65rem; color: var(--text-muted); font-weight: 700;">LEVELS CLEARED</div>
          </div>

          <div class="glass-panel" style="padding: 12px; text-align: center;">
            <div style="font-size: 1.3rem; font-weight: 900; color: #38bdf8;">${stats.arrowsCleared}</div>
            <div style="font-size: 0.65rem; color: var(--text-muted); font-weight: 700;">ARROWS FLOWN</div>
          </div>

          <div class="glass-panel" style="padding: 12px; text-align: center;">
            <div style="font-size: 1.3rem; font-weight: 900; color: #ec4899;">x${stats.maxCombo || 1}</div>
            <div style="font-size: 0.65rem; color: var(--text-muted); font-weight: 700;">MAX COMBO</div>
          </div>
        </div>

        <!-- Extra High-Adrenaline Game Modes -->
        <div style="margin-top: 6px;">
          <h3 style="font-size: 1.1rem; margin-bottom: 8px;">Special Game Modes</h3>
          <div style="display: flex; flex-direction: column; gap: 10px;">
            <div class="pass-tier-row" style="padding: 14px; border-color: #f59e0b;">
              <div style="display: flex; align-items: center; gap: 12px;">
                <div style="display: flex; align-items: center;">${ReactIconHTML.Clock}</div>
                <div>
                  <div style="font-weight: 800; font-size: 0.95rem;">60s Speed Blitz Rush</div>
                  <div style="font-size: 0.72rem; color: var(--text-muted);">Fast-paced time attack with combo frenzy</div>
                </div>
              </div>
              <button class="btn-primary" id="btn-start-blitz" style="padding: 8px 18px; font-size: 0.82rem; background: linear-gradient(135deg, #f59e0b, #ef4444);">
                Play
              </button>
            </div>

            <div class="pass-tier-row" style="padding: 14px; border-color: #06b6d4;">
              <div style="display: flex; align-items: center; gap: 12px;">
                <div style="display: flex; align-items: center;">${ReactIconHTML.Wand}</div>
                <div>
                  <div style="font-weight: 800; font-size: 0.95rem;">Infinite Zen Flow</div>
                  <div style="font-size: 0.72rem; color: var(--text-muted);">Endless peaceful procedural puzzles</div>
                </div>
              </div>
              <button class="btn-primary" id="btn-start-zen" style="padding: 8px 18px; font-size: 0.82rem; background: linear-gradient(135deg, #06b6d4, #3b82f6);">
                Play
              </button>
            </div>

            <div class="pass-tier-row" style="padding: 14px; border-color: #a855f7;">
              <div style="display: flex; align-items: center; gap: 12px;">
                <div style="display: flex; align-items: center;">${ReactIconHTML.Compass}</div>
                <div>
                  <div style="font-weight: 800; font-size: 0.95rem;">Custom Level Maker</div>
                  <div style="font-size: 0.72rem; color: var(--text-muted);">Design puzzles & test with AI solver</div>
                </div>
              </div>
              <button class="btn-primary" id="btn-open-builder" style="padding: 8px 18px; font-size: 0.82rem; background: linear-gradient(135deg, #a855f7, #6366f1);">
                Create
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('btn-start-blitz')?.addEventListener('click', () => {
      if (this.onStartBlitz) this.onStartBlitz();
    });

    document.getElementById('btn-start-zen')?.addEventListener('click', () => {
      if (this.onStartInfinite) this.onStartInfinite();
    });

    document.getElementById('btn-open-builder')?.addEventListener('click', () => {
      if (this.onOpenBuilder) this.onOpenBuilder();
    });
  }
}
