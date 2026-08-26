import React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.jsx';
import { ErrorBoundary } from './components/ErrorBoundary.jsx';

// Import all styles through Vite's CSS pipeline
import './styles/main.css';
import './styles/themes.css';
import './styles/app-shell.css';
import './styles/board.css';
import './styles/garden.css';
import './styles/modals.css';

const rootElement = document.getElementById('root');
if (rootElement) {
  const root = createRoot(rootElement);
  root.render(
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );

  // Remove splash screen after React mounts
  requestAnimationFrame(() => {
    const splash = document.getElementById('splash-screen');
    if (splash) {
      splash.classList.add('splash-exit');
      splash.addEventListener('animationend', () => splash.remove(), { once: true });
    }
  });
}

/**
 * Service-worker lifecycle events exposed to the UI:
 * - `arrow-puzzle:sw-update-available` includes an `applyUpdate()` callback.
 * - `arrow-puzzle:sw-updated` fires after the new worker takes control.
 * - `arrow-puzzle:sw-message` forwards informational worker messages.
 */
function dispatchServiceWorkerEvent(name, detail) {
  window.dispatchEvent(new CustomEvent(name, { detail }));
}

async function registerServiceWorker() {
  try {
    const registration = await navigator.serviceWorker.register('/sw.js', {
      scope: '/',
      updateViaCache: 'none'
    });

    const announceWaitingWorker = () => {
      if (!registration.waiting) return;

      dispatchServiceWorkerEvent('arrow-puzzle:sw-update-available', {
        registration,
        applyUpdate: () => {
          registration.waiting?.postMessage({ type: 'SKIP_WAITING' });
        }
      });
    };

    announceWaitingWorker();

    registration.addEventListener('updatefound', () => {
      const installingWorker = registration.installing;
      if (!installingWorker) return;

      installingWorker.addEventListener('statechange', () => {
        if (
          installingWorker.state === 'installed' &&
          navigator.serviceWorker.controller
        ) {
          announceWaitingWorker();
        }
      });
    });

    navigator.serviceWorker.addEventListener('message', (event) => {
      dispatchServiceWorkerEvent('arrow-puzzle:sw-message', event.data);
    });

    let controllerChanged = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (controllerChanged) return;
      controllerChanged = true;
      dispatchServiceWorkerEvent('arrow-puzzle:sw-updated', { registration });
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        registration.update().catch(() => {});
      }
    });
  } catch (error) {
    console.warn('Arrow Puzzle service worker registration failed:', error);
  }
}

const canRegisterServiceWorker =
  import.meta.env.PROD &&
  'serviceWorker' in navigator &&
  window.isSecureContext;

if (canRegisterServiceWorker) {
  window.addEventListener('load', registerServiceWorker, { once: true });
}
