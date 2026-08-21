/**
 * seasonPassData.js
 * 30-tier Zen Journey Season Pass progression roadmap + daily quests.
 */

export const SEASON_PASS_TIERS = Array.from({ length: 30 }, (_, i) => {
  const tier = i + 1;
  const isVipTier = tier % 5 === 0;

  let reward = { type: 'coins', amount: 50 + tier * 15, name: `${50 + tier * 15} Coins`, icon: '🪙' };

  if (tier === 5) {
    reward = { type: 'skin', id: 'skin_neon', name: 'Laser Cyan Skin', icon: '⚡' };
  } else if (tier === 10) {
    reward = { type: 'trail', id: 'gold', name: 'Golden Trail', icon: '🌟' };
  } else if (tier === 15) {
    reward = { type: 'stars', amount: 15, name: '15 Zen Stars', icon: '⭐' };
  } else if (tier === 20) {
    reward = { type: 'gems', amount: 50, name: '50 Cosmic Gems', icon: '💎' };
  } else if (tier === 25) {
    reward = { type: 'skin', id: 'skin_gold', name: '24K Gold Skin', icon: '👑' };
  } else if (tier === 30) {
    reward = { type: 'badge', id: 'badge_master', name: 'Grandmaster Crown Trophy', icon: '🏆' };
  }

  return {
    tier,
    xpRequired: tier * 100,
    isVipTier,
    reward
  };
});

export const DAILY_QUESTS = [
  { id: 'quest_1', title: 'Clear 30 Arrows', target: 30, current: 0, rewardXP: 60, icon: '🏹' },
  { id: 'quest_2', title: 'Achieve a 4x Combo', target: 4, current: 0, rewardXP: 80, icon: '🔥' },
  { id: 'quest_3', title: 'Complete 2 Campaign Levels', target: 2, current: 0, rewardXP: 100, icon: '✨' },
  { id: 'quest_4', title: 'Upgrade 1 Garden Decor', target: 1, current: 0, rewardXP: 120, icon: '🌸' }
];
