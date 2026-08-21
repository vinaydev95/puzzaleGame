import React, { useState, useMemo } from 'react';
import {
  FaStar, FaCrown, FaCheck, FaLock, FaHammer, FaHouseChimney,
  FaTree, FaTractor, FaPaw, FaLandmark, FaMountain, FaPlaceOfWorship
} from 'react-icons/fa6';
import {
  LuSparkles, LuCheck, LuArrowRight, LuArrowLeft, LuLock,
  LuHammer, LuTrees, LuDroplets, LuWaves, LuFeather, LuFlower2,
  LuLightbulb, LuUtensils, LuPalette, LuMusic, LuGem, LuFlag,
  LuBell, LuMountain, LuBird, LuFlame, LuCompass, LuWrench
} from 'react-icons/lu';
import { GARDEN_DIORAMAS } from '../data/gardenDioramas.js';
import { gameState } from '../engine/GameState.js';
import { soundEngine } from '../audio/SoundSynthesizer.js';
import { particleEngine } from '../fx/ParticleEngine.js';

// Vector Icon Registry
function getElementIcon(iconType, size = 18) {
  switch (iconType) {
    case 'house': return <FaHouseChimney size={size} />;
    case 'temple': return <FaPlaceOfWorship size={size} />;
    case 'tree': return <LuTrees size={size} />;
    case 'water': return <LuDroplets size={size} />;
    case 'transport': return <FaTractor size={size} />;
    case 'field': return <LuSparkles size={size} />;
    case 'fire': return <LuFlame size={size} />;
    case 'tractor': return <FaTractor size={size} />;
    case 'tiger': return <FaPaw size={size} />;
    case 'waterfall': return <LuWaves size={size} />;
    case 'peacock': return <LuFeather size={size} />;
    case 'bamboo': return <LuTrees size={size} />;
    case 'lotus': return <LuFlower2 size={size} />;
    case 'elephant': return <FaPaw size={size} />;
    case 'firefly': return <LuSparkles size={size} />;
    case 'ferris': return <LuCompass size={size} />;
    case 'food': return <LuUtensils size={size} />;
    case 'rangoli': return <LuPalette size={size} />;
    case 'lights': return <LuLightbulb size={size} />;
    case 'shop': return <LuGem size={size} />;
    case 'music': return <LuMusic size={size} />;
    case 'sweets': return <LuSparkles size={size} />;
    case 'fireworks': return <LuSparkles size={size} />;
    case 'jharokha': return <FaLandmark size={size} />;
    case 'carpet': return <LuPalette size={size} />;
    case 'swing': return <LuSparkles size={size} />;
    case 'flags': return <LuFlag size={size} />;
    case 'bridge': return <LuWaves size={size} />;
    case 'bell': return <LuBell size={size} />;
    case 'mountain': return <LuMountain size={size} />;
    case 'eagle': return <LuBird size={size} />;
    default: return <LuSparkles size={size} />;
  }
}

function getWorldIcon(iconName, size = 16) {
  switch (iconName) {
    case 'FaHouseChimney': return <FaHouseChimney size={size} />;
    case 'FaPaw': return <FaPaw size={size} />;
    case 'FaFerrisWheel': return <LuCompass size={size} />;
    case 'FaLandmark': return <FaLandmark size={size} />;
    case 'FaMountain': return <FaMountain size={size} />;
    default: return <LuSparkles size={size} />;
  }
}

