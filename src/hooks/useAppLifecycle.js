import { useState, useEffect, useRef } from 'react';
import { gameState } from '../engine/GameState.js';
import { soundEngine } from '../audio/SoundSynthesizer.js';

/**
 * useAppLifecycle
 * Encapsulates PWA install prompts, service-worker update handling,
 * and active play-time tracking that were previously in App.jsx.
 */
export function useAppLifecycle() {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [applyAppUpdate, setApplyAppUpdate] = useState(null);
  const [isInstalled, setIsInstalled] = useState(
    () =>
      window.matchMedia?.('(display-mode: standalone)').matches ||
      window.navigator.standalone === true ||
      window.Capacitor?.isNativePlatform?.() === true
  );
  const activeSessionStartedRef = useRef(Date.now());

  // Service worker update lifecycle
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

  // PWA install prompt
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

  // Active play-time tracking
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

  // Theme & audio bootstrap
  useEffect(() => {
    document.body.className = gameState.data.currentTheme || 'theme-obsidian';
    soundEngine.isMuted = gameState.data.settings?.soundEnabled === false;
    soundEngine.hapticsEnabled = gameState.data.settings?.hapticsEnabled !== false;

    // Initialize Web Audio on first user interaction (required by browser policy)
    const initAudioOnce = () => {
      soundEngine.init();
      document.removeEventListener('pointerdown', initAudioOnce);
      document.removeEventListener('keydown', initAudioOnce);
    };
    document.addEventListener('pointerdown', initAudioOnce, { once: false, passive: true });
    document.addEventListener('keydown', initAudioOnce, { once: false, passive: true });

    return () => {
      document.removeEventListener('pointerdown', initAudioOnce);
      document.removeEventListener('keydown', initAudioOnce);
    };
  }, []);

  const handleInstallApp = async (setModalState) => {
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

  return {
    installPrompt,
    applyAppUpdate,
    isInstalled,
    handleInstallApp
  };
}
