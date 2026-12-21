/**
 * Akwasi Unblocked Games - Top Floating Navigation Bar Module
 * 
 * Reorganized Navigation Structure (Section 5):
 * - HOME
 * - GAMES
 * - APPS
 * - MEDIA
 * - SOCIAL
 * - SEARCH
 * - NETWORK
 * - SETTINGS
 * 
 * Features:
 * - Small icons next to each navigation item
 * - Subtle active-page indicator
 * - Horizontally scrollable on smaller screens
 * - Mobile hamburger drawer
 * - Smooth scroll spy and target highlighting
 */

import { QUICK_ACCESS_LIST, renderQuickAccess } from "./websites.js";

export const NAV_LINKS = [
  { id: 'home', label: 'HOME', icon: '🏠', type: 'scroll', target: '#hero-search' },
  { id: 'games', label: 'GAMES', icon: '🎮', type: 'scroll', target: '#game-library-section' },
  { id: 'apps', label: 'APPS', icon: '📱', type: 'filter', category: 'Utility', target: '#quick-access-section' },
  { id: 'media', label: 'MEDIA', icon: '🎬', type: 'filter', category: 'Video', target: '#quick-access-section' },
  { id: 'social', label: 'SOCIAL', icon: '💬', type: 'filter', category: 'Community', target: '#quick-access-section' },
  { id: 'search', label: 'SEARCH', icon: '🔍', type: 'portal' },
  { id: 'network', label: 'NETWORK', icon: '📶', type: 'network' },
  { id: 'settings', label: 'SETTINGS', icon: '⚙️', type: 'settings' }
];

export function initNavigation() {
  try {
    const navButtons = document.querySelectorAll('[data-nav-id]');

    function setActiveButton(activeId) {
      navButtons.forEach(btn => {
        if (btn.getAttribute('data-nav-id') === activeId) {
          btn.classList.add('nav-active');
        } else {
          btn.classList.remove('nav-active');
        }
      });
    }

    // Default active item: Home
    setActiveButton('home');

    navButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const navId = btn.getAttribute('data-nav-id');
        const item = NAV_LINKS.find(l => l.id === navId);
        if (!item) return;

        if (item.type === 'settings') {
          e.preventDefault();
          const openSettingsBtn = document.querySelector('[data-action="open-settings"]');
          if (openSettingsBtn && openSettingsBtn !== btn) {
            openSettingsBtn.click();
          } else {
            const panel = document.getElementById('settings-panel');
            const backdrop = document.getElementById('settings-backdrop');
            if (panel) panel.style.display = 'block';
            if (backdrop) backdrop.style.display = 'block';
          }
          return;
        }

        if (item.type === 'network') {
          e.preventDefault();
          const panel = document.querySelector('#network-panel');
          const backdrop = document.querySelector('#network-backdrop');
          if (panel) {
            panel.style.display = 'flex';
            void panel.offsetWidth;
            panel.classList.add('active');
            panel.setAttribute('aria-hidden', 'false');
          }
          if (backdrop) {
            backdrop.style.display = 'block';
            void backdrop.offsetWidth;
            backdrop.classList.add('active');
          }
          document.body.style.overflow = 'hidden';
          return;
        }

        setActiveButton(navId);

        if (item.type === 'filter') {
          e.preventDefault();
          const targetEl = document.querySelector(item.target);
          if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });

          // Filter quick access cards to matching category
          if (item.category) {
            const filtered = QUICK_ACCESS_LIST.filter(s =>
              s.category.toLowerCase().includes(item.category.toLowerCase()) ||
              s.badge.toLowerCase().includes(item.category.toLowerCase())
            );
            renderQuickAccess(filtered.length > 0 ? filtered : QUICK_ACCESS_LIST);
          }
        } else if (item.type === 'scroll' && item.target) {
          e.preventDefault();
          const targetEl = document.querySelector(item.target);
          if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
        } else if (item.type === 'portal') {
          e.preventDefault();
          const searchInput = document.querySelector('#search-input');
          if (searchInput) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            setTimeout(() => {
              searchInput.focus();
              searchInput.classList.add('pulse-focus');
              setTimeout(() => searchInput.classList.remove('pulse-focus'), 1200);
            }, 300);
          }
        }
      });
    });

    // Mobile menu toggle
    const mobileMenuBtn = document.querySelector('#mobile-menu-btn');
    const mobileMenuDrawer = document.querySelector('#mobile-menu-drawer');
    if (mobileMenuBtn && mobileMenuDrawer) {
      mobileMenuBtn.addEventListener('click', () => {
        mobileMenuDrawer.classList.toggle('open');
      });

      const drawerLinks = mobileMenuDrawer.querySelectorAll('button');
      drawerLinks.forEach(link => {
        link.addEventListener('click', () => {
          mobileMenuDrawer.classList.remove('open');
        });
      });
    }

    // Window scroll spy to dynamically update active nav button
    let scrollTimeout = null;
    window.addEventListener('scroll', () => {
      if (scrollTimeout) return;
      scrollTimeout = setTimeout(() => {
        scrollTimeout = null;
        const libraryEl = document.querySelector('#game-library-section');
        const quickEl = document.querySelector('#quick-access-section');

        if (libraryEl) {
          const rect = libraryEl.getBoundingClientRect();
          if (rect.top <= 250 && rect.bottom >= 150) {
            setActiveButton('games');
            return;
          }
        }

        if (quickEl) {
          const rect = quickEl.getBoundingClientRect();
          if (rect.top <= 250 && rect.bottom >= 150) {
            setActiveButton('apps');
            return;
          }
        }

        if (window.scrollY < 300) {
          setActiveButton('home');
        }
      }, 100);
    }, { passive: true });

  } catch (err) {
    console.error('Error initializing navigation:', err);
  }
}
