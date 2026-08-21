/**
 * main.js
 * Application bootstrap, state initialization, and mode orchestrator.
 */

import { gameState } from './engine/GameState.js';
import { soundEngine } from './audio/SoundSynthesizer.js';
import { particleEngine } from './fx/ParticleEngine.js';
import { CAMPAIGN_LEVELS } from './data/campaignLevels.js';
import { AppNavigation } from './ui/AppNavigation.js';
import { HeaderHUD } from './ui/HeaderHUD.js';
import { BoardView } from './ui/BoardView.js';
import { GardenView } from './ui/GardenView.js';
import { ShopView } from './ui/ShopView.js';
import { DailyView } from './ui/DailyView.js';
import { PassView } from './ui/PassView.js';
import { ProfileView } from './ui/ProfileView.js';
import { BuilderView } from './ui/BuilderView.js';
import { ModalManager } from './ui/Modals.js';
import { BlitzMode } from './modes/BlitzMode.js';
import { ZenInfinite } from './modes/ZenInfinite.js';

class App {
  constructor() {
    this.currentMode = 'campaign'; // 'campaign' | 'daily' | 'blitz' | 'zen' | 'custom'
    this.currentLevelIndex = 0;
    this.blitzEngine = null;

    this.init();
  }

  init() {
    // Apply saved theme
    document.body.className = gameState.data.currentTheme || 'theme-obsidian';

    // Initialize Canvas Particles
    const canvas = document.getElementById('fx-canvas');
    if (canvas) particleEngine.init(canvas);

    // Initialize Modal Manager
    this.modals = new ModalManager({
      onSelectLevel: (lvlId) => this.loadCampaignLevelById(lvlId),
      onNextLevel: () => this.loadNextCampaignLevel(),
      onReplayLevel: () => this.replayCurrentLevel(),
      onUpdateHUD: () => this.updateHUD()
    });

    // Initialize Top Header HUD
    this.hud = new HeaderHUD({
      onOpenSettings: () => this.modals.showSettings(),
      onOpenWheel: () => this.modals.showLuckyWheel(),
      onOpenLevelSelect: () => this.modals.showLevelSelect(this.getCurrentLevelId())
    });

    // Initialize Board View
    this.boardView = new BoardView({
      onLevelComplete: (winData) => this.handleLevelComplete(winData),
      onLevelFailed: () => {}
    });

    // Initialize Garden View
    this.gardenView = new GardenView({
      onUpdateHUD: () => this.updateHUD()
    });

    // Initialize Shop View
    this.shopView = new ShopView({
      onUpdateHUD: () => this.updateHUD(),
      onSkinEquipped: () => this.boardView.renderBoard()
    });

    // Initialize Daily View
    this.dailyView = new DailyView({
      onPlayDailyPuzzle: (puzzle) => this.startDailyPuzzle(puzzle)
    });

    // Initialize Season Pass View
    this.passView = new PassView({
      onUpdateHUD: () => this.updateHUD()
    });

    // Initialize Profile View
    this.profileView = new ProfileView({
      onStartBlitz: () => this.startBlitzMode(),
      onStartInfinite: () => this.startZenInfiniteMode(),
      onOpenBuilder: () => this.navigation.switchTab('builder')
    });

    // Initialize Builder View
    this.builderView = new BuilderView({
      onTestPlayCustomLevel: (puzzle) => this.startCustomPuzzle(puzzle)
    });

    // Initialize Navigation
    this.navigation = new AppNavigation((tabId) => {
      this.handleTabChange(tabId);
    });

    // Toggle Desktop Phone Frame
    document.getElementById('btn-toggle-frame')?.addEventListener('click', () => {
      document.querySelector('.mobile-shell')?.classList.toggle('fullscreen-mode');
    });

    // Register Service Worker for offline PWA
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }

