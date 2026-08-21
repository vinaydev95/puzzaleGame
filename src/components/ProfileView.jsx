import React from 'react';
import { LuBrain, LuClock, LuCompass, LuDownload, LuCheck } from 'react-icons/lu';
import { FaWandMagicSparkles, FaCrown } from 'react-icons/fa6';
import { gameState } from '../engine/GameState.js';

export function ProfileView({
  onStartBlitz,
  onStartInfinite,
  onOpenBuilder,
  onOpenPass,
  onInstallApp,
  isInstalled
}) {
  const { brainScore, stats } = gameState.data;
  const seasonTier = Math.min(30, Math.floor((gameState.data.seasonPassXP || 0) / 100));

  return (
    <div className="content-screen profile-screen" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        <div
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '20px',
            background: 'var(--accent-gradient)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--accent-glow)'
          }}
        >
          <LuBrain size={30} color="#ffffff" />
        </div>
        <div>
          <h2 style={{ fontSize: '1.4rem' }}>Flow mastery</h2>
          <div className="hud-sub-title">Puzzle explorer • Rating {brainScore}</div>
        </div>
      </div>

      <div className="profile-quick-actions">
        <button type="button" className="profile-action-card season" onClick={onOpenPass}>
          <span><FaCrown size={19} /></span>
          <div><small>SEASON JOURNEY</small><strong>Tier {seasonTier} rewards</strong></div>
          <b>Open</b>
        </button>
        <button
          type="button"
          className="profile-action-card install"
          onClick={onInstallApp}
          disabled={isInstalled}
        >
          <span>{isInstalled ? <LuCheck size={20} /> : <LuDownload size={20} />}</span>
          <div><small>MOBILE APP</small><strong>{isInstalled ? 'Installed on this device' : 'Install for offline play'}</strong></div>
          <b>{isInstalled ? 'Ready' : 'Install'}</b>
        </button>
      </div>

      <div className="glass-panel" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text-secondary)' }}>
          YOUR PUZZLE STRENGTHS
        </div>

        <div className="iq-stat-row">
          <span>Spatial flow</span>
          <div className="iq-stat-bar">
            <div className="iq-stat-fill" style={{ width: `${Math.min(100, stats.spatialScore / 1.8)}%` }}></div>
          </div>
          <span style={{ fontWeight: 800, color: '#38bdf8' }}>{stats.spatialScore} / 180</span>
        </div>

        <div className="iq-stat-row">
          <span>Solve speed</span>
          <div className="iq-stat-bar">
            <div className="iq-stat-fill" style={{ width: `${Math.min(100, stats.speedScore / 1.8)}%` }}></div>
          </div>
          <span style={{ fontWeight: 800, color: '#a855f7' }}>{stats.speedScore} / 180</span>
        </div>

        <div className="iq-stat-row">
          <span>Pattern accuracy</span>
          <div className="iq-stat-bar">
            <div className="iq-stat-fill" style={{ width: `${Math.min(100, stats.focusScore / 1.8)}%` }}></div>
          </div>
          <span style={{ fontWeight: 800, color: '#10b981' }}>{stats.focusScore} / 180</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
        <div className="glass-panel" style={{ padding: '12px', textAlign: 'center' }}>
          <div style={{ fontSize: '1.3rem', fontWeight: 900, color: '#fbbf24' }}>
            {stats.levelsCompleted}
          </div>
          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 700 }}>
            LEVELS CLEARED
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '12px', textAlign: 'center' }}>
          <div style={{ fontSize: '1.3rem', fontWeight: 900, color: '#38bdf8' }}>
            {stats.arrowsCleared}
          </div>
          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 700 }}>
            ARROWS FLOWN
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '12px', textAlign: 'center' }}>
          <div style={{ fontSize: '1.3rem', fontWeight: 900, color: '#ec4899' }}>
            x{stats.maxCombo || 1}
          </div>
          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 700 }}>
            MAX COMBO
          </div>
        </div>
      </div>

      <div style={{ marginTop: '6px' }}>
        <h3 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>Special Game Modes</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div className="pass-tier-row" style={{ padding: '14px', borderColor: '#f59e0b' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <LuClock size={28} color="#f59e0b" />
              <div>
                <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>60s Speed Blitz Rush</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Fast-paced time attack with combo frenzy</div>
              </div>
            </div>
            <button
              className="btn-primary"
              style={{ padding: '8px 18px', fontSize: '0.82rem', background: 'linear-gradient(135deg, #f59e0b, #ef4444)' }}
              onClick={onStartBlitz}
            >
              Play
            </button>
          </div>

          <div className="pass-tier-row" style={{ padding: '14px', borderColor: '#06b6d4' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <FaWandMagicSparkles size={28} color="#06b6d4" />
              <div>
                <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>Infinite Zen Flow</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Endless peaceful procedural puzzles</div>
              </div>
            </div>
            <button
              className="btn-primary"
              style={{ padding: '8px 18px', fontSize: '0.82rem', background: 'linear-gradient(135deg, #06b6d4, #3b82f6)' }}
              onClick={onStartInfinite}
            >
              Play
            </button>
          </div>

          <div className="pass-tier-row" style={{ padding: '14px', borderColor: '#a855f7' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <LuCompass size={28} color="#a855f7" />
              <div>
                <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>Custom Level Maker</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Design puzzles & test with AI solver</div>
              </div>
            </div>
            <button
              className="btn-primary"
              style={{ padding: '8px 18px', fontSize: '0.82rem', background: 'linear-gradient(135deg, #a855f7, #6366f1)' }}
              onClick={onOpenBuilder}
            >
              Create
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
