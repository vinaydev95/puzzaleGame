/**
 * Modals.js
 * Comprehensive modal system: Victory Celebration, Brain IQ, Lucky Wheel, Season Pass, Level Select, Settings using React Icons.
 */

import { CAMPAIGN_LEVELS } from '../data/campaignLevels.js';
import { gameState } from '../engine/GameState.js';
import { soundEngine } from '../audio/SoundSynthesizer.js';
import { particleEngine } from '../fx/ParticleEngine.js';
import { ReactIconHTML } from './Icons.jsx';

export class ModalManager {
  constructor({ onSelectLevel, onNextLevel, onReplayLevel, onUpdateHUD }) {
    this.container = document.getElementById('modal-container');
    this.onSelectLevel = onSelectLevel;
    this.onNextLevel = onNextLevel;
    this.onReplayLevel = onReplayLevel;
    this.onUpdateHUD = onUpdateHUD;
  }

  showModal(htmlContent) {
    if (!this.container) return;
    this.container.innerHTML = `
      <div class="modal-card">
        <button class="modal-close-btn" id="btn-close-modal">
          ${ReactIconHTML.Close}
        </button>
        ${htmlContent}
      </div>
    `;

    this.container.classList.remove('hidden');
    // Force reflow
    void this.container.offsetWidth;
    this.container.classList.add('active');

    document.getElementById('btn-close-modal')?.addEventListener('click', () => {
      this.closeModal();
    });
  }

  closeModal() {
    if (!this.container) return;
    this.container.classList.remove('active');
    setTimeout(() => {
      this.container.classList.add('hidden');
      this.container.innerHTML = '';
    }, 250);
  }

  // --- 1. Victory Celebration Modal ---
  showVictoryModal(winData) {
    const { levelId, stars, timeSeconds, mistakes, arrowCount } = winData;
    const rewards = gameState.recordLevelComplete(levelId, stars, arrowCount, timeSeconds, mistakes);

    const starsHtml = [1, 2, 3].map(i => `
      <div class="star-icon ${i <= stars ? 'filled' : ''}">
        ${ReactIconHTML.Stars}
      </div>
    `).join('');

    const html = `
      <div style="font-size: 2.2rem; margin-top: 4px;">🎉</div>
      <h2 style="font-size: 1.6rem; margin-top: 4px;">LEVEL COMPLETED!</h2>
      <div class="hud-sub-title">Level ${levelId} Solved in ${timeSeconds}s</div>

      <!-- Animated Stars -->
      <div class="victory-stars">
        ${starsHtml}
      </div>

      <!-- Brain IQ Analytics Box -->
      <div class="iq-meter-box">
        <div class="iq-score-title">
          <div style="display: flex; align-items: center; gap: 6px;">
            ${ReactIconHTML.Brain}
            <span>Cognitive Brain Score</span>
          </div>
          <span class="iq-score-value">${rewards.newBrainScore} <small style="font-size: 0.8rem; color: #10b981;">(+${rewards.iqGain})</small></span>
        </div>
        
        <div class="iq-stat-row">
          <span>Spatial Logic</span>
          <div class="iq-stat-bar"><div class="iq-stat-fill" style="width: ${Math.min(100, gameState.data.stats.spatialScore / 1.8)}%;"></div></div>
          <span>${gameState.data.stats.spatialScore}</span>
        </div>

        <div class="iq-stat-row">
          <span>Processing Speed</span>
          <div class="iq-stat-bar"><div class="iq-stat-fill" style="width: ${Math.min(100, gameState.data.stats.speedScore / 1.8)}%;"></div></div>
          <span>${gameState.data.stats.speedScore}</span>
        </div>
      </div>

      <!-- Rewards Won -->
      <div class="victory-rewards">
        <div class="reward-badge">
          ${ReactIconHTML.Coins}
          <span>+${rewards.coinsWon}</span>
        </div>
        <div class="reward-badge">
          ${ReactIconHTML.Stars}
          <span>+${rewards.starsWon}</span>
        </div>
      </div>

      <!-- Action Buttons -->
      <div style="display: flex; gap: 12px; width: 100%;">
        <button class="btn-secondary" id="btn-replay-level" style="flex: 1;">Replay</button>
        <button class="btn-primary" id="btn-next-level" style="flex: 2;">Next Level →</button>
      </div>
    `;

    this.showModal(html);

    // Trigger star ping sounds in sequence
    for (let i = 0; i < stars; i++) {
      setTimeout(() => soundEngine.playStarPing(i), 300 + i * 200);
    }

    document.getElementById('btn-next-level')?.addEventListener('click', () => {
      this.closeModal();
      if (this.onNextLevel) this.onNextLevel();
    });

    document.getElementById('btn-replay-level')?.addEventListener('click', () => {
      this.closeModal();
      if (this.onReplayLevel) this.onReplayLevel();
    });

    if (this.onUpdateHUD) this.onUpdateHUD();
  }

