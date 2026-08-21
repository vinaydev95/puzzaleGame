/**
 * AppNavigation.js
 * Mobile bottom navigation bar and screen router powered by React Icons.
 */

import { ReactIconHTML } from './Icons.jsx';

export class AppNavigation {
  constructor(onTabChange) {
    this.currentTab = 'play';
    this.onTabChange = onTabChange;
    this.navBar = document.getElementById('bottom-nav');
    this.render();
  }

  getTabs() {
    return [
      {
        id: 'play',
        label: 'Play',
        icon: ReactIconHTML.Play
      },
      {
        id: 'garden',
        label: 'Garden',
        icon: ReactIconHTML.Garden
      },
      {
        id: 'daily',
        label: 'Daily',
        badge: 'NEW',
        icon: ReactIconHTML.Daily
      },
      {
        id: 'shop',
        label: 'Shop',
        icon: ReactIconHTML.Shop
      },
      {
        id: 'pass',
        label: 'Pass',
        icon: ReactIconHTML.Pass
      },
      {
        id: 'profile',
        label: 'IQ Brain',
        icon: ReactIconHTML.Brain
      }
    ];
  }

  render() {
    if (!this.navBar) return;
    const tabs = this.getTabs();
    this.navBar.innerHTML = tabs
      .map(
        (tab) => `
      <button class="nav-item ${tab.id === this.currentTab ? 'active' : ''}" data-tab="${tab.id}">
        ${tab.badge ? `<span class="nav-badge">${tab.badge}</span>` : ''}
        <div class="nav-icon-wrapper">${tab.icon}</div>
        <span class="nav-label">${tab.label}</span>
      </button>
    `
      )
      .join('');

    this.navBar.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tabId = btn.dataset.tab;
        this.switchTab(tabId);
      });
    });
  }

  switchTab(tabId) {
    this.currentTab = tabId;
    this.navBar.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tabId);
    });

    document.querySelectorAll('.screen-view').forEach((view) => {
      view.classList.remove('active');
    });

    const activeView = document.getElementById(`view-${tabId}`);
    if (activeView) {
      activeView.classList.add('active');
    }

    if (this.onTabChange) {
      this.onTabChange(tabId);
    }
  }
}
