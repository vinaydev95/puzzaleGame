/**
 * GardenView.js
 * Interactive 3D Zen Garden Diorama metagame builder screen using React Icons.
 */

import { GARDEN_DIORAMAS } from '../data/gardenDioramas.js';
import { gameState } from '../engine/GameState.js';
import { soundEngine } from '../audio/SoundSynthesizer.js';
import { particleEngine } from '../fx/ParticleEngine.js';
import { ReactIconHTML } from './Icons.jsx';

export class GardenView {
  constructor({ onUpdateHUD }) {
    this.container = document.getElementById('view-garden');
    this.onUpdateHUD = onUpdateHUD;
    this.currentGardenIdx = 0;
  }

  getDecorReactIcon(id) {
    if (id === 'decor_torii') return ReactIconHTML.Torii;
    if (id === 'decor_tree') return ReactIconHTML.Sakura;
    if (id === 'decor_lantern') return ReactIconHTML.Lantern;
    if (id === 'decor_koi' || id === 'decor_pond') return ReactIconHTML.Water;
    if (id === 'decor_bonsai') return ReactIconHTML.Bonsai;
    return ReactIconHTML.Sparkles;
  }

  render() {
    if (!this.container) return;

    const garden = GARDEN_DIORAMAS[this.currentGardenIdx];
    const userProgress = gameState.data.gardenProgress[garden.id] || {};
    
    // Compute total completion
    let totalLevelsPossible = 0;
    let userCurrentLevels = 0;
    garden.decorations.forEach(d => {
      totalLevelsPossible += d.maxLevel;
      userCurrentLevels += (userProgress[d.id] || 0);
    });
    const completionPercent = Math.min(100, Math.round((userCurrentLevels / totalLevelsPossible) * 100));

    this.container.innerHTML = `
      <div class="garden-screen-container">
        <!-- Garden Header -->
        <div class="garden-header">
          <div>
            <h2 class="garden-title">${garden.name}</h2>
            <div class="hud-sub-title">${garden.subtitle}</div>
          </div>
          <div class="hud-pill">
            ${ReactIconHTML.Stars}
            <span>${gameState.data.stars}</span>
          </div>
        </div>

        <!-- Progress Bar -->
        <div class="garden-progress-bar-container">
          <div class="garden-progress-fill" style="width: ${completionPercent}%;"></div>
        </div>

        <!-- 3D Diorama Stage -->
        <div class="diorama-stage" style="background: ${garden.bgGradient};">
          <!-- Artistic SVG Diorama Base Scene -->
          <div class="diorama-art">
            ${this.renderDioramaSVG(garden, userProgress)}
          </div>

          <!-- Interactive Hotspot Bubbles -->
          ${garden.decorations.map(decor => {
            const currentLvl = userProgress[decor.id] || 0;
            const isUnlocked = currentLvl > 0;
            const isMax = currentLvl >= decor.maxLevel;
            const iconHtml = this.getDecorReactIcon(decor.id);

            return `
              <div class="garden-spot" style="left: ${decor.posX}%; top: ${decor.posY}%;" data-decor="${decor.id}">
                <div class="spot-bubble ${isUnlocked ? 'unlocked' : ''}">
                  ${iconHtml}
                </div>
                <div class="spot-label">
                  ${isMax ? 'MAX' : `Lv.${currentLvl + 1} (${decor.costStars}⭐)`}
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <!-- Upgrade Carousel -->
        <div style="font-size: 0.85rem; font-weight: 800; color: var(--text-secondary); margin-top: 4px;">
          DECORATIONS & UPGRADES (${completionPercent}% RESTORED)
        </div>

        <div class="garden-items-scroll">
          ${garden.decorations.map(decor => {
            const currentLvl = userProgress[decor.id] || 0;
            const isMax = currentLvl >= decor.maxLevel;
            const canAfford = gameState.data.stars >= decor.costStars;
            const iconHtml = this.getDecorReactIcon(decor.id);

            return `
              <div class="garden-upgrade-card ${isMax ? 'completed' : ''}">
                <div style="margin: 4px 0;">${iconHtml}</div>
                <div style="font-size: 0.8rem; font-weight: 800;">${decor.name}</div>
                <div style="font-size: 0.7rem; color: var(--text-muted);">Level ${currentLvl}/${decor.maxLevel}</div>
                
                ${isMax ? `
                  <div class="badge-gold" style="margin-top: 6px;">COMPLETED</div>
                ` : `
                  <button class="upgrade-cost-btn ${canAfford ? '' : 'disabled'}" data-upgrade="${decor.id}" data-cost="${decor.costStars}">
                    ${ReactIconHTML.Stars}
                    <span>${decor.costStars}</span>
                  </button>
                `}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    // Attach click listeners for upgrade buttons
    this.container.querySelectorAll('[data-upgrade]').forEach(btn => {
      btn.addEventListener('click', () => {
        const decorId = btn.dataset.upgrade;
        const cost = parseInt(btn.dataset.cost, 10);
        this.handleUpgrade(garden.id, decorId, cost);
      });
    });

    this.container.querySelectorAll('.garden-spot').forEach(spot => {
      spot.addEventListener('click', () => {
        const decorId = spot.dataset.decor;
        const decor = garden.decorations.find(d => d.id === decorId);
        if (decor) {
          this.handleUpgrade(garden.id, decor.id, decor.costStars);
        }
      });
    });
  }

  handleUpgrade(gardenId, decorId, cost) {
    if (gameState.data.stars < cost) {
      soundEngine.playBlocked();
      return;
    }

    const success = gameState.upgradeGardenDecor(gardenId, decorId, cost);
    if (success) {
      soundEngine.playUpgrade();
      particleEngine.spawnConfetti(window.innerWidth / 2, window.innerHeight * 0.4);
      this.render();
      if (this.onUpdateHUD) this.onUpdateHUD();
    }
  }

  renderDioramaSVG(garden, progress) {
    if (garden.id === 'garden_sakura') {
      const treeLvl = progress.decor_tree || 0;
      const toriiLvl = progress.decor_torii || 0;
      const pondLvl = progress.decor_pond || 0;
      const lanternLvl = progress.decor_lantern || 0;

      return `
        <svg viewBox="0 0 400 300" width="100%" height="100%" style="overflow: visible;">
          <defs>
            <linearGradient id="pondGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#0284c7" stop-opacity="0.8"/>
              <stop offset="100%" stop-color="#0369a1" stop-opacity="0.95"/>
            </linearGradient>
            <filter id="sakuraGlow">
              <feDropShadow dx="0" dy="0" stdDeviation="8" flood-color="#f472b6" flood-opacity="0.6"/>
            </filter>
          </defs>

          <!-- Water Basin Base -->
          <ellipse cx="200" cy="220" rx="160" ry="60" fill="url(#pondGrad)" stroke="rgba(255,255,255,0.2)" stroke-width="3"/>
          <ellipse cx="200" cy="220" rx="130" ry="45" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="1.5"/>

          <!-- Animated Swimming Koi -->
          <g class="animate-float">
            <path d="M170 215 Q190 205 210 215 Q190 225 170 215" fill="#f97316"/>
            <circle cx="205" cy="214" r="3" fill="#ffffff"/>
            <path d="M220 230 Q240 220 250 232 Q235 240 220 230" fill="#ffffff"/>
          </g>

          <!-- Torii Gate -->
          <g transform="translate(150, 40) scale(${toriiLvl > 0 ? 1 : 0.6})" opacity="${toriiLvl > 0 ? 1 : 0.35}">
            <rect x="0" y="20" width="10" height="70" fill="#dc2626" rx="2"/>
            <rect x="90" y="20" width="10" height="70" fill="#dc2626" rx="2"/>
            <rect x="-10" y="10" width="120" height="12" fill="#1e1b4b" rx="4"/>
            <path d="M-15 14 Q50 0 115 14" stroke="#dc2626" stroke-width="12" fill="none" stroke-linecap="round"/>
            <rect x="5" y="30" width="90" height="6" fill="#1e1b4b"/>
          </g>

          <!-- Cherry Blossom Tree -->
          <g transform="translate(240, 60) scale(${treeLvl > 0 ? 1 : 0.5})" opacity="${treeLvl > 0 ? 1 : 0.3}" filter="url(#sakuraGlow)">
            <path d="M60 140 Q70 90 50 60 Q90 50 100 20" stroke="#78350f" stroke-width="12" fill="none" stroke-linecap="round"/>
            <!-- Sakura Petal Clusters -->
            <circle cx="90" cy="30" r="28" fill="#f472b6" opacity="0.85"/>
            <circle cx="60" cy="45" r="24" fill="#fda4af" opacity="0.9"/>
            <circle cx="115" cy="50" r="22" fill="#fbcfe8" opacity="0.9"/>
            <circle cx="80" cy="65" r="26" fill="#ec4899" opacity="0.8"/>
          </g>

          <!-- Stone Lantern -->
          <g transform="translate(60, 130) scale(${lanternLvl > 0 ? 1 : 0.5})" opacity="${lanternLvl > 0 ? 1 : 0.35}">
            <rect x="15" y="40" width="10" height="40" fill="#64748b" rx="2"/>
            <rect x="5" y="25" width="30" height="15" fill="#334155" rx="3"/>
            <circle cx="20" cy="32" r="5" fill="#fef08a" filter="drop-shadow(0 0 8px #f59e0b)"/>
            <path d="M0 25 L20 10 L40 25 Z" fill="#1e293b"/>
          </g>
        </svg>
      `;
    }

    // Default stylized diorama
    return `
      <svg viewBox="0 0 400 300" width="100%" height="100%">
        <circle cx="200" cy="150" r="90" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.15)" stroke-width="2"/>
        <text x="200" y="160" text-anchor="middle" fill="#94a3b8" font-size="28">${garden.icon}</text>
      </svg>
    `;
  }
}
