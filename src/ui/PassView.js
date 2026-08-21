/**
 * PassView.js
 * 30-tier Zen Journey Season Pass roadmap and daily quests claim screen using React Icons.
 */

import { SEASON_PASS_TIERS, DAILY_QUESTS } from '../data/seasonPassData.js';
import { gameState } from '../engine/GameState.js';
import { soundEngine } from '../audio/SoundSynthesizer.js';
import { particleEngine } from '../fx/ParticleEngine.js';
import { ReactIconHTML } from './Icons.jsx';

export class PassView {
  constructor({ onUpdateHUD }) {
    this.container = document.getElementById('view-pass');
    this.onUpdateHUD = onUpdateHUD;
  }

  getRewardReactIcon(type) {
    if (type === 'coins') return ReactIconHTML.Coins;
    if (type === 'stars') return ReactIconHTML.Stars;
    if (type === 'gems') return ReactIconHTML.Gems;
    if (type === 'skin') return ReactIconHTML.Sparkles;
    if (type === 'trail') return ReactIconHTML.Bolt;
    if (type === 'badge') return ReactIconHTML.Crown;
    return ReactIconHTML.Trophy;
  }

  render() {
    if (!this.container) return;

    const { seasonPassXP, claimedPassTiers } = gameState.data;
    const currentTier = Math.min(30, Math.floor(seasonPassXP / 100) + 1);

    this.container.innerHTML = `
      <div style="padding: 18px; display: flex; flex-direction: column; gap: 16px;">
        <!-- Season Header -->
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <div>
            <h2 style="font-size: 1.5rem;">Zen Pass Season 1</h2>
            <div class="hud-sub-title">Celestial Awakening • Tier ${currentTier}/30</div>
          </div>
          <div class="badge-vip" style="font-size: 0.85rem; padding: 6px 12px; display: flex; align-items: center; gap: 4px;">
            ${ReactIconHTML.Crown}
            <span>VIP PASS ACTIVE</span>
          </div>
        </div>

        <!-- Season Progress Bar -->
        <div class="garden-progress-bar-container">
          <div class="garden-progress-fill" style="width: ${(seasonPassXP % 100)}%;"></div>
        </div>
        <div style="font-size: 0.75rem; color: var(--text-muted); text-align: right; margin-top: -10px;">
          ${seasonPassXP % 100} / 100 XP to Tier ${currentTier + 1}
        </div>

        <!-- Daily Quests -->
        <div>
          <h3 style="font-size: 1.1rem; margin-bottom: 8px;">Daily Quests</h3>
          <div style="display: flex; flex-direction: column; gap: 8px;">
            ${DAILY_QUESTS.map(q => `
              <div class="pass-tier-row">
                <div style="display: flex; align-items: center; gap: 10px;">
                  <div style="display: flex; align-items: center;">${ReactIconHTML.Sparkles}</div>
                  <div>
                    <div style="font-weight: 800; font-size: 0.85rem;">${q.title}</div>
                    <div style="font-size: 0.7rem; color: var(--text-muted);">+${q.rewardXP} Pass XP</div>
                  </div>
                </div>
                <button class="btn-primary" style="padding: 6px 14px; font-size: 0.78rem;" data-quest="${q.id}" data-xp="${q.rewardXP}">
                  Claim
                </button>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- 30 Tiers Roadmap Track -->
        <div style="margin-top: 10px;">
          <h3 style="font-size: 1.1rem; margin-bottom: 8px;">Season Tier Rewards</h3>
          <div class="pass-track-container">
            ${SEASON_PASS_TIERS.map(tier => {
              const isUnlocked = seasonPassXP >= tier.xpRequired;
              const isClaimed = claimedPassTiers.includes(tier.tier);
              const rewardIconHtml = this.getRewardReactIcon(tier.reward.type);

              return `
                <div class="pass-tier-row ${tier.isVipTier ? 'style="border-color: #ec4899;"' : ''}">
                  <div style="display: flex; align-items: center; gap: 12px;">
                    <div class="pass-tier-num">#${tier.tier}</div>
                    <div class="pass-reward-box">
                      <div style="display: flex; align-items: center;">${rewardIconHtml}</div>
                      <span>${tier.reward.name}</span>
                    </div>
                  </div>

                  ${isClaimed ? `
                    <span style="font-size: 0.75rem; color: #10b981; font-weight: 800; display: flex; align-items: center; gap: 2px;">
                      ${ReactIconHTML.Check} CLAIMED
                    </span>
                  ` : isUnlocked ? `
                    <button class="btn-primary" style="padding: 6px 14px; font-size: 0.78rem;" data-claim="${tier.tier}">
                      Claim
                    </button>
                  ` : `
                    <span style="font-size: 0.75rem; color: var(--text-muted);">${tier.xpRequired} XP</span>
                  `}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    // Quest claim listener
    this.container.querySelectorAll('[data-quest]').forEach(btn => {
      btn.addEventListener('click', () => {
        const xp = parseInt(btn.dataset.xp, 10);
        gameState.addPassXP(xp);
        soundEngine.playUpgrade();
        particleEngine.spawnConfetti();
        btn.disabled = true;
        btn.textContent = 'DONE';
        this.render();
        if (this.onUpdateHUD) this.onUpdateHUD();
      });
    });

    // Tier claim listener
    this.container.querySelectorAll('[data-claim]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tier = parseInt(btn.dataset.claim, 10);
        const tierData = SEASON_PASS_TIERS.find(t => t.tier === tier);
        if (tierData) {
          gameState.data.claimedPassTiers.push(tier);
          if (tierData.reward.type === 'coins') gameState.addCoins(tierData.reward.amount);
          else if (tierData.reward.type === 'stars') gameState.addStars(tierData.reward.amount);
          else if (tierData.reward.type === 'gems') gameState.addGems(tierData.reward.amount);
          else if (tierData.reward.type === 'skin') gameState.data.unlockedSkins.push(tierData.reward.id);
          else if (tierData.reward.type === 'trail') gameState.data.unlockedTrails.push(tierData.reward.id);
          
          gameState.save();
          soundEngine.playVictory();
          particleEngine.spawnConfetti();
          this.render();
          if (this.onUpdateHUD) this.onUpdateHUD();
        }
      });
    });
  }
}
