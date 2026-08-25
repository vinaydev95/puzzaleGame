import React, { useState, useEffect, useRef, useCallback } from 'react';
import { gameState } from './engine/GameState.js';
import { particleEngine } from './fx/ParticleEngine.js';
import { soundEngine } from './audio/SoundSynthesizer.js';
import { CAMPAIGN_LEVELS, CAMPAIGN_WORLDS } from './data/campaignLevels.js';
import { HeaderHUD } from './components/HeaderHUD.jsx';
import { BottomNav } from './components/BottomNav.jsx';
import { BoardView } from './components/BoardView.jsx';
import { GardenView } from './components/GardenView.jsx';
import { ShopView } from './components/ShopView.jsx';
import { DailyView } from './components/DailyView.jsx';
import { PassView } from './components/PassView.jsx';
import { ProfileView } from './components/ProfileView.jsx';
import { BuilderView } from './components/BuilderView.jsx';
import { Modals } from './components/Modals.jsx';
import { BlitzMode } from './modes/BlitzMode.js';
import { ZenInfinite } from './modes/ZenInfinite.js';
import { DailyChallengeManager } from './modes/DailyChallenge.js';

export function App() {
  const [activeTab, setActiveTab] = useState('play');
  const [currentMode, setCurrentMode] = useState('campaign'); // 'campaign' | 'daily' | 'blitz' | 'zen' | 'custom'
  const [currentLevelIndex, setCurrentLevelIndex] = useState(0);
  const [levelData, setLevelData] = useState(() => CAMPAIGN_LEVELS[0]);
  const [hudTitle, setHudTitle] = useState('First Steps');
  const [hudSubTitle, setHudSubTitle] = useState('Level 1 · Zen Meadow');
  const [modalState, setModalState] = useState({ type: null, data: null });
  const [installPrompt, setInstallPrompt] = useState(null);
  const [applyAppUpdate, setApplyAppUpdate] = useState(null);
  const [isInstalled, setIsInstalled] = useState(
    () =>
      window.matchMedia?.('(display-mode: standalone)').matches ||
      window.navigator.standalone === true ||
      window.Capacitor?.isNativePlatform?.() === true
  );
  const [refresh, setRefresh] = useState(0);
  const [resumeSession, setResumeSession] = useState(() => gameState.getActivePuzzleSession());
  const [isBootstrappingPuzzle, setIsBootstrappingPuzzle] = useState(true);
  const [boardInstance, setBoardInstance] = useState(0);
  const [puzzleSessionToken, setPuzzleSessionToken] = useState(0);

  const canvasRef = useRef(null);
  const blitzEngineRef = useRef(null);
  const zenAdvanceTimeoutRef = useRef(null);
  const activeSessionStartedRef = useRef(Date.now());
  const puzzleSessionTokenRef = useRef(0);

  const clearResumableSession = useCallback(() => {
    puzzleSessionTokenRef.current += 1;
    setPuzzleSessionToken(puzzleSessionTokenRef.current);
    gameState.clearActivePuzzleSession();
    setResumeSession(null);
  }, []);

  const saveResumableSession = useCallback((session) => {
    if (session.sessionToken !== puzzleSessionTokenRef.current) return false;
    gameState.saveActivePuzzleSession(session);
    return true;
  }, []);

  const consumeResumedSession = useCallback(() => {
    setResumeSession(null);
  }, []);

  useEffect(() => {
    document.body.className = gameState.data.currentTheme || 'theme-obsidian';
    if (canvasRef.current) {
      particleEngine.init(canvasRef.current);
    }

    soundEngine.isMuted = gameState.data.settings?.soundEnabled === false;
    soundEngine.hapticsEnabled = gameState.data.settings?.hapticsEnabled !== false;

    const savedPuzzleSession = gameState.getActivePuzzleSession();
    if (savedPuzzleSession) {
      const sessionLevelIndex = savedPuzzleSession.mode === 'campaign'
        ? CAMPAIGN_LEVELS.findIndex((level) => level.id === savedPuzzleSession.levelData.id)
        : -1;
      setCurrentMode(savedPuzzleSession.mode);
      setCurrentLevelIndex(sessionLevelIndex >= 0 ? sessionLevelIndex : 0);
      setLevelData(savedPuzzleSession.levelData);
      setHudTitle(savedPuzzleSession.hudTitle);
      setHudSubTitle(savedPuzzleSession.hudSubTitle);
      setBoardInstance((instance) => instance + 1);
    } else {
      const savedLvl = Math.min(CAMPAIGN_LEVELS.length, gameState.data.currentLevel || 1);
      loadCampaignLevel(savedLvl);
    }
    setIsBootstrappingPuzzle(false);

    return () => {
      blitzEngineRef.current?.stop();
      if (zenAdvanceTimeoutRef.current) window.clearTimeout(zenAdvanceTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    let updateRequested = false;
    const handleUpdateAvailable = (event) => {
      const applyUpdate = event.detail?.applyUpdate;
      if (typeof applyUpdate === 'function') {
        setApplyAppUpdate(() => () => {
          updateRequested = true;
          applyUpdate();
        });
      }
    };
    const handleUpdated = () => {
      if (updateRequested) window.location.reload();
    };
    window.addEventListener('arrow-puzzle:sw-update-available', handleUpdateAvailable);
    window.addEventListener('arrow-puzzle:sw-updated', handleUpdated);
    return () => {
      window.removeEventListener('arrow-puzzle:sw-update-available', handleUpdateAvailable);
      window.removeEventListener('arrow-puzzle:sw-updated', handleUpdated);
    };
  }, []);

  useEffect(() => {
    const handleBeforeInstall = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const handleInstalled = () => {
      setInstallPrompt(null);
      setIsInstalled(true);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  useEffect(() => {
    const recordActiveTime = () => {
      const now = Date.now();
      const seconds = Math.max(0, Math.floor((now - activeSessionStartedRef.current) / 1000));
      if (seconds > 0) {
        gameState.data.stats.totalPlayTime = (gameState.data.stats.totalPlayTime || 0) + seconds;
        gameState.save();
      }
      activeSessionStartedRef.current = now;
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') recordActiveTime();
      else activeSessionStartedRef.current = Date.now();
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', recordActiveTime);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', recordActiveTime);
      recordActiveTime();
    };
  }, []);

  const triggerHUDUpdate = () => {
    setRefresh((r) => r + 1);
  };

  const loadCampaignLevel = (levelId) => {
    clearResumableSession();
    setCurrentMode('campaign');
    const idx = CAMPAIGN_LEVELS.findIndex((l) => l.id === levelId);
    const targetIdx = idx !== -1
      ? idx
      : typeof levelId === 'number'
        ? Math.min(CAMPAIGN_LEVELS.length - 1, Math.max(0, levelId - 1))
        : 0;
    const level = CAMPAIGN_LEVELS[targetIdx];
    const world = CAMPAIGN_WORLDS.find((item) => item.id === level.worldId);
    setCurrentLevelIndex(targetIdx);
    setLevelData(level);
    setBoardInstance((instance) => instance + 1);
    setHudTitle(level.title || `Level ${level.id}`);
    setHudSubTitle(`Level ${level.id} · ${world?.name || 'Campaign'}`);
    triggerHUDUpdate();
  };

  const handleNextLevel = () => {
    if (currentMode === 'daily') {
      setModalState({ type: null, data: null });
      loadCampaignLevel(gameState.data.currentLevel);
      setActiveTab('daily');
      return;
    }

    if (currentMode === 'custom') {
      setModalState({ type: null, data: null });
      loadCampaignLevel(gameState.data.currentLevel);
      setActiveTab('builder');
      return;
    }

    if (currentLevelIndex >= CAMPAIGN_LEVELS.length - 1) {
      setModalState({ type: 'campaignComplete', data: null });
      return;
    }

    setModalState({ type: null, data: null });
    const nextIdx = currentLevelIndex + 1;
    const nextLevel = CAMPAIGN_LEVELS[nextIdx];
    loadCampaignLevel(nextLevel.id);
  };

  const handleReplayLevel = () => {
    setModalState({ type: null, data: null });
    clearResumableSession();
    const current = currentMode === 'campaign' ? CAMPAIGN_LEVELS[currentLevelIndex] : levelData;
    if (current) {
      setLevelData({ ...current });
      setBoardInstance((instance) => instance + 1);
    }
  };

  const handleCloseModal = () => {
    if (modalState.type === 'dailyVictory') {
      loadCampaignLevel(gameState.data.currentLevel);
      setActiveTab('daily');
    }
    if (modalState.type === 'customVictory') {
      loadCampaignLevel(gameState.data.currentLevel);
      setActiveTab('builder');
    }
    setModalState({ type: null, data: null });
  };

  const handleLevelComplete = (winData) => {
    if (currentMode === 'blitz') {
      if (blitzEngineRef.current && blitzEngineRef.current.isActive) {
        const clearResult = blitzEngineRef.current.onBoardCleared(Math.max(1, winData.combo || 1));
        particleEngine.spawnFloatingText(
          `+${clearResult.points} PTS!`,
          window.innerWidth / 2,
          window.innerHeight * 0.45
        );
        const nextBoard = blitzEngineRef.current.getNextBoard();
        setLevelData({ id: 'blitz', title: 'Speed Blitz', ...nextBoard });
        setBoardInstance((instance) => instance + 1);
      }
      return;
    }

    if (currentMode === 'zen') {
      particleEngine.spawnConfetti();
      if (zenAdvanceTimeoutRef.current) window.clearTimeout(zenAdvanceTimeoutRef.current);
      zenAdvanceTimeoutRef.current = window.setTimeout(() => {
        const nextZen = ZenInfinite.getInfinitePuzzle(5, 'medium');
        setLevelData({ id: 'zen_inf', title: 'Infinite Zen', ...nextZen });
        setBoardInstance((instance) => instance + 1);
        zenAdvanceTimeoutRef.current = null;
      }, 1200);
      return;
    }

    if (currentMode === 'daily') {
      const rewards = gameState.recordDailyStageComplete(
        levelData.dailyDate,
        levelData.dailyStage,
        winData
      );
      setModalState({
        type: 'dailyVictory',
        data: { ...winData, rewards, stage: levelData.dailyStage }
      });
      triggerHUDUpdate();
      return;
    }

    if (currentMode === 'custom') {
      setModalState({ type: 'customVictory', data: winData });
      return;
    }

    // Default Campaign Victory
    const rewards = gameState.recordLevelComplete(
      winData.levelId,
      winData.stars,
      winData.arrowCount,
      winData.timeSeconds,
      winData.mistakes,
      winData.combo
    );

    setModalState({
      type: 'victory',
      data: {
        ...winData,
        rewards
      }
    });

    triggerHUDUpdate();
  };

  const startDailyPuzzle = (puzzle) => {
    if (zenAdvanceTimeoutRef.current) window.clearTimeout(zenAdvanceTimeoutRef.current);
    clearResumableSession();
    setCurrentMode('daily');
    setActiveTab('play');
    setHudTitle(puzzle.title);
    setHudSubTitle('Daily Logic');
    setLevelData(puzzle);
    setBoardInstance((instance) => instance + 1);
  };

  const startBlitzMode = () => {
    if (zenAdvanceTimeoutRef.current) window.clearTimeout(zenAdvanceTimeoutRef.current);
    blitzEngineRef.current?.stop();
    clearResumableSession();
    setCurrentMode('blitz');
    setActiveTab('play');
    setHudTitle('Speed Blitz (60s)');
    setHudSubTitle('Rush Mode');

    blitzEngineRef.current = new BlitzMode(
      (timeLeft) => {
        setHudTitle(`Blitz (${timeLeft}s)`);
        setHudSubTitle(`Score: ${blitzEngineRef.current.score}`);
      },
      (finalScore, boardsCleared) => {
        const result = gameState.recordBlitzComplete(finalScore, boardsCleared);
        loadCampaignLevel(gameState.data.currentLevel);
        setModalState({
          type: 'blitzResult',
          data: { finalScore, boardsCleared, ...result }
        });
        triggerHUDUpdate();
      }
    );

    blitzEngineRef.current.start();
    const firstBoard = blitzEngineRef.current.getNextBoard();
    setLevelData({ id: 'blitz', title: 'Speed Blitz', ...firstBoard });
    setBoardInstance((instance) => instance + 1);
  };

  const startZenInfinite = () => {
    if (zenAdvanceTimeoutRef.current) window.clearTimeout(zenAdvanceTimeoutRef.current);
    blitzEngineRef.current?.stop();
    clearResumableSession();
    setCurrentMode('zen');
    setActiveTab('play');
    setHudTitle('Infinite Zen');
    setHudSubTitle('Tranquil Flow');
    const puzzle = ZenInfinite.getInfinitePuzzle(5, 'medium');
    setLevelData({ id: 'zen_inf', title: 'Infinite Zen', ...puzzle });
    setBoardInstance((instance) => instance + 1);
  };

  const startCustomPuzzle = (puzzle) => {
    if (zenAdvanceTimeoutRef.current) window.clearTimeout(zenAdvanceTimeoutRef.current);
    blitzEngineRef.current?.stop();
    clearResumableSession();
    setCurrentMode('custom');
    setActiveTab('play');
    setHudTitle('Custom Test');
    setHudSubTitle('Player Created');
    setLevelData(puzzle);
    setBoardInstance((instance) => instance + 1);
  };

  const handleTabChange = (tab) => {
    soundEngine.playTap();
    if (tab !== 'play' && zenAdvanceTimeoutRef.current) {
      window.clearTimeout(zenAdvanceTimeoutRef.current);
      zenAdvanceTimeoutRef.current = null;
    }
    if (currentMode === 'blitz' && tab !== 'play') {
      blitzEngineRef.current?.stop();
      loadCampaignLevel(gameState.data.currentLevel);
    }
    if (currentMode === 'zen' && tab !== 'play') {
      loadCampaignLevel(gameState.data.currentLevel);
    }
    setActiveTab(tab);
  };

  const handleInstallApp = async () => {
    if (isInstalled) return;
    if (!installPrompt) {
      setModalState({ type: 'install', data: null });
      return;
    }
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    setInstallPrompt(null);
    if (choice.outcome === 'accepted') {
      setIsInstalled(true);
    } else {
      setModalState({ type: 'install', data: null });
    }
  };

  const todayKey = DailyChallengeManager.getTodayDateString();
  const completedDailyStages = gameState.data.dailyCompletedStages?.[todayKey] || [];
  const canSpinDaily = gameState.data.lastLuckySpinDate !== todayKey;

  return (
    <>
      <canvas id="fx-canvas" ref={canvasRef}></canvas>

      <div
        id="app-wrapper"
        aria-hidden={modalState.type ? 'true' : undefined}
        inert={modalState.type ? true : undefined}
      >
        <div id="app" className="mobile-shell">
          <main id="view-container">
            {activeTab === 'play' && (
              <section id="view-play" className="screen-view active">
                <HeaderHUD
                  coins={gameState.data.coins}
                  levelTitle={hudTitle}
                  levelSubTitle={hudSubTitle}
                  onOpenSettings={() => setModalState({ type: 'settings', data: null })}
                  onOpenWheel={() => setModalState({ type: 'wheel', data: null })}
                  onOpenLevelSelect={() =>
                    setModalState({
                      type: 'levels',
                      data: { currentLevelId: levelData?.id || 1 }
                    })
                  }
                  canSpin={canSpinDaily}
                />

                {!isBootstrappingPuzzle && (
                  <BoardView
                    key={boardInstance}
                    levelData={levelData}
                    onLevelComplete={handleLevelComplete}
                    currentMode={currentMode}
                    hudTitle={hudTitle}
                    hudSubTitle={hudSubTitle}
                    sessionToken={puzzleSessionToken}
                    resumeSession={resumeSession}
                    onSessionRestored={consumeResumedSession}
                    onSaveSession={saveResumableSession}
                    onClearSession={clearResumableSession}
                  />
                )}
              </section>
            )}

            {activeTab === 'garden' && (
              <section id="view-garden" className="screen-view active">
                <GardenView onUpdateHUD={triggerHUDUpdate} />
              </section>
            )}

            {activeTab === 'daily' && (
              <section id="view-daily" className="screen-view active">
                <DailyView onPlayDailyPuzzle={startDailyPuzzle} />
              </section>
            )}

            {activeTab === 'shop' && (
              <section id="view-shop" className="screen-view active">
                <ShopView
                  onUpdateHUD={triggerHUDUpdate}
                  onSkinEquipped={() => triggerHUDUpdate()}
                />
              </section>
            )}

            {activeTab === 'pass' && (
              <section id="view-pass" className="screen-view active">
                <PassView onUpdateHUD={triggerHUDUpdate} />
              </section>
            )}

            {activeTab === 'profile' && (
              <section id="view-profile" className="screen-view active">
                <ProfileView
                  onStartBlitz={startBlitzMode}
                  onStartInfinite={startZenInfinite}
                  onOpenBuilder={() => setActiveTab('builder')}
                  onOpenPass={() => setActiveTab('pass')}
                  onInstallApp={handleInstallApp}
                  isInstalled={isInstalled}
                />
              </section>
            )}

            {activeTab === 'builder' && (
              <section id="view-builder" className="screen-view active">
                <BuilderView onTestPlayCustomLevel={startCustomPuzzle} />
              </section>
            )}
          </main>

          <BottomNav
            activeTab={activeTab}
            onTabChange={handleTabChange}
            dailyReady={completedDailyStages.length < 3}
          />

          {applyAppUpdate && (
            <div className="app-update-toast" role="status">
              <span aria-hidden="true">↗</span>
              <div><strong>Fresh puzzle polish ready</strong><small>Update in a few seconds.</small></div>
              <button type="button" onClick={applyAppUpdate}>Update</button>
            </div>
          )}
        </div>
      </div>

      <Modals
        modalType={modalState.type}
        modalData={modalState.data}
        onClose={handleCloseModal}
        onNextLevel={handleNextLevel}
        onReplayLevel={handleReplayLevel}
        onSelectLevel={(lvlId) => {
          setModalState({ type: null, data: null });
          loadCampaignLevel(lvlId);
        }}
        onUpdateHUD={triggerHUDUpdate}
      />
    </>
  );
}
