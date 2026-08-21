import React, { useState, useEffect, useRef } from 'react';
import { FaCoins, FaStar, FaGem, FaDice, FaTrophy } from 'react-icons/fa6';
import { LuX, LuBrain, LuSettings } from 'react-icons/lu';
import { CAMPAIGN_LEVELS } from '../data/campaignLevels.js';
import { gameState } from '../engine/GameState.js';
import { soundEngine } from '../audio/SoundSynthesizer.js';
import { particleEngine } from '../fx/ParticleEngine.js';
import { DailyChallengeManager } from '../modes/DailyChallenge.js';

export function Modals({
  modalType,
  modalData,
  onClose,
  onNextLevel,
  onReplayLevel,
  onSelectLevel,
  onUpdateHUD
}) {
  const [wheelPayout, setWheelPayout] = useState('');
  const [isSpinning, setIsSpinning] = useState(false);
  const wheelCanvasRef = useRef(null);
  const currentRotationRef = useRef(0);
  const isSpinningRef = useRef(false);
  const modalCardRef = useRef(null);
  const previousFocusRef = useRef(null);
  const todayKey = DailyChallengeManager.getTodayDateString();
  const canSpin = gameState.canUseDailySpin(todayKey);

  useEffect(() => {
    if (modalType === 'wheel' && wheelCanvasRef.current) {
      drawWheel();
      setWheelPayout(canSpin ? '' : 'Today’s spin is already claimed. Come back tomorrow!');
    }
    if (!modalType) return undefined;

    previousFocusRef.current = document.activeElement;
    window.setTimeout(() => modalCardRef.current?.focus(), 0);
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isSpinningRef.current) onClose();
      if (event.key === 'Tab' && modalCardRef.current) {
        const focusable = Array.from(
          modalCardRef.current.querySelectorAll(
            'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusable.length === 0) {
          event.preventDefault();
          modalCardRef.current.focus();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [modalType]);

  const drawWheel = () => {
    const canvas = wheelCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const rewardsList = [
      { text: '50 Coins', color: '#6366f1' },
      { text: '5 Stars', color: '#fbbf24' },
      { text: '100 Coins', color: '#a855f7' },
      { text: '20 Gems', color: '#06b6d4' },
      { text: '150 Coins', color: '#ec4899' },
      { text: '10 Stars', color: '#f59e0b' },
      { text: '250 Coins', color: '#10b981' },
      { text: '50 Gems', color: '#f43f5e' }
    ];
    const totalSlices = rewardsList.length;
    const sliceAngle = (Math.PI * 2) / totalSlices;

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

  const spinWheel = () => {
    if (isSpinning || !gameState.markDailySpinUsed(todayKey)) {
      setWheelPayout('Today’s spin is already claimed. Come back tomorrow!');
      return;
    }
    setIsSpinning(true);
    isSpinningRef.current = true;
    soundEngine.init();
    soundEngine.playUpgrade();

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

    const totalSlices = rewardsList.length;
    const prizeIndex = Math.floor(Math.random() * totalSlices);
    const prize = rewardsList[prizeIndex];

    // Grant synchronously so a backgrounded/closed app cannot consume the
    // once-daily spin without preserving its reward.
    if (prize.type === 'coins') gameState.addCoins(prize.amount);
    else if (prize.type === 'stars') gameState.addStars(prize.amount);
    else if (prize.type === 'gems') gameState.addGems(prize.amount);
    if (onUpdateHUD) onUpdateHUD();

    const fullSpins = 5 + Math.floor(Math.random() * 3);
    const targetAngle =
      fullSpins * 360 +
      (360 - (prizeIndex * (360 / totalSlices) + 360 / (totalSlices * 2)) - 90);
    currentRotationRef.current += targetAngle;

    if (wheelCanvasRef.current) {
      wheelCanvasRef.current.style.transform = `rotate(${currentRotationRef.current}deg)`;
    }

    for (let i = 0; i < 25; i++) {
      setTimeout(() => soundEngine.playSpinTick(), i * (75 + i * 3.5));
    }

    setTimeout(() => {
      setIsSpinning(false);
      isSpinningRef.current = false;
      soundEngine.playVictory();
      particleEngine.spawnConfetti();

      setWheelPayout(`Won ${prize.text}! Added to balance.`);
    }, 4000);
  };

  if (!modalType) return null;

  return (
    <div className="modal-overlay active">
      <div
        className="modal-card"
        ref={modalCardRef}
        role="dialog"
        aria-modal="true"
        aria-label={modalType === 'victory' ? 'Level completed' : modalType === 'settings' ? 'Game settings' : 'Game dialog'}
        tabIndex="-1"
      >
        <button className="modal-close-btn" onClick={onClose} aria-label="Close dialog" disabled={isSpinning}>
          <LuX size={20} />
        </button>

        {modalType === 'victory' && modalData && (
          <div>
            <div style={{ fontSize: '2.2rem', marginTop: '4px' }}>🎉</div>
            <span className="modal-kicker">FLOW COMPLETE</span>
            <h2 style={{ fontSize: '1.6rem', marginTop: '4px' }}>Beautifully solved</h2>
            <div className="hud-sub-title">
              Level {modalData.levelId} Solved in {modalData.timeSeconds}s
            </div>

            <div className="victory-stars">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className={`star-icon ${i <= modalData.stars ? 'filled' : ''}`}
                >
                  <FaStar size={36} color={i <= modalData.stars ? '#fbbf24' : 'rgba(255,255,255,0.15)'} />
                </div>
              ))}
            </div>

            <div className="iq-meter-box">
              <div className="iq-score-title">
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <LuBrain size={20} />
                  <span>Logic flow rating</span>
                </div>
                <span className="iq-score-value">
                  {modalData.rewards?.newBrainScore || gameState.data.brainScore}{' '}
                  <small style={{ fontSize: '0.8rem', color: '#10b981' }}>
                    (+{modalData.rewards?.iqGain ?? 15})
                  </small>
                </span>
              </div>

              <div className="iq-stat-row">
                <span>Spatial Logic</span>
                <div className="iq-stat-bar">
                  <div
                    className="iq-stat-fill"
                    style={{ width: `${Math.min(100, gameState.data.stats.spatialScore / 1.8)}%` }}
                  ></div>
                </div>
                <span>{gameState.data.stats.spatialScore}</span>
              </div>

              <div className="iq-stat-row">
                <span>Processing Speed</span>
                <div className="iq-stat-bar">
                  <div
                    className="iq-stat-fill"
                    style={{ width: `${Math.min(100, gameState.data.stats.speedScore / 1.8)}%` }}
                  ></div>
                </div>
                <span>{gameState.data.stats.speedScore}</span>
              </div>
            </div>

            <div className="victory-rewards">
              <div className="reward-badge">
                <FaCoins color="#f59e0b" size={16} />
                <span>+{modalData.rewards?.coinsWon ?? 0}</span>
              </div>
              <div className="reward-badge">
                <FaStar color="#fbbf24" size={16} />
                <span>+{modalData.rewards?.starsWon ?? 0}</span>
              </div>
            </div>

            {!modalData.rewards?.isFirstClear && modalData.rewards?.coinsWon === 0 && (
              <p className="mastery-note">Best reward already secured — replay for a faster personal best.</p>
            )}

            <div style={{ display: 'flex', gap: '12px', width: '100%' }}>
              <button className="btn-secondary" style={{ flex: 1 }} onClick={onReplayLevel}>
                Replay
              </button>
              <button className="btn-primary" style={{ flex: 2 }} onClick={onNextLevel}>
                Next Level →
              </button>
            </div>
          </div>
        )}

        {modalType === 'dailyVictory' && modalData && (
          <div className="result-modal-content">
            <span className="result-icon daily"><LuSparkles size={31} /></span>
            <span className="modal-kicker">DAILY STAGE {modalData.stage}</span>
            <h2>Daily flow secured</h2>
            <p>
              {modalData.rewards?.alreadyCompleted
                ? 'Practice complete. Today’s reward for this stage was already secured.'
                : modalData.rewards?.allStagesComplete
                ? 'All three stages are complete. Your trophy journey grew today.'
                : 'A calm step forward. The next stage is now open.'}
            </p>
            <div className="result-stat-grid">
              <div><strong>{modalData.timeSeconds}s</strong><span>SOLVE TIME</span></div>
              <div><strong>{modalData.stars}/3</strong><span>FOCUS</span></div>
              <div><strong>x{modalData.combo || 1}</strong><span>FLOW</span></div>
            </div>
            <div className="victory-rewards">
              <div className="reward-badge"><FaCoins color="#f6c568" /> +{modalData.rewards?.coinsWon || 0}</div>
              {modalData.rewards?.starsWon > 0 && (
                <div className="reward-badge"><FaStar color="#f6c568" /> +{modalData.rewards.starsWon}</div>
              )}
            </div>
            <div className="result-actions">
              {!modalData.rewards?.alreadyCompleted && (
                <button className="btn-secondary" onClick={onReplayLevel}>Replay</button>
              )}
              <button className="btn-primary" style={modalData.rewards?.alreadyCompleted ? { gridColumn: '1 / -1' } : undefined} onClick={onNextLevel}>Back to daily</button>
            </div>
          </div>
        )}

        {modalType === 'customVictory' && modalData && (
          <div className="result-modal-content">
            <span className="result-icon custom"><LuBrain size={31} /></span>
            <span className="modal-kicker">CREATOR LAB</span>
            <h2>Your puzzle works</h2>
            <p>It plays cleanly from start to finish. Keep refining it or share the level code.</p>
            <div className="result-stat-grid two">
              <div><strong>{modalData.timeSeconds}s</strong><span>SOLVE TIME</span></div>
              <div><strong>{modalData.arrowCount}</strong><span>ARROWS</span></div>
            </div>
            <div className="result-actions">
              <button className="btn-secondary" onClick={onReplayLevel}>Replay</button>
              <button className="btn-primary" onClick={onNextLevel}>Back to creator</button>
            </div>
          </div>
        )}

        {modalType === 'blitzResult' && modalData && (
          <div className="result-modal-content">
            <span className="result-icon blitz"><FaTrophy size={30} /></span>
            <span className="modal-kicker">60 SECOND BLITZ</span>
            <h2>{modalData.isNewBest ? 'New personal best!' : 'Strong run'}</h2>
            <p>You kept the board moving under pressure.</p>
            <div className="blitz-score">{modalData.finalScore.toLocaleString()}</div>
            <span className="blitz-score-label">TOTAL SCORE</span>
            <div className="result-stat-grid two">
              <div><strong>{modalData.boardsCleared}</strong><span>BOARDS</span></div>
              <div><strong>+{modalData.coinsWon}</strong><span>COINS</span></div>
            </div>
            <button className="btn-primary result-full-button" onClick={onClose}>Continue</button>
          </div>
        )}

        {modalType === 'campaignComplete' && (
          <div className="result-modal-content">
            <span className="result-icon campaign"><FaTrophy size={31} /></span>
            <span className="modal-kicker">100 LEVELS MASTERED</span>
            <h2>Celestial Grandmaster</h2>
            <p>You completed the full Arrow Flow journey. Your best times and stars remain ready to improve.</p>
            <div className="campaign-crown">✦</div>
            <button className="btn-primary result-full-button" onClick={onClose}>Keep exploring</button>
          </div>
        )}

        {modalType === 'install' && (
          <div className="result-modal-content">
            <span className="result-icon custom"><LuSettings size={31} /></span>
            <span className="modal-kicker">MOBILE APP</span>
            <h2>Install Arrow Flow</h2>
            <p>Your browser can place the game on your home screen for a full-screen, offline-friendly experience.</p>
            <ol className="install-steps">
              <li><span>1</span><div><strong>Open the browser menu</strong><small>Look for the share icon or the three-dot menu.</small></div></li>
              <li><span>2</span><div><strong>Choose “Add to Home Screen”</strong><small>On some Android devices it appears as “Install app”.</small></div></li>
              <li><span>3</span><div><strong>Launch from your new icon</strong><small>The game opens full-screen and keeps working offline.</small></div></li>
            </ol>
            <button className="btn-primary result-full-button" onClick={onClose}>Got it</button>
          </div>
        )}

        {modalType === 'wheel' && (
          <div>
            <h2 style={{ fontSize: '1.5rem' }}>Daily Lucky Spin</h2>
            <div className="hud-sub-title">Spin for Coins, Zen Stars & Cosmic Gems!</div>

            <div className="wheel-container">
              <svg className="wheel-pointer" viewBox="0 0 24 24" fill="#fbbf24">
                <polygon points="12 24 4 4 20 4 12 24" />
              </svg>

              <canvas
                ref={wheelCanvasRef}
                className="wheel-canvas"
                width="260"
                height="260"
              ></canvas>

              <button className="wheel-center-btn" onClick={spinWheel} disabled={isSpinning || !canSpin}>
                {isSpinning ? '...' : canSpin ? 'SPIN' : 'DONE'}
              </button>
            </div>

            <div style={{ fontWeight: 800, color: '#10b981', minHeight: '24px' }} aria-live="polite">
              {wheelPayout}
            </div>
          </div>
        )}

        {modalType === 'levels' && (
          <div>
            <h2 style={{ fontSize: '1.5rem' }}>Select Level</h2>
            <div className="hud-sub-title">100+ Handcrafted & Boss Challenges</div>

            <div className="level-select-grid">
              {CAMPAIGN_LEVELS.map((lvl) => {
                const isUnlocked = lvl.id <= gameState.data.maxUnlockedLevel;
                const isCurrent = lvl.id === modalData?.currentLevelId;
                const stars = gameState.data.levelStars[lvl.id] || 0;

                return (
                  <button
                    type="button"
                    key={lvl.id}
                    className={`level-card ${isUnlocked ? '' : 'locked'} ${isCurrent ? 'current' : ''}`}
                    onClick={() => {
                      if (isUnlocked && onSelectLevel) onSelectLevel(lvl.id);
                    }}
                    disabled={!isUnlocked}
                    aria-label={`Level ${lvl.id}, ${lvl.title}, ${isUnlocked ? `${stars} stars earned` : 'locked'}`}
                  >
                    <div className="level-num">{lvl.id}</div>
                    <div className="level-stars">
                      <span className={`level-star-micro ${stars >= 1 ? 'filled' : ''}`}>★</span>
                      <span className={`level-star-micro ${stars >= 2 ? 'filled' : ''}`}>★</span>
                      <span className={`level-star-micro ${stars >= 3 ? 'filled' : ''}`}>★</span>
                    </div>
                    {lvl.isBoss && (
                      <span style={{ fontSize: '0.6rem', color: '#ef4444', fontWeight: 800 }}>
                        BOSS
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {modalType === 'settings' && (
          <div>
            <h2 style={{ fontSize: '1.5rem' }}>Game Settings</h2>
            <div className="hud-sub-title">Audio, Haptics & Relax Mode</div>

            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '12px', margin: '16px 0' }}>
              <div className="pass-tier-row">
                <span>🔊 Sound Effects</span>
                <button
                  className="btn-secondary"
                  style={{ padding: '6px 16px' }}
                  onClick={() => {
                    const isMuted = soundEngine.toggleMute();
                    gameState.data.settings.soundEnabled = !isMuted;
                    gameState.save();
                    onUpdateHUD();
                  }}
                  role="switch"
                  aria-checked={!soundEngine.isMuted}
                >
                  {soundEngine.isMuted ? 'OFF' : 'ON'}
                </button>
              </div>

              <div className="pass-tier-row">
                <span>📳 Haptic Vibrations</span>
                <button
                  className="btn-secondary"
                  style={{ padding: '6px 16px' }}
                  onClick={() => {
                    soundEngine.hapticsEnabled = !soundEngine.hapticsEnabled;
                    gameState.data.settings.hapticsEnabled = soundEngine.hapticsEnabled;
                    gameState.save();
                    onUpdateHUD();
                  }}
                  role="switch"
                  aria-checked={soundEngine.hapticsEnabled}
                >
                  {soundEngine.hapticsEnabled ? 'ON' : 'OFF'}
                </button>
              </div>

              <div className="pass-tier-row">
                <div>
                  <div style={{ fontWeight: 700 }}>🧘 Relaxed Zen Mode</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    Blocked taps do not reduce focus stars
                  </div>
                </div>
                <button
                  className="btn-secondary"
                  style={{ padding: '6px 16px' }}
                  onClick={() => {
                    gameState.data.isZenMode = !gameState.data.isZenMode;
                    gameState.save();
                    onUpdateHUD();
                  }}
                  role="switch"
                  aria-checked={gameState.data.isZenMode}
                >
                  {gameState.data.isZenMode ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>

            <div className="how-to-card">
              <LuBrain size={22} />
              <div>
                <strong>How to find a move</strong>
                <span>Follow an arrow to the board edge. If its lane is empty, it can fly. If not, clear the blocker first.</span>
              </div>
            </div>

            <button className="btn-primary" style={{ width: '100%' }} onClick={onClose}>
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
