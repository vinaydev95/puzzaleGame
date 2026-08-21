import React, { useState } from 'react';
import { FaCoins, FaStar, FaGem, FaCrown, FaBolt, FaTrophy } from 'react-icons/fa6';
import { LuCheck, LuSparkles } from 'react-icons/lu';
import { SEASON_PASS_TIERS, DAILY_QUESTS } from '../data/seasonPassData.js';
import { gameState } from '../engine/GameState.js';
import { soundEngine } from '../audio/SoundSynthesizer.js';
import { particleEngine } from '../fx/ParticleEngine.js';
import { DailyChallengeManager } from '../modes/DailyChallenge.js';

export function PassView({ onUpdateHUD }) {
  const [refresh, setRefresh] = useState(0);

  const { seasonPassXP, claimedPassTiers } = gameState.data;
  const currentTier = Math.min(30, Math.floor(seasonPassXP / 100));
  const tierProgress = currentTier >= 30 ? 100 : seasonPassXP % 100;
  const nextTier = Math.min(30, currentTier + 1);
  const todayKey = DailyChallengeManager.getTodayDateString();
  const dailyProgress = gameState.getDailyQuestProgress(todayKey);

  const getQuestProgress = (quest) => {
    if (quest.id === 'quest_1') return Math.min(quest.target, dailyProgress.arrows || 0);
    if (quest.id === 'quest_2') return Math.min(quest.target, dailyProgress.maxCombo || 0);
    if (quest.id === 'quest_3') return Math.min(quest.target, dailyProgress.campaignLevelIds?.length || 0);
    if (quest.id === 'quest_4') return Math.min(quest.target, dailyProgress.gardenUpgrades || 0);
    return 0;
  };

  const getRewardReactIcon = (type) => {
    if (type === 'coins') return <FaCoins color="#f59e0b" size={18} />;
    if (type === 'stars') return <FaStar color="#fbbf24" size={18} />;
    if (type === 'gems') return <FaGem color="#38bdf8" size={18} />;
    if (type === 'skin') return <LuSparkles color="#ec4899" size={18} />;
    if (type === 'trail') return <FaBolt color="#06b6d4" size={18} />;
    if (type === 'badge') return <FaCrown color="#fbbf24" size={18} />;
    return <FaTrophy color="#fbbf24" size={18} />;
  };

  const handleClaimQuest = (questId, rewardXP) => {
    const quest = DAILY_QUESTS.find((item) => item.id === questId);
    if (!quest || getQuestProgress(quest) < quest.target) {
      soundEngine.playBlocked();
      return;
    }
    if (!gameState.claimDailyQuest(todayKey, questId, rewardXP)) return;
    soundEngine.playUpgrade();
    particleEngine.spawnConfetti();
    setRefresh((r) => r + 1);
    if (onUpdateHUD) onUpdateHUD();
  };

  const handleClaimTier = (tier) => {
    const tierData = SEASON_PASS_TIERS.find((t) => t.tier === tier);
    if (
      tierData &&
      seasonPassXP >= tierData.xpRequired &&
      !gameState.data.claimedPassTiers.includes(tier)
    ) {
      gameState.data.claimedPassTiers.push(tier);
      if (tierData.reward.type === 'coins') gameState.addCoins(tierData.reward.amount);
      else if (tierData.reward.type === 'stars') gameState.addStars(tierData.reward.amount);
      else if (tierData.reward.type === 'gems') gameState.addGems(tierData.reward.amount);
      else if (tierData.reward.type === 'skin' && !gameState.data.unlockedSkins.includes(tierData.reward.id)) gameState.data.unlockedSkins.push(tierData.reward.id);
      else if (tierData.reward.type === 'trail' && !gameState.data.unlockedTrails.includes(tierData.reward.id)) gameState.data.unlockedTrails.push(tierData.reward.id);
      else if (tierData.reward.type === 'badge' && !gameState.data.unlockedBadges.includes(tierData.reward.id)) gameState.data.unlockedBadges.push(tierData.reward.id);

      gameState.save();
      soundEngine.playVictory();
      particleEngine.spawnConfetti();
      setRefresh((r) => r + 1);
      if (onUpdateHUD) onUpdateHUD();
    }
  };

  return (
    <div className="content-screen pass-screen" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div className="screen-heading-row">
        <div>
          <h2 style={{ fontSize: '1.5rem' }}>Season Journey</h2>
          <div className="hud-sub-title">Celestial Awakening • Tier {currentTier}/30</div>
        </div>
        <div className="badge-vip" style={{ fontSize: '0.78rem', padding: '6px 10px', display: 'flex', alignItems: 'center', gap: '4px' }}>
          <FaCrown size={14} />
          <span>FREE TRACK</span>
        </div>
      </div>

      <div
        className="garden-progress-bar-container"
        role="progressbar"
        aria-label="Progress to next season tier"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow={tierProgress}
      >
        <div className="garden-progress-fill" style={{ width: `${tierProgress}%` }}></div>
      </div>
      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'right', marginTop: '-10px' }}>
        {currentTier >= 30 ? 'All 30 tiers unlocked' : `${tierProgress} / 100 XP to Tier ${nextTier}`}
      </div>

      <div>
        <h3 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>Daily Quests</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {DAILY_QUESTS.map((q) => {
            const progress = getQuestProgress(q);
            const isReady = progress >= q.target;
            const isClaimed = gameState.isDailyQuestClaimed(todayKey, q.id);
            return (
            <div key={q.id} className="pass-tier-row">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <LuSparkles color="#ec4899" size={20} />
                <div>
                  <div style={{ fontWeight: 800, fontSize: '0.85rem' }}>{q.title}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    {progress}/{q.target} • +{q.rewardXP} XP
                  </div>
                </div>
              </div>
              <button
                className={isClaimed ? 'btn-secondary' : 'btn-primary'}
                style={{ padding: '6px 14px', fontSize: '0.78rem' }}
                onClick={() => handleClaimQuest(q.id, q.rewardXP)}
                disabled={!isReady || isClaimed}
              >
                {isClaimed ? 'Claimed' : isReady ? 'Claim' : 'In progress'}
              </button>
            </div>
          );})}
        </div>
      </div>

      <div style={{ marginTop: '10px' }}>
        <h3 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>Season Tier Rewards</h3>
        <div className="pass-track-container">
          {SEASON_PASS_TIERS.map((tier) => {
            const isUnlocked = seasonPassXP >= tier.xpRequired;
            const isClaimed = claimedPassTiers.includes(tier.tier);
            const rewardIcon = getRewardReactIcon(tier.reward.type);

            return (
              <div
                key={tier.tier}
                className="pass-tier-row"
                style={tier.isVipTier ? { borderColor: '#ec4899' } : {}}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div className="pass-tier-num">#{tier.tier}</div>
                  <div className="pass-reward-box">
                    {rewardIcon}
                    <span>{tier.reward.name}</span>
                  </div>
                </div>

                {isClaimed ? (
                  <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '2px' }}>
                    <LuCheck size={14} /> CLAIMED
                  </span>
                ) : isUnlocked ? (
                  <button
                    className="btn-primary"
                    style={{ padding: '6px 14px', fontSize: '0.78rem' }}
                    onClick={() => handleClaimTier(tier.tier)}
                  >
                    Claim
                  </button>
                ) : (
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {tier.xpRequired} XP
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
