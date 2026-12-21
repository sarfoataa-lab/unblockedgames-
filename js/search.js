/**
 * Akwasi Unblocked Games - Enhanced Search System Module
 * 
 * Features:
 * - Search games, apps, tools, or websites...
 * - Popular searches: Roblox, YouTube, Google, Minecraft, Soccer Bros
 * - Recent searches stored in localStorage
 * - Dynamic autocomplete suggestion dropdown with matching games & quick access cards
 * - Keyboard support: ArrowUp, ArrowDown, Enter to select/search, Escape to dismiss
 * - Clear button when input has text
 * - Smooth results filtering across Quick Access and Game Library
 * - UNBLOCKER address & web search launch support
 */

import { QUICK_ACCESS_LIST, renderQuickAccess } from "./websites.js";
import { GAMING_SITES } from "./gaming.js";

const RECENT_SEARCHES_KEY = 'akwasi_recent_searches';
const POPULAR_SEARCHES = [
  'Roblox',
  'YouTube',
  'Google',
  'Minecraft',
  'Soccer Bros'
];

export function getRecentSearches() {
  try {
    const raw = localStorage.getItem(RECENT_SEARCHES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

export function addRecentSearch(query) {
  if (!query || typeof query !== 'string') return;
  const clean = query.trim();
  if (clean.length < 2) return;

  try {
    let recents = getRecentSearches();
    recents = [clean, ...recents.filter(item => item.toLowerCase() !== clean.toLowerCase())].slice(0, 6);
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(recents));
  } catch (e) {}
}

export function clearRecentSearches() {
  try {
    localStorage.removeItem(RECENT_SEARCHES_KEY);
  } catch (e) {}
}

export function initSearch() {
  try {
    const searchInput = document.querySelector('#search-input');
    const searchForm = document.querySelector('#search-form');
    const clearBtn = document.querySelector('#search-clear-btn');
    const suggestionsPanel = document.querySelector('#search-suggestions-panel');

    let currentQuery = '';
    let selectedSuggestionIndex = -1;

    // Filter Quick Access & smooth feedback
    function filterResults(query) {
      const q = query.trim().toLowerCase();
      if (!q) {
        renderQuickAccess(QUICK_ACCESS_LIST);
        if (clearBtn) clearBtn.style.display = 'none';
        return;
      }

      if (clearBtn) clearBtn.style.display = 'inline-flex';

      const filtered = QUICK_ACCESS_LIST.filter(item => {
        return (
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
        );
      });

      renderQuickAccess(filtered);

      // Also filter game library search input if present
      const gameSearchInput = document.getElementById('game-library-search');
      if (gameSearchInput && gameSearchInput.value !== query) {
        gameSearchInput.value = query;
        gameSearchInput.dispatchEvent(new Event('input'));
      }
    }

    // Build suggestions panel
    function updateSuggestions() {
      if (!suggestionsPanel) return;

      const q = currentQuery.trim().toLowerCase();
      const recents = getRecentSearches();

      // If empty query, show Popular and Recents when focused
      if (!q) {
        let html = '';

        if (recents.length > 0) {
          html += `
            <div class="sugg-header">
              <span>Recent Searches</span>
              <button type="button" class="sugg-clear-btn" id="sugg-clear-recents">Clear</button>
            </div>
            <div class="sugg-items-list">
              ${recents.map(r => `
                <button type="button" class="sugg-item sugg-recent-item" data-query="${r}">
                  <span class="sugg-icon">🕒</span>
                  <span class="sugg-text">${r}</span>
                </button>
              `).join('')}
            </div>
          `;
        }

        html += `
          <div class="sugg-header">
            <span>Popular</span>
          </div>
          <div class="sugg-items-list">
            ${POPULAR_SEARCHES.map(p => `
              <button type="button" class="sugg-item sugg-pop-item" data-query="${p}">
                <span class="sugg-icon">🔥</span>
                <span class="sugg-text">${p}</span>
              </button>
            `).join('')}
          </div>
        `;

        suggestionsPanel.innerHTML = html;
        suggestionsPanel.classList.add('sugg-open');
        bindSuggestionItems();
        return;
      }

      // If user typed something, show matching items & web query
      const matchingSites = QUICK_ACCESS_LIST.filter(s => s.name.toLowerCase().includes(q)).slice(0, 3);
      const matchingGames = GAMING_SITES.filter(g => g.name.toLowerCase().includes(q) || g.category.toLowerCase().includes(q)).slice(0, 4);

      let html = `
        <div class="sugg-header">
          <span>Best Matches for "${currentQuery}"</span>
        </div>
        <div class="sugg-items-list">
          <button type="button" class="sugg-item sugg-direct-search" data-query="${currentQuery}">
            <span class="sugg-icon">🔍</span>
            <span class="sugg-text">Search web for <strong>${currentQuery}</strong></span>
          </button>
      `;

      matchingSites.forEach(s => {
        html += `
          <button type="button" class="sugg-item sugg-site-item" data-url="${s.url}" data-name="${s.name}">
            <img src="${s.logo}" alt="" class="sugg-mini-logo" onerror="this.style.display='none';" />
            <span class="sugg-text">${s.name}</span>
            <span class="sugg-badge">${s.category}</span>
          </button>
        `;
      });

      matchingGames.forEach(g => {
        html += `
          <button type="button" class="sugg-item sugg-game-item" data-url="${g.url}" data-name="${g.name}">
            <span class="sugg-icon">🎮</span>
            <span class="sugg-text">${g.name}</span>
            <span class="sugg-badge">${g.category}</span>
          </button>
        `;
      });

      html += `</div>`;
      suggestionsPanel.innerHTML = html;
      suggestionsPanel.classList.add('sugg-open');
      bindSuggestionItems();
    }

    function hideSuggestions() {
      if (suggestionsPanel) {
        suggestionsPanel.classList.remove('sugg-open');
      }
      selectedSuggestionIndex = -1;
    }

    function bindSuggestionItems() {
      if (!suggestionsPanel) return;

      const clearRecentsBtn = suggestionsPanel.querySelector('#sugg-clear-recents');
      if (clearRecentsBtn) {
        clearRecentsBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          clearRecentSearches();
          updateSuggestions();
        });
      }

      suggestionsPanel.querySelectorAll('.sugg-item').forEach(item => {
        item.addEventListener('click', () => {
          const query = item.getAttribute('data-query');
          const directUrl = item.getAttribute('data-url');

          if (directUrl) {
            if (directUrl.startsWith('#')) {
              const target = document.querySelector(directUrl);
              if (target) target.scrollIntoView({ behavior: 'smooth' });
            } else {
              window.open(directUrl, '_blank', 'noopener,noreferrer');
            }
            hideSuggestions();
            return;
          }

          if (query && searchInput) {
            searchInput.value = query;
            currentQuery = query;
            addRecentSearch(query);
            filterResults(query);
            hideSuggestions();
            executeSearch(query);
          }
        });
      });
    }

    function executeSearch(query) {
      if (!query) return;
      addRecentSearch(query);

      // Check if it's a URL
      const isUrl = /^(https?:\/\/|[a-z0-9-]+\.[a-z]{2,})/i.test(query);
      if (isUrl) {
        const targetUrl = /^https?:\/\//i.test(query) ? query : `https://${query}`;
        window.open(targetUrl, '_blank', 'noopener,noreferrer');
      } else {
        // Find if an exact match exists in configured games
        const exactGame = GAMING_SITES.find(g => g.name.toLowerCase() === query.toLowerCase());
        if (exactGame) {
          window.open(exactGame.url, '_blank', 'noopener,noreferrer');
          return;
        }

        const exactSite = QUICK_ACCESS_LIST.find(s => s.name.toLowerCase() === query.toLowerCase());
        if (exactSite) {
          if (exactSite.url.startsWith('#')) {
            const target = document.querySelector(exactSite.url);
            if (target) target.scrollIntoView({ behavior: 'smooth' });
          } else {
            window.open(exactSite.url, '_blank', 'noopener,noreferrer');
          }
          return;
        }

        // Standard web search query
        window.open(`https://www.google.com/search?q=${encodeURIComponent(query)}`, '_blank', 'noopener,noreferrer');
      }
    }

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        const target = e.target;
        currentQuery = (target && target.value) ? target.value : '';
        filterResults(currentQuery);
        updateSuggestions();
      });

      searchInput.addEventListener('focus', () => {
        updateSuggestions();
      });

      // Keyboard navigation support
      searchInput.addEventListener('keydown', (e) => {
        if (!suggestionsPanel || !suggestionsPanel.classList.contains('sugg-open')) {
          if (e.key === 'Enter') {
            e.preventDefault();
            executeSearch(searchInput.value.trim());
          }
          return;
        }

        const items = Array.from(suggestionsPanel.querySelectorAll('.sugg-item'));
        if (items.length === 0) return;

        if (e.key === 'ArrowDown') {
          e.preventDefault();
          selectedSuggestionIndex = (selectedSuggestionIndex + 1) % items.length;
          highlightSuggestion(items);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          selectedSuggestionIndex = (selectedSuggestionIndex - 1 + items.length) % items.length;
          highlightSuggestion(items);
        } else if (e.key === 'Enter') {
          e.preventDefault();
          if (selectedSuggestionIndex >= 0 && selectedSuggestionIndex < items.length) {
            items[selectedSuggestionIndex].click();
          } else {
            executeSearch(searchInput.value.trim());
            hideSuggestions();
          }
        } else if (e.key === 'Escape') {
          hideSuggestions();
        }
      });
    }

    function highlightSuggestion(items) {
      items.forEach((item, idx) => {
        item.classList.toggle('sugg-active', idx === selectedSuggestionIndex);
        if (idx === selectedSuggestionIndex) {
          item.scrollIntoView({ block: 'nearest' });
        }
      });
    }

    // Dismiss suggestions when clicking outside
    document.addEventListener('click', (e) => {
      const isClickInside = searchInput.contains(e.target) || (suggestionsPanel && suggestionsPanel.contains(e.target));
      if (!isClickInside) {
        hideSuggestions();
      }
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (searchInput) {
          searchInput.value = '';
          currentQuery = '';
          searchInput.focus();
        }
        filterResults('');
        hideSuggestions();
      });
    }

    if (searchForm) {
      searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const q = searchInput ? searchInput.value.trim() : '';
        if (q) {
          executeSearch(q);
          hideSuggestions();
        }
      });
    }

    // Quick Search Button (Quick Actions)
    const quickSearchBtn = document.getElementById('action-quick-search');
    if (quickSearchBtn && searchInput) {
      quickSearchBtn.addEventListener('click', () => {
        searchInput.focus();
        searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }

  } catch (err) {
    console.error('Error initializing search portal:', err);
  }
}
