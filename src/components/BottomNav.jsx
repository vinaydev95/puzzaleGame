import React from 'react';
import {
  LuGrid2X2,
  LuCalendar,
  LuShoppingBag,
  LuBrain,
  LuFlower2
} from 'react-icons/lu';

export function BottomNav({ activeTab, onTabChange, dailyReady = true }) {
  const tabs = [
    {
      id: 'play',
      label: 'Play',
      icon: <LuGrid2X2 size={21} />
    },
    {
      id: 'garden',
      label: 'Garden',
      icon: <LuFlower2 size={21} />
    },
    {
      id: 'daily',
      label: 'Daily',
      badge: dailyReady,
      icon: <LuCalendar size={21} />
    },
    {
      id: 'shop',
      label: 'Shop',
      icon: <LuShoppingBag size={21} />
    },
    {
      id: 'profile',
      label: 'You',
      icon: <LuBrain size={21} />
    }
  ];

  return (
    <nav id="bottom-nav" className="bottom-nav-bar">
      {tabs.map((tab) => (
        (() => {
          const isActive = tab.id === activeTab ||
            (tab.id === 'profile' && ['profile', 'pass', 'builder'].includes(activeTab));
          return (
            <button
              key={tab.id}
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={() => onTabChange(tab.id)}
              aria-label={`${tab.label}${tab.badge ? ', new activity available' : ''}`}
              aria-current={isActive ? 'page' : undefined}
            >
              {tab.badge && <span className="nav-badge" aria-hidden="true" />}
              <div className="nav-icon">{tab.icon}</div>
              <span className="nav-label">{tab.label}</span>
            </button>
          );
        })()
      ))}
    </nav>
  );
}