  // --- 2. Lucky Fortune Wheel Modal ---
  showLuckyWheel() {
    const rewardsList = [
      { text: '50 Coins', color: '#6366f1', type: 'coins', amount: 50 },
      { text: '5 Stars', color: '#fbbf24', type: 'stars', amount: 5 },
      { text: '100 Coins', color: '#a855f7', type: 'coins', amount: 100 },
      { text: '20 Gems', color: '#06b6d4', type: 'gems', amount: 20 },
      { text: '150 Coins', color: '#ec4899', type: 'coins', amount: 150 },
      { text: '10 Stars', color: '#f59e0b', type: 'stars', amount: 10 },
      { text: '250 Coins', color: '#10b981', type: 'coins', amount: 250 },
      { text: '50 Gems', color: '#f43f5e', type: 'gems', amount: 50 }
    ];

    const html = `
      <h2 style="font-size: 1.5rem;">Daily Lucky Spin</h2>
      <div class="hud-sub-title">Spin for Coins, Zen Stars & Cosmic Gems!</div>

      <div class="wheel-container">
        <!-- Pointer Marker -->
        <svg class="wheel-pointer" viewBox="0 0 24 24" fill="#fbbf24">
          <polygon points="12 24 4 4 20 4 12 24"/>
        </svg>

        <canvas id="wheel-canvas" class="wheel-canvas" width="260" height="260"></canvas>

        <button id="wheel-spin-btn" class="wheel-center-btn">SPIN</button>
      </div>

      <div id="wheel-payout-text" style="font-weight: 800; color: #10b981; min-height: 24px;"></div>
    `;

    this.showModal(html);

    // Draw wheel canvas
    const canvas = document.getElementById('wheel-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const totalSlices = rewardsList.length;
    const sliceAngle = (Math.PI * 2) / totalSlices;

    const drawWheel = () => {
      ctx.clearRect(0, 0, 260, 260);
      const cx = 130, cy = 130, radius = 125;

      rewardsList.forEach((r, i) => {
        const startAngle = i * sliceAngle;
        const endAngle = startAngle + sliceAngle;

        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, radius, startAngle, endAngle);
        ctx.fillStyle = r.color;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = 'rgba(255,255,255,0.2)';
        ctx.stroke();

        // Text
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(startAngle + sliceAngle / 2);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px Outfit, sans-serif';
        ctx.fillText(r.text, radius - 15, 4);
        ctx.restore();
      });
    };

    drawWheel();

    let isSpinning = false;
    let currentRotation = 0;

    document.getElementById('wheel-spin-btn')?.addEventListener('click', () => {
      if (isSpinning) return;
      isSpinning = true;

      soundEngine.init();
      soundEngine.playUpgrade();

      const prizeIndex = Math.floor(Math.random() * totalSlices);
      const prize = rewardsList[prizeIndex];

      const fullSpins = 5 + Math.floor(Math.random() * 3);
      // Pointer is at the top (angle -Math.PI / 2 or 270 deg)
      const targetAngle = fullSpins * 360 + (360 - (prizeIndex * (360 / totalSlices) + 360 / (totalSlices * 2)) - 90);
      currentRotation += targetAngle;

      canvas.style.transform = `rotate(${currentRotation}deg)`;

      // Play tick sound periodically
      for (let i = 0; i < 25; i++) {
        setTimeout(() => soundEngine.playSpinTick(), i * (100 + i * 5));
      }

      setTimeout(() => {
        isSpinning = false;
        soundEngine.playVictory();
        particleEngine.spawnConfetti();

        if (prize.type === 'coins') gameState.addCoins(prize.amount);
        else if (prize.type === 'stars') gameState.addStars(prize.amount);
        else if (prize.type === 'gems') gameState.addGems(prize.amount);

        const payoutElem = document.getElementById('wheel-payout-text');
        if (payoutElem) {
          payoutElem.textContent = `Won ${prize.text}! Added to balance.`;
        }
        if (this.onUpdateHUD) this.onUpdateHUD();
      }, 4000);
    });
  }

