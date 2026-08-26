import { useState, useEffect, useCallback } from 'react';

const VALID_TABS = new Set(['play', 'garden', 'daily', 'shop', 'profile', 'pass', 'builder']);

/**
 * useHashRouting
 * Lightweight client-side routing using the URL hash.
 * Enables browser back/forward buttons and deep-linking to tabs.
 */
export function useHashRouting(initialTab = 'play') {
  const getTabFromHash = () => {
    const hash = window.location.hash.replace('#', '');
    return VALID_TABS.has(hash) ? hash : null;
  };

  const [activeTab, setActiveTabState] = useState(() => {
    return getTabFromHash() || initialTab;
  });

  const setActiveTab = useCallback((tab) => {
    setActiveTabState(tab);
    const newHash = `#${tab}`;
    if (window.location.hash !== newHash) {
      history.pushState({ tab }, '', newHash);
    }
  }, []);

  useEffect(() => {
    // Set initial hash if not present
    if (!window.location.hash) {
      history.replaceState({ tab: activeTab }, '', `#${activeTab}`);
    }

    const handlePopState = (event) => {
      const tab = event.state?.tab || getTabFromHash() || 'play';
      if (VALID_TABS.has(tab)) {
        setActiveTabState(tab);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  return [activeTab, setActiveTab];
}
