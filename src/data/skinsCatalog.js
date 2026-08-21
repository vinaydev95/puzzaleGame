/**
 * skinsCatalog.js
 * Visual cosmetics: Arrow tile skins, particle flight trails, and color themes.
 */

export const SKINS_CATALOG = [
  {
    id: 'skin_default',
    name: 'Minimalist Slate',
    rarity: 'Common',
    costCoins: 0,
    icon: '🔷',
    tileBg: 'linear-gradient(145deg, #1e293b, #0f172a)',
    arrowColor: '#38bdf8',
    borderColor: 'rgba(255, 255, 255, 0.12)'
  },
  {
    id: 'skin_glass',
    name: 'Frosted Glass',
    rarity: 'Common',
    costCoins: 80,
    icon: '🧊',
    tileBg: 'linear-gradient(145deg, rgba(255,255,255,0.15), rgba(255,255,255,0.05))',
    arrowColor: '#ffffff',
    borderColor: 'rgba(255, 255, 255, 0.25)'
  },
  {
    id: 'skin_neon',
    name: 'Laser Cyan',
    rarity: 'Rare',
    costCoins: 150,
    icon: '⚡',
    tileBg: 'linear-gradient(145deg, #083344, #051e29)',
    arrowColor: '#06b6d4',
    borderColor: 'rgba(6, 182, 212, 0.5)',
    glow: '0 0 15px #06b6d4'
  },
  {
    id: 'skin_gold',
    name: '24K Golden Foil',
    rarity: 'Epic',
    costCoins: 250,
    icon: '👑',
    tileBg: 'linear-gradient(145deg, #78350f, #451a03)',
    arrowColor: '#fbbf24',
    borderColor: 'rgba(251, 191, 36, 0.6)',
    glow: '0 0 20px #f59e0b'
  },
  {
    id: 'skin_sakura',
    name: 'Sakura Petal',
    rarity: 'Rare',
    costCoins: 160,
    icon: '🌸',
    tileBg: 'linear-gradient(145deg, #502e41, #381f2d)',
    arrowColor: '#f472b6',
    borderColor: 'rgba(244, 114, 182, 0.4)',
    glow: '0 0 15px #f472b6'
  },
  {
    id: 'skin_cyber',
    name: 'Cyber Magenta',
    rarity: 'Epic',
    costCoins: 300,
    icon: '🔮',
    tileBg: 'linear-gradient(145deg, #4a044e, #2e0854)',
    arrowColor: '#ec4899',
    borderColor: 'rgba(236, 72, 153, 0.6)',
    glow: '0 0 20px #ec4899'
  }
];

export const TRAILS_CATALOG = [
  { id: 'default', name: 'Stardust Sparkles', icon: '✨', costCoins: 0, theme: 'default' },
  { id: 'sakura', name: 'Cherry Blossom Petals', icon: '🌸', costCoins: 120, theme: 'sakura' },
  { id: 'gold', name: 'Golden Glitter', icon: '🌟', costCoins: 200, theme: 'gold' },
  { id: 'cyber', name: 'Neon Laser Sparks', icon: '⚡', costCoins: 220, theme: 'cyber' },
  { id: 'fire', name: 'Blazing Embers', icon: '🔥', costCoins: 250, theme: 'fire' }
];

export const THEMES_CATALOG = [
  { id: 'theme-obsidian', name: 'OLED Obsidian', icon: '🌑', color: '#0a0d14' },
  { id: 'theme-light', name: 'Pure Minimal', icon: '☀️', color: '#f1f5f9' },
  { id: 'theme-sakura', name: 'Sakura Mist', icon: '🌸', color: '#2d1822' },
  { id: 'theme-sunset', name: 'Sunset Coral', icon: '🌇', color: '#1c1326' },
  { id: 'theme-cyberpunk', name: 'Cyber Neon', icon: '🏙️', color: '#050811' }
];
