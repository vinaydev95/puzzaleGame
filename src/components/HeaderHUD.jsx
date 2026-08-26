import React, { useState, useEffect, useRef } from 'react';
import { FaCoins } from 'react-icons/fa6';
import { LuGift, LuSettings } from 'react-icons/lu';

export function HeaderHUD({
  coins,
  levelTitle,
  levelSubTitle,
  onOpenSettings,
  onOpenWheel,
  onOpenLevelSelect,
  canSpin = true
}) {
  const [isPopping, setIsPopping] = useState(false);
  const prevCoinsRef = useRef(coins);

  useEffect(() => {
    if (prevCoinsRef.current !== coins) {
      setIsPopping(true);
      const timer = setTimeout(() => setIsPopping(false), 400);
      prevCoinsRef.current = coins;
      return () => clearTimeout(timer);
    }
  }, [coins]);

  return (
    <header id="header-hud" className="hud-bar">
      <button
        className="hud-center"
        id="hud-level-btn"
        onClick={onOpenLevelSelect}
        aria-label={`Choose a level. Currently ${levelTitle}, ${levelSubTitle}`}
      >
        <span className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M12 3 20 12h-5v9H9v-9H4L12 3Z" />
          </svg>
        </span>
        <span className="hud-level-copy">
          <span className="hud-kicker">ARROW FLOW</span>
          <div className="hud-level-title">{levelTitle}</div>
          <div className="hud-sub-title">{levelSubTitle}</div>
        </span>
      </button>

      <div className="hud-right">
        <div className={`hud-pill hud-coin-pill ${isPopping ? 'anim-pop' : ''}`} id="hud-coins" title="Coins">
          <FaCoins color="#fbbf24" size={15} />
          <span>{coins}</span>
        </div>

        <button
          className={`icon-btn reward-btn ${canSpin ? 'is-ready' : ''}`}
          id="hud-wheel-btn"
          title="Daily Lucky Spin"
          onClick={onOpenWheel}
          aria-label={canSpin ? 'Claim your daily lucky spin' : 'Daily spin already claimed'}
        >
          <LuGift size={19} />
          {canSpin && <span className="reward-dot" aria-hidden="true" />}
        </button>

        <button
          className="icon-btn"
          id="hud-settings-btn"
          title="Settings"
          onClick={onOpenSettings}
          aria-label="Open settings"
        >
          <LuSettings size={19} />
        </button>
      </div>
    </header>
  );
}