  // --- 3. Level Select Modal ---
  showLevelSelect(currentLevelId = 1) {
    const { maxUnlockedLevel, levelStars } = gameState.data;

    const html = `
      <h2 style="font-size: 1.5rem;">Select Level</h2>
      <div class="hud-sub-title">100+ Handcrafted & Boss Challenges</div>

      <div class="level-select-grid">
        ${CAMPAIGN_LEVELS.map(lvl => {
          const isUnlocked = lvl.id <= maxUnlockedLevel;
          const isCurrent = lvl.id === currentLevelId;
          const stars = levelStars[lvl.id] || 0;

          return `
            <div class="level-card ${isUnlocked ? '' : 'locked'} ${isCurrent ? 'current' : ''}" data-level="${lvl.id}">
              <div class="level-num">${lvl.id}</div>
              <div class="level-stars">
                <span class="level-star-micro ${stars >= 1 ? 'filled' : ''}">★</span>
                <span class="level-star-micro ${stars >= 2 ? 'filled' : ''}">★</span>
                <span class="level-star-micro ${stars >= 3 ? 'filled' : ''}">★</span>
              </div>
              ${lvl.isBoss ? `<span style="font-size: 0.6rem; color: #ef4444; font-weight: 800;">BOSS</span>` : ''}
            </div>
          `;
        }).join('')}
      </div>
    `;

    this.showModal(html);

    this.container.querySelectorAll('.level-card:not(.locked)').forEach(card => {
      card.addEventListener('click', () => {
        const lvlId = parseInt(card.dataset.level, 10);
        this.closeModal();
        if (this.onSelectLevel) this.onSelectLevel(lvlId);
      });
    });
  }

  // --- 4. Settings Modal ---
  showSettings() {
    const { isZenMode } = gameState.data;
    const isMuted = soundEngine.isMuted;
    const haptics = soundEngine.hapticsEnabled;

    const html = `
      <h2 style="font-size: 1.5rem;">Game Settings</h2>
      <div class="hud-sub-title">Audio, Haptics & Relax Mode</div>

      <div style="width: 100%; display: flex; flex-direction: column; gap: 12px; margin: 16px 0;">
        <div class="pass-tier-row">
          <span>🔊 Sound Effects</span>
          <button class="btn-secondary" id="toggle-sound" style="padding: 6px 16px;">${isMuted ? 'OFF' : 'ON'}</button>
        </div>

        <div class="pass-tier-row">
          <span>📳 Haptic Vibrations</span>
          <button class="btn-secondary" id="toggle-haptics" style="padding: 6px 16px;">${haptics ? 'ON' : 'OFF'}</button>
        </div>

        <div class="pass-tier-row">
          <div>
            <div style="font-weight: 700;">🧘 Relaxed Zen Mode</div>
            <div style="font-size: 0.7rem; color: var(--text-muted);">Unlimited mistakes, no game over</div>
          </div>
          <button class="btn-secondary" id="toggle-zen" style="padding: 6px 16px;">${isZenMode ? 'ON' : 'OFF'}</button>
        </div>
      </div>

      <button class="btn-primary" id="btn-how-to-play" style="width: 100%;">How to Play Guide</button>
    `;

    this.showModal(html);

    document.getElementById('toggle-sound')?.addEventListener('click', (e) => {
      const muted = soundEngine.toggleMute();
      e.target.textContent = muted ? 'OFF' : 'ON';
    });

    document.getElementById('toggle-haptics')?.addEventListener('click', (e) => {
      soundEngine.hapticsEnabled = !soundEngine.hapticsEnabled;
      e.target.textContent = soundEngine.hapticsEnabled ? 'ON' : 'OFF';
    });

    document.getElementById('toggle-zen')?.addEventListener('click', (e) => {
      gameState.data.isZenMode = !gameState.data.isZenMode;
      gameState.save();
      e.target.textContent = gameState.data.isZenMode ? 'ON' : 'OFF';
    });

    document.getElementById('btn-how-to-play')?.addEventListener('click', () => {
      this.showTutorial();
    });
  }

  showTutorial() {
    const html = `
      <h2 style="font-size: 1.5rem;">How to Play</h2>
      <div class="hud-sub-title">Master the Art of Arrow Tap Flow</div>

      <div style="text-align: left; display: flex; flex-direction: column; gap: 10px; margin: 16px 0; font-size: 0.85rem; color: var(--text-secondary);">
        <p>1. 🏹 <b>Tap to Launch:</b> An arrow will fly off the board if its forward path to the edge is completely unobstructed.</p>
        <p>2. 🛑 <b>Avoid Blockers:</b> If another arrow is in the way, tapping it will wobble and shake without launching.</p>
        <p>3. 🔄 <b>Rotator Turrets:</b> Tap blocked rotator arrows with orange badges to rotate them 90° clockwise!</p>
        <p>4. ❄️ <b>Frozen Ice:</b> Clear any neighboring arrow to melt ice and unlock frozen blocks.</p>
        <p>5. 🎵 <b>Melody Combos:</b> Chain fast consecutive clears to create ascending musical harmonies and multiply your star score!</p>
      </div>

      <button class="btn-primary" id="btn-got-it" style="width: 100%;">Got it!</button>
    `;

    this.showModal(html);
    document.getElementById('btn-got-it')?.addEventListener('click', () => this.closeModal());
  }
}
