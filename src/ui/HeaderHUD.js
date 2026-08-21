/**
 * HeaderHUD.js
 * Top HUD bar showing currencies, level info, lucky wheel trigger, and settings using React Icons.
 */

import { gameState } from '../engine/GameState.js';
import { ReactIconHTML } from './Icons.jsx';

export class HeaderHUD {
  constructor({ onOpenSettings, onOpenWheel, onOpenLevelSelect }) {
    this.container = document.getElementById('header-hud');
    this.onOpenSettings = onOpenSettings;
    this.onOpenWheel = onOpenWheel;
    this.onOpenLevelSelect = onOpenLevelSelect;
    this.levelTitle = 'Level 1';
    this.levelSubTitle = 'Zen Meadow';
  }

  setLevelInfo(title, subtitle = 'Campaign') {
    this.levelTitle = title;
    this.levelSubTitle = subtitle;
    this.render();
  }

  render() {
    if (!this.container) return;

    const { coins, stars } = gameState.data;

    this.container.innerHTML = `
      <div class="hud-left">
        <div class="hud-pill" id="hud-coins" title="Coins">
          ${ReactIconHTML.Coins}
          <span>${coins}</span>
        </div>
        <div class="hud-pill" id="hud-stars" title="Zen Stars">
          ${ReactIconHTML.Stars}
          <span>${stars}</span>
        </div>
      </div>

      <div class="hud-center" id="hud-level-btn" style="cursor: pointer;" title="Select Level">
        <div>
          <div class="hud-level-title">${this.levelTitle}</div>
          <div class="hud-sub-title">${this.levelSubTitle}</div>
        </div>
      </div>

      <div class="hud-right">
        <button class="icon-btn animate-bounce" id="hud-wheel-btn" title="Daily Lucky Spin" style="border-color: #f59e0b; color: #f59e0b;">
          ${ReactIconHTML.Wheel}
        </button>

        <button class="icon-btn" id="hud-settings-btn" title="Settings">
          ${ReactIconHTML.Settings}
        </button>
      </div>
    `;

    document.getElementById('hud-settings-btn')?.addEventListener('click', () => {
      if (this.onOpenSettings) this.onOpenSettings();
    });

    document.getElementById('hud-wheel-btn')?.addEventListener('click', () => {
      if (this.onOpenWheel) this.onOpenWheel();
    });

    document.getElementById('hud-level-btn')?.addEventListener('click', () => {
      if (this.onOpenLevelSelect) this.onOpenLevelSelect();
    });
  }
}
