/**
 * Icons.jsx
 * Centralized React Icons registry powered by 'react-icons'.
 * Exports both React JSX components and rendered SVG markup strings.
 */

import React from 'react';
import { renderToString } from 'react-dom/server';

// Lucide & FontAwesome & Ionicons via react-icons
import {
  LuPlay,
  LuUndo2,
  LuRotateCw,
  LuLightbulb,
  LuSettings,
  LuX,
  LuCheck,
  LuBrain,
  LuCalendar,
  LuShoppingBag,
  LuCrown,
  LuSparkles,
  LuFlame,
  LuClock,
  LuPalette,
  LuHeart,
  LuSun,
  LuMoon,
  LuLock,
  LuArrowUp,
  LuArrowRight,
  LuArrowDown,
  LuArrowLeft,
  LuCopy,
  LuDownload,
  LuSearch,
  LuCompass,
  LuFlower2,
  LuLandmark,
  LuDroplets,
  LuTrees
} from 'react-icons/lu';

import {
  FaCoins,
  FaStar,
  FaGem,
  FaFire,
  FaTrophy,
  FaCrown,
  FaShieldHalved,
  FaBrain,
  FaBolt,
  FaDice,
  FaWandMagicSparkles,
  FaCircleQuestion,
  FaToriiGate
} from 'react-icons/fa6';

// Export React Components
export {
  LuPlay,
  LuUndo2,
  LuRotateCw,
  LuLightbulb,
  LuSettings,
  LuX,
  LuCheck,
  LuBrain,
  LuCalendar,
  LuShoppingBag,
  LuCrown,
  LuSparkles,
  LuFlame,
  LuClock,
  LuPalette,
  LuHeart,
  LuSun,
  LuMoon,
  LuLock,
  LuArrowUp,
  LuArrowRight,
  LuArrowDown,
  LuArrowLeft,
  LuCopy,
  LuDownload,
  LuSearch,
  LuCompass,
  LuFlower2,
  LuLandmark,
  LuDroplets,
  LuTrees,
  FaCoins,
  FaStar,
  FaGem,
  FaFire,
  FaTrophy,
  FaCrown,
  FaShieldHalved,
  FaBrain,
  FaBolt,
  FaDice,
  FaWandMagicSparkles,
  FaCircleQuestion,
  FaToriiGate
};

/**
 * Helper to render any React Icon component into clean inline SVG HTML markup string.
 */
export function renderIcon(IconComponent, props = {}) {
  try {
    return renderToString(React.createElement(IconComponent, props));
  } catch (e) {
    return '';
  }
}

/** Pre-rendered React Icon strings for zero-overhead HTML injection */
export const ReactIconHTML = {
  Play: renderIcon(LuPlay, { size: 22 }),
  PlaySmall: renderIcon(LuPlay, { size: 16 }),
  Garden: renderIcon(LuFlower2, { size: 22, color: '#f472b6' }),
  Daily: renderIcon(LuCalendar, { size: 22 }),
  Shop: renderIcon(LuShoppingBag, { size: 22 }),
  Pass: renderIcon(LuCrown, { size: 22 }),
  Brain: renderIcon(LuBrain, { size: 22 }),
  Undo: renderIcon(LuUndo2, { size: 22 }),
  Hint: renderIcon(LuLightbulb, { size: 22 }),
  Restart: renderIcon(LuRotateCw, { size: 22 }),
  Settings: renderIcon(LuSettings, { size: 20 }),
  Close: renderIcon(LuX, { size: 20 }),
  Check: renderIcon(LuCheck, { size: 18 }),
  Coins: renderIcon(FaCoins, { size: 16, color: '#f59e0b' }),
  Stars: renderIcon(FaStar, { size: 16, color: '#fbbf24' }),
  Gems: renderIcon(FaGem, { size: 16, color: '#38bdf8' }),
  Fire: renderIcon(FaFire, { size: 16, color: '#f97316' }),
  Trophy: renderIcon(FaTrophy, { size: 24, color: '#fbbf24' }),
  Crown: renderIcon(FaCrown, { size: 22, color: '#fbbf24' }),
  Sparkles: renderIcon(LuSparkles, { size: 20, color: '#ec4899' }),
  Wheel: renderIcon(FaDice, { size: 20, color: '#f59e0b' }),
  Lock: renderIcon(LuLock, { size: 16 }),
  Clock: renderIcon(LuClock, { size: 18, color: '#f59e0b' }),
  Sun: renderIcon(LuSun, { size: 20, color: '#f59e0b' }),
  Moon: renderIcon(LuMoon, { size: 20, color: '#a855f7' }),
  Palette: renderIcon(LuPalette, { size: 20 }),
  Wand: renderIcon(FaWandMagicSparkles, { size: 20, color: '#a855f7' }),
  Bolt: renderIcon(FaBolt, { size: 18, color: '#06b6d4' }),
  Help: renderIcon(FaCircleQuestion, { size: 18 }),
  Copy: renderIcon(LuCopy, { size: 18 }),
  Import: renderIcon(LuDownload, { size: 18 }),
  Search: renderIcon(LuSearch, { size: 18 }),
  Compass: renderIcon(LuCompass, { size: 22 }),
  Torii: renderIcon(FaToriiGate, { size: 26, color: '#dc2626' }),
  Bonsai: renderIcon(LuTrees, { size: 26, color: '#10b981' }),
  Lantern: renderIcon(LuLandmark, { size: 26, color: '#f59e0b' }),
  Water: renderIcon(LuDroplets, { size: 26, color: '#38bdf8' }),
  Sakura: renderIcon(LuFlower2, { size: 26, color: '#f472b6' })
};
