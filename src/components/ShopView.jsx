import React, { useState } from 'react';
import { FaCoins, FaGem } from 'react-icons/fa6';
import { LuSparkles, LuPalette } from 'react-icons/lu';
import { SKINS_CATALOG, TRAILS_CATALOG, THEMES_CATALOG } from '../data/skinsCatalog.js';
import { gameState } from '../engine/GameState.js';
import { soundEngine } from '../audio/SoundSynthesizer.js';
import { particleEngine } from '../fx/ParticleEngine.js';

export function ShopView({ onUpdateHUD, onSkinEquipped }) {
  const [activeCategory, setActiveCategory] = useState('skins');
  const [refresh, setRefresh] = useState(0);

  const {
    coins,
    gems,
    equippedSkin,
    equippedTrail,
    unlockedSkins,
    unlockedTrails,
    currentTheme
  } = gameState.data;

  const handleItemAction = (action, itemId, cost) => {
    if (action === 'buy-skin') {
      if (gameState.unlockSkin(itemId, cost)) {
        soundEngine.playUpgrade();
        particleEngine.spawnConfetti();
        setRefresh((r) => r + 1);
        if (onUpdateHUD) onUpdateHUD();
        if (onSkinEquipped) onSkinEquipped();
      } else {
        soundEngine.playBlocked();
      }
    } else if (action === 'equip-skin') {
      gameState.equipSkin(itemId);
      soundEngine.playTap();
      setRefresh((r) => r + 1);
      if (onSkinEquipped) onSkinEquipped();
    } else if (action === 'buy-trail') {
      if (gameState.unlockTrail(itemId, cost)) {
        soundEngine.playUpgrade();
        particleEngine.spawnConfetti();
        setRefresh((r) => r + 1);
        if (onUpdateHUD) onUpdateHUD();
      } else {
        soundEngine.playBlocked();
      }
    } else if (action === 'equip-trail') {
      gameState.equipTrail(itemId);
      soundEngine.playTap();
      setRefresh((r) => r + 1);
    } else if (action === 'set-theme') {
      gameState.setTheme(itemId);
      soundEngine.playTap();
      setRefresh((r) => r + 1);
    }
  };

  return (
    <div className="content-screen shop-screen" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div className="screen-heading-row">
        <div>
          <h2 style={{ fontSize: '1.5rem' }}>Zen Sanctuary Shop</h2>
          <div className="hud-sub-title">Customize your Arrows, Trails & Aesthetics</div>
        </div>
        <div className="shop-wallet" style={{ display: 'flex', gap: '8px' }}>
          <div className="hud-pill">
            <FaCoins color="#f59e0b" size={16} /> <span>{coins}</span>
          </div>
          <div className="hud-pill">
            <FaGem color="#38bdf8" size={16} /> <span>{gems}</span>
          </div>
        </div>
      </div>

      <div className="segmented-control" style={{ display: 'flex', gap: '8px', background: 'rgba(255, 255, 255, 0.05)', padding: '4px', borderRadius: '16px' }}>
        <button
          className={`btn-secondary ${activeCategory === 'skins' ? 'btn-primary' : ''}`}
          style={{ flex: 1, padding: '10px', fontSize: '0.85rem' }}
          onClick={() => setActiveCategory('skins')}
        >
          Arrow Skins
        </button>
        <button
          className={`btn-secondary ${activeCategory === 'trails' ? 'btn-primary' : ''}`}
          style={{ flex: 1, padding: '10px', fontSize: '0.85rem' }}
          onClick={() => setActiveCategory('trails')}
        >
          Flight Trails
        </button>
        <button
          className={`btn-secondary ${activeCategory === 'themes' ? 'btn-primary' : ''}`}
          style={{ flex: 1, padding: '10px', fontSize: '0.85rem' }}
          onClick={() => setActiveCategory('themes')}
        >
          Themes
        </button>
      </div>

      <div className="skins-grid">
        {activeCategory === 'skins' &&
          SKINS_CATALOG.map((skin) => {
            const isUnlocked = unlockedSkins.includes(skin.id);
            const isEquipped = equippedSkin === skin.id;
            const canAfford = coins >= skin.costCoins;

            return (
              <div key={skin.id} className={`skin-card ${isEquipped ? 'equipped' : ''}`}>
                <div
                  className="skin-preview-box"
                  style={{
                    background: skin.tileBg,
                    border: `1.5px solid ${skin.borderColor}`,
                    boxShadow: skin.glow || 'none'
                  }}
                >
                  <svg style={{ width: '28px', height: '28px', fill: skin.arrowColor }} viewBox="0 0 24 24">
                    <path d="M12 3 L20 12 L15 12 L15 21 L9 21 L9 12 L4 12 Z" />
                  </svg>
                </div>
                <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{skin.name}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{skin.rarity}</div>

                {isEquipped ? (
                  <div className="badge-gold" style={{ marginTop: '4px' }}>
                    EQUIPPED
                  </div>
                ) : isUnlocked ? (
                  <button
                    className="btn-secondary"
                    style={{ padding: '6px 14px', fontSize: '0.78rem', width: '100%' }}
                    onClick={() => handleItemAction('equip-skin', skin.id, 0)}
                  >
                    Equip
                  </button>
                ) : (
                  <button
                    className="btn-primary"
                    style={{ padding: '6px 14px', fontSize: '0.78rem', width: '100%', opacity: canAfford ? 1 : 0.5 }}
                    onClick={() => handleItemAction('buy-skin', skin.id, skin.costCoins)}
                    disabled={!canAfford}
                  >
                    <FaCoins color="#f59e0b" size={14} /> {skin.costCoins}
                  </button>
                )}
              </div>
            );
          })}

        {activeCategory === 'trails' &&
          TRAILS_CATALOG.map((trail) => {
            const isUnlocked = unlockedTrails.includes(trail.id);
            const isEquipped = equippedTrail === trail.id;
            const canAfford = coins >= trail.costCoins;

            return (
              <div key={trail.id} className={`skin-card ${isEquipped ? 'equipped' : ''}`}>
                <div style={{ fontSize: '2.2rem', margin: '8px 0' }}>
                  <LuSparkles color="#ec4899" size={32} />
                </div>
                <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{trail.name}</div>

                {isEquipped ? (
                  <div className="badge-gold" style={{ marginTop: '4px' }}>
                    EQUIPPED
                  </div>
                ) : isUnlocked ? (
                  <button
                    className="btn-secondary"
                    style={{ padding: '6px 14px', fontSize: '0.78rem', width: '100%' }}
                    onClick={() => handleItemAction('equip-trail', trail.id, 0)}
                  >
                    Equip
                  </button>
                ) : (
                  <button
                    className="btn-primary"
                    style={{ padding: '6px 14px', fontSize: '0.78rem', width: '100%', opacity: canAfford ? 1 : 0.5 }}
                    onClick={() => handleItemAction('buy-trail', trail.id, trail.costCoins)}
                    disabled={!canAfford}
                  >
                    <FaCoins color="#f59e0b" size={14} /> {trail.costCoins}
                  </button>
                )}
              </div>
            );
          })}

        {activeCategory === 'themes' &&
          THEMES_CATALOG.map((theme) => {
            const isEquipped = currentTheme === theme.id;
            return (
              <div key={theme.id} className={`skin-card ${isEquipped ? 'equipped' : ''}`}>
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '999px',
                    background: theme.color,
                    border: '2px solid rgba(255,255,255,0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <LuPalette size={24} />
                </div>
                <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{theme.name}</div>

                {isEquipped ? (
                  <div className="badge-gold" style={{ marginTop: '4px' }}>
                    ACTIVE
                  </div>
                ) : (
                  <button
                    className="btn-secondary"
                    style={{ padding: '6px 14px', fontSize: '0.78rem', width: '100%' }}
                    onClick={() => handleItemAction('set-theme', theme.id, 0)}
                  >
                    Apply
                  </button>
                )}
              </div>
            );
          })}
      </div>
    </div>
  );
}