    // Load initial campaign level
    const targetLvl = gameState.data.currentLevel || 1;
    this.loadCampaignLevelById(targetLvl);
  }

  getCurrentLevelId() {
    if (this.currentMode === 'campaign') {
      const lvl = CAMPAIGN_LEVELS[this.currentLevelIndex];
      return lvl ? lvl.id : 1;
    }
    return 1;
  }

  loadCampaignLevelById(levelId) {
    this.currentMode = 'campaign';
    const index = CAMPAIGN_LEVELS.findIndex(l => l.id === levelId);
    this.currentLevelIndex = index !== -1 ? index : 0;
    const level = CAMPAIGN_LEVELS[this.currentLevelIndex];

    this.hud.setLevelInfo(`Level ${level.id}`, level.title || 'Campaign');
    this.boardView.loadLevel(level);
    this.updateHUD();
  }

  loadNextCampaignLevel() {
    this.currentLevelIndex = (this.currentLevelIndex + 1) % CAMPAIGN_LEVELS.length;
    const level = CAMPAIGN_LEVELS[this.currentLevelIndex];
    this.loadCampaignLevelById(level.id);
  }

  replayCurrentLevel() {
    const level = CAMPAIGN_LEVELS[this.currentLevelIndex];
    if (level) {
      this.boardView.loadLevel(level);
    }
  }

  handleLevelComplete(winData) {
    if (this.currentMode === 'blitz') {
      if (this.blitzEngine && this.blitzEngine.isActive) {
        const clearResult = this.blitzEngine.onBoardCleared(this.boardView.comboCount);
        particleEngine.spawnFloatingText(`+${clearResult.points} PTS!`, window.innerWidth / 2, window.innerHeight * 0.45);
        const nextBoard = this.blitzEngine.getNextBoard();
        this.boardView.loadLevel({ id: 'blitz', title: 'Speed Blitz', ...nextBoard });
      }
      return;
    }

    if (this.currentMode === 'zen') {
      particleEngine.spawnConfetti();
      setTimeout(() => {
        const nextZen = ZenInfinite.getInfinitePuzzle(5, 'medium');
        this.boardView.loadLevel({ id: 'zen_inf', title: 'Infinite Zen', ...nextZen });
      }, 1200);
      return;
    }

    // Default Campaign Victory Modal
    this.modals.showVictoryModal(winData);
    this.updateHUD();
  }

  startDailyPuzzle(puzzle) {
    this.currentMode = 'daily';
    this.navigation.switchTab('play');
    this.hud.setLevelInfo(puzzle.title, 'Daily Logic');
    this.boardView.loadLevel(puzzle);
  }

  startBlitzMode() {
    this.currentMode = 'blitz';
    this.navigation.switchTab('play');
    this.hud.setLevelInfo('Speed Blitz (60s)', 'Rush Mode');

    this.blitzEngine = new BlitzMode(
      (timeLeft) => {
        this.hud.setLevelInfo(`Blitz (${timeLeft}s)`, `Score: ${this.blitzEngine.score}`);
      },
      (finalScore, boardsCleared) => {
        alert(`⏰ Time's Up! Final Score: ${finalScore} (${boardsCleared} boards cleared)`);
        this.loadCampaignLevelById(gameState.data.currentLevel);
      }
    );

    this.blitzEngine.start();
    const firstBoard = this.blitzEngine.getNextBoard();
    this.boardView.loadLevel({ id: 'blitz', title: 'Speed Blitz', ...firstBoard });
  }

  startZenInfiniteMode() {
    this.currentMode = 'zen';
    this.navigation.switchTab('play');
    this.hud.setLevelInfo('Infinite Zen', 'Tranquil Flow');
    const puzzle = ZenInfinite.getInfinitePuzzle(5, 'medium');
    this.boardView.loadLevel({ id: 'zen_inf', title: 'Infinite Zen', ...puzzle });
  }

  startCustomPuzzle(puzzle) {
    this.currentMode = 'custom';
    this.navigation.switchTab('play');
    this.hud.setLevelInfo('Custom Test', 'Player Created');
    this.boardView.loadLevel(puzzle);
  }

  handleTabChange(tabId) {
    if (tabId === 'garden') {
      this.gardenView.render();
    } else if (tabId === 'shop') {
      this.shopView.render();
    } else if (tabId === 'daily') {
      this.dailyView.render();
    } else if (tabId === 'pass') {
      this.passView.render();
    } else if (tabId === 'profile') {
      this.profileView.render();
    } else if (tabId === 'builder') {
      this.builderView.render();
    } else if (tabId === 'play') {
      this.updateHUD();
    }
  }

  updateHUD() {
    this.hud.render();
  }
}

// Start application on DOM loaded
window.addEventListener('DOMContentLoaded', () => {
  new App();
});
