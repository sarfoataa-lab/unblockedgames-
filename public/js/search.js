/**
 * Akwasi Unblocked Games - Search & Address Bar Portal Module
 * Provides:
 * - Search or enter a website...
 * - Prominent "UNBLOCKER" button for direct website opening / web searching
 * - Real-time filtering of Quick Access cards
 * - No proxies, no cloaking, no network-filter bypassing
 */

import { QUICK_ACCESS_LIST, renderQuickAccess } from "./websites.js";

export function initSearch() {
  try {
    const searchInput = document.querySelector('#search-input');
    const searchForm = document.querySelector('#search-form');
    const clearBtn = document.querySelector('#search-clear-btn');

    let currentQuery = '';

    function filterCards() {
      const q = currentQuery.trim().toLowerCase();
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
          item.badge.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
        );
      });

      renderQuickAccess(filtered);
    }

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        const target = e.target;
        currentQuery = (target && target.value) ? target.value : '';
        filterCards();
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (searchInput) {
          searchInput.value = '';
          currentQuery = '';
          searchInput.focus();
        }
        filterCards();
      });
    }

    if (searchForm) {
      searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const q = searchInput ? searchInput.value.trim() : '';
        if (!q) return;

        // Check if query is a full URL or domain
        const isUrl = /^(https?:\/\/|[a-z0-9-]+\.[a-z]{2,})/i.test(q);
        if (isUrl) {
          const targetUrl = /^https?:\/\//i.test(q) ? q : `https://${q}`;
          window.open(targetUrl, '_blank', 'noopener,noreferrer');
        } else {
          // Standard web search query
          window.open(`https://www.google.com/search?q=${encodeURIComponent(q)}`, '_blank', 'noopener,noreferrer');
        }
      });
    }

  } catch (err) {
    console.error('Error initializing search portal:', err);
  }
}
