/**
 * Akwasi Unblocked Games - Quick Access Cards & Web Catalog Module
 * Displays the 8 Quick Access cards:
 * YouTube, TikTok, Snapchat, Discord, Roblox, Google, Gaming, UNBLOCKER.
 * Premium translucent dark glass styling, recognizable logos, blue glowing buttons.
 */

export const QUICK_ACCESS_LIST = [
  {
    id: 'youtube',
    name: 'YouTube',
    category: 'media',
    url: 'https://www.youtube.com',
    description: 'Watch millions of gaming videos, live streams, game trailers, and walkthroughs.',
    logo: './assets/logos/youtube.svg',
    buttonLabel: 'Open YouTube',
    type: 'external',
    badge: 'VIDEO & MUSIC',
    accentColor: '#EF4444'
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    category: 'social',
    url: 'https://www.tiktok.com',
    description: 'Trending short-form video clips, viral gaming edits, and creator content.',
    logo: './assets/logos/tiktok.svg',
    buttonLabel: 'Open TikTok',
    type: 'external',
    badge: 'VIRAL HUB',
    accentColor: '#00F2FE'
  },
  {
    id: 'snapchat',
    name: 'Snapchat',
    category: 'social',
    url: 'https://web.snapchat.com',
    description: 'Connect with friends, chat, view stories, and share gaming highlights on Web.',
    logo: './assets/logos/snapchat.svg',
    buttonLabel: 'Open Snapchat',
    type: 'external',
    badge: 'COMMUNITY',
    accentColor: '#EAB308'
  },
  {
    id: 'discord',
    name: 'Discord',
    category: 'social',
    url: 'https://discord.com',
    description: 'Chat, hang out, and voice call with teammates and gaming communities.',
    logo: './assets/logos/discord.svg',
    buttonLabel: 'Open Discord',
    type: 'external',
    badge: 'VOICE & CHAT',
    accentColor: '#6366F1'
  },
  {
    id: 'roblox',
    name: 'Roblox',
    category: 'games',
    url: 'https://www.roblox.com',
    description: 'Explore millions of immersive 3D user-created experiences and multiplayer games.',
    logo: './assets/logos/roblox.svg',
    buttonLabel: 'Open Roblox',
    type: 'external',
    badge: 'ONLINE WORLDS',
    accentColor: '#38BDF8'
  },
  {
    id: 'google',
    name: 'Google',
    category: 'utility',
    url: 'https://www.google.com',
    description: 'Fast, secure web search to explore websites, game wikis, articles, and answers.',
    logo: './assets/logos/google.svg',
    buttonLabel: 'Open Google',
    type: 'external',
    badge: 'WEB SEARCH',
    accentColor: '#10B981'
  },
  {
    id: 'gaming',
    name: 'Gaming',
    category: 'gaming',
    url: '#gaming-section',
    description: 'Direct access to top online games: Poki, Soccer Bros, Football Bros, and more.',
    logo: './assets/logos/gaming.svg',
    buttonLabel: 'Explore Gaming',
    type: 'scroll',
    badge: 'FEATURED HITS',
    accentColor: '#06B6D4'
  },
  {
    id: 'unblocker',
    name: 'UNBLOCKER',
    category: 'portal',
    url: '#hero-search',
    description: 'Fast web search & direct website address portal. Enter any URL to browse openly.',
    logo: './assets/logos/unblocker.svg',
    buttonLabel: 'Launch Portal',
    type: 'portal',
    badge: 'FAST PORTAL',
    accentColor: '#A855F7'
  }
];

export function getQuickAccessItems() {
  return QUICK_ACCESS_LIST;
}

export function renderQuickAccess(items) {
  const list = items || QUICK_ACCESS_LIST;
  const container = document.querySelector('#quick-access-grid');
  if (!container) return;

  if (list.length === 0) {
    container.innerHTML = `
      <div class="empty-state-box">
        <p class="empty-state-title">No matching quick access cards</p>
        <p class="empty-state-desc">Try clearing your search or typing a different website name</p>
      </div>
    `;
    return;
  }

  container.innerHTML = list.map(item => `
    <div class="glass-card quick-card" data-id="${item.id}" data-category="${item.category}">
      <div class="card-glow" style="background: radial-gradient(circle at top right, ${item.accentColor}20, transparent 70%);"></div>
      
      <div class="card-header-row">
        <div class="card-logo-wrap" style="border-color: ${item.accentColor}40; background: ${item.accentColor}15;">
          <img
            src="${item.logo}"
            alt="${item.name} logo"
            class="card-logo-img"
            loading="lazy"
            onerror="this.style.display='none'; if (this.nextElementSibling) this.nextElementSibling.style.display='flex';"
          />
          <div class="card-logo-fallback" style="display:none; color: ${item.accentColor};">
            ${item.name.substring(0, 2).toUpperCase()}
          </div>
        </div>

        <span class="card-badge" style="border-color: ${item.accentColor}50; color: ${item.accentColor}; background: ${item.accentColor}18;">
          ${item.badge}
        </span>
      </div>

      <div class="card-body">
        <h3 class="card-title">${item.name}</h3>
        <p class="card-desc">${item.description}</p>
      </div>

      <div class="card-footer">
        ${item.type === 'external' ? `
          <a
            href="${item.url}"
            target="_blank"
            rel="noopener noreferrer"
            class="action-btn glow-blue-btn"
            title="Open ${item.name} in a new tab"
          >
            <span>${item.buttonLabel}</span>
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
              <polyline points="15 3 21 3 21 9"></polyline>
              <line x1="10" y1="14" x2="21" y2="3"></line>
            </svg>
          </a>
        ` : `
          <button
            type="button"
            class="action-btn glow-blue-btn quick-action-trigger"
            data-target="${item.url}"
            data-action="${item.type}"
            title="${item.buttonLabel}"
          >
            <span>${item.buttonLabel}</span>
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="9 18 15 12 9 6"></polyline>
            </svg>
          </button>
        `}
      </div>
    </div>
  `).join('');

  // Attach click listeners for scroll and portal actions
  const triggers = container.querySelectorAll('.quick-action-trigger');
  triggers.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const action = btn.getAttribute('data-action');
      const target = btn.getAttribute('data-target');

      if (action === 'scroll' && target) {
        const el = document.querySelector(target);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      } else if (action === 'portal') {
        const searchInput = document.querySelector('#search-input');
        if (searchInput) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          setTimeout(() => {
            searchInput.focus();
            searchInput.classList.add('pulse-focus');
            setTimeout(() => searchInput.classList.remove('pulse-focus'), 1200);
          }, 400);
        }
      }
    });
  });
}

export function initWebsites() {
  try {
    renderQuickAccess();
  } catch (err) {
    console.error('Error in initWebsites:', err);
  }
}