export function GardenView({ onUpdateHUD }) {
  const [gardenIdx, setGardenIdx] = useState(0);
  const [selectedDecorId, setSelectedDecorId] = useState('v_hut');
  const [isBuildingAnim, setIsBuildingAnim] = useState(false);
  const [refresh, setRefresh] = useState(0);

  const garden = GARDEN_DIORAMAS[gardenIdx];
  const userProgress = gameState.data.gardenProgress[garden.id] || {};
  const isLocked = garden.unlockStars > 0 && gameState.data.lifetimeStars < garden.unlockStars;

  // Set default selected item when switching worlds
  const currentDecorId = selectedDecorId || garden.decorations[0].id;
  const activeDecor = garden.decorations.find(d => d.id === currentDecorId) || garden.decorations[0];

  // Calculate completion metrics
  const { totalMax, totalCurrent, percent, maxedCount } = useMemo(() => {
    let totalMax = 0;
    let totalCurrent = 0;
    let maxedCount = 0;
    garden.decorations.forEach(d => {
      totalMax += d.maxLevel;
      const lvl = userProgress[d.id] || 0;
      totalCurrent += lvl;
      if (lvl >= d.maxLevel) maxedCount++;
    });
    return {
      totalMax,
      totalCurrent,
      percent: totalMax > 0 ? Math.round((totalCurrent / totalMax) * 100) : 0,
      maxedCount
    };
  }, [garden, userProgress, refresh]);

  const activeLevel = userProgress[activeDecor.id] || 0;
  const isMaxLevel = activeLevel >= activeDecor.maxLevel;
  const canAfford = gameState.data.stars >= activeDecor.costStars;

  const handleConstruct = (decorId, cost) => {
    if (isLocked || gameState.data.stars < cost) {
      soundEngine.playBlocked();
      return;
    }
    setIsBuildingAnim(true);
    const success = gameState.upgradeGardenDecor(garden.id, decorId, cost);
    if (success) {
      soundEngine.playUpgrade();
      particleEngine.spawnConfetti(window.innerWidth / 2, window.innerHeight * 0.3);
      setTimeout(() => setIsBuildingAnim(false), 600);
      setRefresh(r => r + 1);
      if (onUpdateHUD) onUpdateHUD();
    } else {
      setIsBuildingAnim(false);
    }
  };

  const nextWorld = () => {
    const nextIdx = (gardenIdx + 1) % GARDEN_DIORAMAS.length;
    setGardenIdx(nextIdx);
    setSelectedDecorId(GARDEN_DIORAMAS[nextIdx].decorations[0].id);
    soundEngine.playTap();
  };

  const prevWorld = () => {
    const prevIdx = (gardenIdx - 1 + GARDEN_DIORAMAS.length) % GARDEN_DIORAMAS.length;
    setGardenIdx(prevIdx);
    setSelectedDecorId(GARDEN_DIORAMAS[prevIdx].decorations[0].id);
    soundEngine.playTap();
  };

  return (
    <div className="builder-screen">
      {/* ─── Top World Switcher Ribbon ─── */}
      <header className="builder-top-ribbon">
        <div className="world-selector-tabs">
          {GARDEN_DIORAMAS.map((g, i) => {
            const isSelected = i === gardenIdx;
            const isWorldLocked = g.unlockStars > 0 && gameState.data.lifetimeStars < g.unlockStars;
            return (
              <button
                key={g.id}
                className={`world-tab-btn ${isSelected ? 'active' : ''} ${isWorldLocked ? 'locked' : ''}`}
                onClick={() => {
                  setGardenIdx(i);
                  setSelectedDecorId(g.decorations[0].id);
                  soundEngine.playTap();
                }}
              >
                <span className="world-tab-icon">{getWorldIcon(g.icon, 14)}</span>
                <span className="world-tab-name">{g.name.split(' ')[0]}</span>
                {isWorldLocked && <FaLock className="world-tab-lock" size={9} />}
              </button>
            );
          })}
        </div>
      </header>

      {/* ─── Pristine 3D Diorama Viewport (Clean of Emoji Blobs) ─── */}
      <section className="builder-viewport-wrap">
        <div
          className="builder-viewport"
          style={{
            backgroundImage: `url(${garden.bgImage})`,
            filter: `brightness(${0.85 + (percent * 0.0025)}) contrast(${0.95 + (percent * 0.001)})`
          }}
        >
          {/* Top Glass HUD Bar */}
          <div className="viewport-hud-top">
            <div className="hud-sanctuary-info">
              <span className="hud-realm-badge">SANCTUARY {gardenIdx + 1} OF 5</span>
              <h2 className="hud-realm-title">{garden.name}</h2>
            </div>

            <div className="hud-stars-box">
              <FaStar className="gold-star" size={13} />
              <span className="stars-count">{gameState.data.stars}</span>
            </div>
          </div>

          {/* Quick World Nav Left/Right */}
          <button className="viewport-arrow-btn left" onClick={prevWorld} aria-label="Previous Realm">
            <LuArrowLeft size={16} />
          </button>
          <button className="viewport-arrow-btn right" onClick={nextWorld} aria-label="Next Realm">
            <LuArrowRight size={16} />
          </button>

          {/* Architectural Target Reticle on Currently Focused Structure */}
          {!isLocked && activeDecor && (
            <div
              className={`architectural-focus-marker ${isBuildingAnim ? 'building' : ''}`}
              style={{ left: `${activeDecor.posX}%`, top: `${activeDecor.posY}%` }}
            >
              <div className="reticle-ring" />
              <div className="reticle-dot" />
              <div className="reticle-label-flag">
                <span className="flag-icon">{getElementIcon(activeDecor.iconType, 11)}</span>
                <span className="flag-text">{activeDecor.name}</span>
                <span className="flag-lvl">{activeLevel > 0 ? `Lvl ${activeLevel}` : 'New'}</span>
              </div>
            </div>
          )}

          {/* Construction Dust/Sparkle Effect during Build */}
          {isBuildingAnim && (
            <div
              className="construction-spark-burst"
              style={{ left: `${activeDecor.posX}%`, top: `${activeDecor.posY}%` }}
            >
              <LuHammer className="hammer-anim" size={26} />
            </div>
          )}

          {/* Locked Viewport Overlay */}
          {isLocked && (
            <div className="viewport-locked-shield">
              <div className="locked-shield-card">
                <FaLock className="locked-gold-icon" size={24} />
                <h3 className="shield-title">Realm Locked</h3>
                <p className="shield-text">Collect {garden.unlockStars} ⭐ to begin construction</p>
                <div className="shield-meter-bg">
                  <div
                    className="shield-meter-fill"
                    style={{ width: `${Math.min(100, Math.round((gameState.data.lifetimeStars / garden.unlockStars) * 100))}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Bottom Viewport Status Banner */}
          <div className="viewport-hud-bottom">
            <div className="status-row">
              <span className="status-percent-label">
                {percent === 100 ? '✨ 100% Master Sanctuary Restored' : `Restoration Progress: ${percent}%`}
              </span>
              <span className="status-units-label">{maxedCount}/{garden.decorations.length} Completed</span>
            </div>
            <div className="status-progress-track">
              <div
                className="status-progress-fill"
                style={{
                  width: `${percent}%`,
                  background: percent === 100
                    ? 'linear-gradient(90deg, #10b981 0%, #34d399 100%)'
                    : 'linear-gradient(90deg, #f59e0b 0%, #6366f1 50%, #ec4899 100%)'
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ─── Active Construction Studio Panel (Step-by-Step Blueprint Desk) ─── */}
      {!isLocked && (
        <section className="construction-studio-card">
          <div className="studio-card-header">
            <div className="studio-icon-plate">
              {getElementIcon(activeDecor.iconType, 20)}
            </div>

            <div className="studio-header-texts">
              <div className="studio-title-line">
                <h3 className="studio-element-name">{activeDecor.name}</h3>
                <span className={`studio-phase-pill ${isMaxLevel ? 'mastered' : activeLevel > 0 ? 'building' : 'blueprint'}`}>
                  {isMaxLevel ? '★ MASTERED' : activeLevel > 0 ? `PHASE ${activeLevel}/${activeDecor.maxLevel}` : 'BLUEPRINT'}
                </span>
              </div>
              <p className="studio-element-sub">{activeDecor.subtitle}</p>
            </div>
          </div>

          {/* Step-by-Step Construction Stepper */}
          <div className="studio-stepper-track">
            {activeDecor.stages.map((stageText, idx) => {
              const stageNum = idx + 1;
              const isCompleted = stageNum <= activeLevel;
              const isCurrent = stageNum === activeLevel + 1;

              return (
                <div
                  key={idx}
                  className={`stepper-node ${isCompleted ? 'done' : isCurrent ? 'current' : 'pending'}`}
                >
                  <div className="stepper-dot">
                    {isCompleted ? <LuCheck size={10} /> : <span>{stageNum}</span>}
                  </div>
                  {idx < activeDecor.stages.length - 1 && (
                    <div className={`stepper-connector ${isCompleted ? 'done' : ''}`} />
                  )}
                </div>
              );
            })}
          </div>

          {/* Current & Next Stage Narrative Description */}
          <div className="studio-stage-narrative">
            <div className="narrative-tag">
              <LuWrench size={12} className="wrench-icon" />
              <span>
                {isMaxLevel
                  ? 'FINAL MASTER LEVEL REACHED'
                  : activeLevel === 0
                  ? 'INITIAL PHASE TO BUILD'
                  : `NEXT STEP (PHASE ${activeLevel + 1})`}
              </span>
            </div>
            <p className="narrative-text">
              {isMaxLevel
                ? activeDecor.stages[activeDecor.maxLevel - 1]
                : activeDecor.stages[activeLevel]}
            </p>
          </div>

          {/* Construct / Upgrade Action Bar */}
          <div className="studio-action-row">
            {isMaxLevel ? (
              <div className="studio-mastered-banner">
                <FaCrown size={14} className="crown-icon" />
                <span>STRUCTURE 100% RESTORED & MASTERED</span>
              </div>
            ) : (
              <button
                className={`studio-construct-btn ${canAfford ? 'ready' : 'need-stars'}`}
                onClick={() => handleConstruct(activeDecor.id, activeDecor.costStars)}
                disabled={!canAfford || isBuildingAnim}
              >
                <div className="btn-left">
                  <FaHammer className="btn-hammer" size={15} />
                  <span className="btn-text">
                    {activeLevel === 0 ? 'CONSTRUCT PHASE 1' : `BUILD PHASE ${activeLevel + 1}`}
                  </span>
                </div>
                <div className="btn-price-tag">
                  <FaStar size={12} color="#fbbf24" />
                  <span>{activeDecor.costStars} Stars</span>
                </div>
              </button>
            )}
          </div>
        </section>
      )}

      {/* ─── Blueprint Catalog Section (Step-by-step element list) ─── */}
      <section className="catalog-section">
        <div className="catalog-header">
          <span className="catalog-title">
            <LuSparkles size={13} className="catalog-sparkle" />
            {garden.name.toUpperCase()} BLUEPRINTS & SITES
          </span>
          <span className="catalog-count">{garden.decorations.length} Structures</span>
        </div>

        <div className="catalog-grid">
          {garden.decorations.map(decor => {
            const lvl = userProgress[decor.id] || 0;
            const isMax = lvl >= decor.maxLevel;
            const isSelected = decor.id === activeDecor.id;
            const canBuy = gameState.data.stars >= decor.costStars;

            return (
              <div
                key={decor.id}
                className={`catalog-item-tile ${isSelected ? 'active-target' : ''} ${isMax ? 'mastered' : lvl > 0 ? 'in-progress' : 'unbuilt'}`}
                onClick={() => {
                  if (!isLocked) {
                    setSelectedDecorId(decor.id);
                    soundEngine.playTap();
                  }
                }}
              >
                <div className="tile-icon-header">
                  <div className="tile-vector-badge">
                    {getElementIcon(decor.iconType, 16)}
                  </div>
                  <span className="tile-phase-indicator">
                    {isMax ? '★ MAX' : lvl > 0 ? `${lvl}/${decor.maxLevel}` : '0/5'}
                  </span>
                </div>

                <div className="tile-name-wrap">
                  <h4 className="tile-title">{decor.name}</h4>
                  <p className="tile-subtitle">{decor.subtitle}</p>
                </div>

                {/* Mini 5-phase progress ticks */}
                <div className="tile-step-ticks">
                  {Array.from({ length: decor.maxLevel }, (_, i) => (
                    <span
                      key={i}
                      className={`step-tick ${i < lvl ? 'filled' : ''}`}
                    />
                  ))}
                </div>

                <div className="tile-action-wrap">
                  {isMax ? (
                    <span className="tile-master-badge">
                      <LuCheck size={11} /> RESTORED
                    </span>
                  ) : (
                    <button
                      className={`tile-quick-build-btn ${canBuy && !isLocked ? 'can-act' : 'disabled'}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedDecorId(decor.id);
                        handleConstruct(decor.id, decor.costStars);
                      }}
                    >
                      <span>{lvl === 0 ? 'Build' : 'Upgrade'}</span>
                      <div className="price-bubble">
                        <FaStar size={9} color="#fbbf24" />
                        <span>{decor.costStars}</span>
                      </div>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
