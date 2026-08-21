/**
 * ShopView.js
 * Cosmetics shop for arrow skins, particle flight trails, and themes using React Icons.
 */

import { SKINS_CATALOG, TRAILS_CATALOG, THEMES_CATALOG } from '../data/skinsCatalog.js';
import { gameState } from '../engine/GameState.js';
import { soundEngine } from '../audio/SoundSynthesizer.js';
import { particleEngine } from '../fx/ParticleEngine.js';
import { ReactIconHTML } from './Icons.jsx';

export class ShopView {
  constructor({ onUpdateHUD, onSkinEquipped }) {
    this.container = document.getElementById('view-shop');
    this.onUpdateHUD = onUpdateHUD;
    this.onSkinEquipped = onSkinEquipped;
    this.activeCategory = 'skins';
  }

  render() {
    if (!this.container) return;

    const { coins, gems } = gameState.data;

    this.container.innerHTML = `
      <div style="padding: 18px; display: flex; flex-direction: column; gap: 16px;">
        <!-- Shop Header & Balance -->
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <div>
            <h2 style="font-size: 1.5rem;">Zen Sanctuary Shop</h2>
            <div class="hud-sub-title">Customize your Arrows, Trails & Aesthetics</div>
          </div>
          <div style="display: flex; gap: 8px;">
            <div class="hud-pill">${ReactIconHTML.Coins} <span>${coins}</span></div>
            <div class="hud-pill">${ReactIconHTML.Gems} <span>${gems}</span></div>
          </div>
        </div>

        <!-- Category Tabs -->
        <div style="display: flex; gap: 8px; background: rgba(255, 255, 255, 0.05); padding: 4px; border-radius: 16px;">
          <button class="btn-secondary ${this.activeCategory === 'skins' ? 'btn-primary' : ''}" style="flex: 1; padding: 10px; font-size: 0.85rem;" data-cat="skins">Arrow Skins</button>
          <button class="btn-secondary ${this.activeCategory === 'trails' ? 'btn-primary' : ''}" style="flex: 1; padding: 10px; font-size: 0.85rem;" data-cat="trails">Flight Trails</button>
          <button class="btn-secondary ${this.activeCategory === 'themes' ? 'btn-primary' : ''}" style="flex: 1; padding: 10px; font-size: 0.85rem;" data-cat="themes">Themes</button>
        </div>

        <!-- Items Grid -->
        <div class="skins-grid">
          ${this.renderCategoryItems()}
        </div>
      </div>
    `;

    // Category button handlers
    this.container.querySelectorAll('[data-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.activeCategory = btn.dataset.cat;
        this.render();
      });
    });

    // Item Action Handlers
    this.container.querySelectorAll('[data-action]').forEach(btn => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.action;
        const itemId = btn.dataset.id;
        const cost = parseInt(btn.dataset.cost || 0, 10);
        this.handleItemAction(action, itemId, cost);
      });
    });
  }

  renderCategoryItems() {
    const { equippedSkin, equippedTrail, unlockedSkins, unlockedTrails, currentTheme, coins } = gameState.data;

    if (this.activeCategory === 'skins') {
      return SKINS_CATALOG.map(skin => {
        const isUnlocked = unlockedSkins.includes(skin.id);
        const isEquipped = equippedSkin === skin.id;
        const canAfford = coins >= skin.costCoins;

        return `
          <div class="skin-card ${isEquipped ? 'equipped' : ''}">
            <div class="skin-preview-box" style="background: ${skin.tileBg}; border: 1.5px solid ${skin.borderColor}; box-shadow: ${skin.glow || 'none'};">
              <svg style="width: 28px; height: 28px; fill: ${skin.arrowColor};" viewBox="0 0 24 24">
                <path d="M12 3 L20 12 L15 12 L15 21 L9 21 L9 12 L4 12 Z"/>
              </svg>
            </div>
            <div style="font-weight: 800; font-size: 0.9rem;">${skin.name}</div>
            <div style="font-size: 0.7rem; color: var(--text-muted);">${skin.rarity}</div>

            ${isEquipped ? `
              <div class="badge-gold" style="margin-top: 4px;">EQUIPPED</div>
            ` : isUnlocked ? `
              <button class="btn-secondary" style="padding: 6px 14px; font-size: 0.78rem; width: 100%;" data-action="equip-skin" data-id="${skin.id}">
                Equip
              </button>
            ` : `
              <button class="btn-primary" style="padding: 6px 14px; font-size: 0.78rem; width: 100%; ${canAfford ? '' : 'opacity: 0.5;'}" data-action="buy-skin" data-id="${skin.id}" data-cost="${skin.costCoins}">
                ${ReactIconHTML.Coins} ${skin.costCoins}
              </button>
            `}
          </div>
        `;
      }).join('');
    }

    if (this.activeCategory === 'trails') {
      return TRAILS_CATALOG.map(trail => {
        const isUnlocked = unlockedTrails.includes(trail.id);
        const isEquipped = equippedTrail === trail.id;
        const canAfford = coins >= trail.costCoins;

        return `
          <div class="skin-card ${isEquipped ? 'equipped' : ''}">
            <div style="font-size: 2.2rem; margin: 8px 0;">${ReactIconHTML.Sparkles}</div>
            <div style="font-weight: 800; font-size: 0.9rem;">${trail.name}</div>

            ${isEquipped ? `
              <div class="badge-gold" style="margin-top: 4px;">EQUIPPED</div>
            ` : isUnlocked ? `
              <button class="btn-secondary" style="padding: 6px 14px; font-size: 0.78rem; width: 100%;" data-action="equip-trail" data-id="${trail.id}">
                Equip
              </button>
            ` : `
              <button class="btn-primary" style="padding: 6px 14px; font-size: 0.78rem; width: 100%;" data-action="buy-trail" data-id="${trail.id}" data-cost="${trail.costCoins}">
                ${ReactIconHTML.Coins} ${trail.costCoins}
              </button>
            `}
          </div>
        `;
      }).join('');
    }

    if (this.activeCategory === 'themes') {
      return THEMES_CATALOG.map(theme => {
        const isEquipped = currentTheme === theme.id;
        return `
          <div class="skin-card ${isEquipped ? 'equipped' : ''}">
            <div style="width: 48px; height: 48px; border-radius: 999px; background: ${theme.color}; border: 2px solid rgba(255,255,255,0.2); display: flex; align-items: center; justify-content: center; font-size: 1.5rem;">
              ${ReactIconHTML.Palette}
            </div>
            <div style="font-weight: 800; font-size: 0.9rem;">${theme.name}</div>
            
            ${isEquipped ? `
              <div class="badge-gold" style="margin-top: 4px;">ACTIVE</div>
            ` : `
              <button class="btn-secondary" style="padding: 6px 14px; font-size: 0.78rem; width: 100%;" data-action="set-theme" data-id="${theme.id}">
                Apply
              </button>
            `}
          </div>
        `;
      }).join('');
    }
  }

  handleItemAction(action, itemId, cost) {
    if (action === 'buy-skin') {
      if (gameState.unlockSkin(itemId, cost)) {
        soundEngine.playUpgrade();
        particleEngine.spawnConfetti();
        this.render();
        if (this.onUpdateHUD) this.onUpdateHUD();
        if (this.onSkinEquipped) this.onSkinEquipped();
      } else {
        soundEngine.playBlocked();
      }
    } else if (action === 'equip-skin') {
      gameState.equipSkin(itemId);
      soundEngine.playTap();
      this.render();
      if (this.onSkinEquipped) this.onSkinEquipped();
    } else if (action === 'buy-trail') {
      if (gameState.spendCoins(cost)) {
        gameState.data.unlockedTrails.push(itemId);
        gameState.equipTrail(itemId);
        soundEngine.playUpgrade();
        this.render();
        if (this.onUpdateHUD) this.onUpdateHUD();
      } else {
        soundEngine.playBlocked();
      }
    } else if (action === 'equip-trail') {
      gameState.equipTrail(itemId);
      soundEngine.playTap();
      this.render();
    } else if (action === 'set-theme') {
      gameState.setTheme(itemId);
      soundEngine.playTap();
      this.render();
    }
  }
}
