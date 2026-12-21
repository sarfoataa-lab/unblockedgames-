/**
 * Akwasi Unblocked Games - Quick Access Destinations Module
 * Features the 8 premier web hubs:
 * YouTube, Discord, Roblox, TikTok, Snapchat, Google, Gaming, UNBLOCKER.
 * 
 * Each card contains:
 * - Icon
 * - Name
 * - Category (e.g. Video & Music, Community, Gaming)
 * - Short description
 * - Open button ("OPEN →")
 * - Favorite/star button
 */

export const QUICK_ACCESS_LIST = [
  {
    id: 'youtube',
    name: 'YouTube',
    category: 'Video & Music',
    url: 'https://www.youtube.com',
    description: 'Watch millions of gaming videos, live streams, game trailers, and walkthroughs.',
    logo: './assets/logos/youtube.svg',
    buttonLabel: 'OPEN →',
    type: 'external',
    badge: 'MEDIA',
    accentColor: '#EF4444'
  },
  {
    id: 'discord',
    name: 'Discord',
    category: 'Community',
    url: 'https://discord.com',
    description: 'Chat, hang out, and voice call with teammates and gaming communities.',
    logo: './assets/logos/discord.svg',
    buttonLabel: 'OPEN →',
    type: 'external',
    badge: 'VOICE & CHAT',
    accentColor: '#6366F1'
  },
  {
    id: 'roblox',
    name: 'Roblox',
    category: 'Gaming',
    url: 'https://www.roblox.com',
    description: 'Explore millions of immersive 3D user-created experiences and multiplayer games.',
    logo: './assets/logos/roblox.svg',
    buttonLabel: 'OPEN →',
    type: 'external',
    badge: 'ONLINE WORLDS',
    accentColor: '#38BDF8'
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    category: 'Video & Media',
    url: 'https://www.tiktok.com',
    description: 'Trending short-form video clips, viral gaming edits, and creator content.',
    logo: './assets/logos/tiktok.svg',
    buttonLabel: 'OPEN →',
    type: 'external',
    badge: 'VIRAL HUB',
    accentColor: '#00F2FE'
  },
  {
    id: 'snapchat',
    name: 'Snapchat',
    category: 'Community',
    url: 'https://web.snapchat.com',
    description: 'Connect with friends, chat, view stories, and share gaming highlights on Web.',
    logo: './assets/logos/snapchat.svg',
    buttonLabel: 'OPEN →',
    type: 'external',
    badge: 'SOCIAL',
    accentColor: '#EAB308'
  },
  {
    id: 'google',
    name: 'Google',
    category: 'Web Search',
    url: 'https://www.google.com',
    description: 'Fast, secure web search to explore websites, game wikis, articles, and answers.',
    logo: './assets/logos/google.svg',
    buttonLabel: 'OPEN →',
    type: 'external',
    badge: 'UTILITY',
    accentColor: '#10B981'
  },
  {
    id: 'gaming',
    name: 'Gaming Section',
    category: 'Games Hub',
    url: '#game-library-section',
    description: 'Direct access to top browser games: Poki, Soccer Bros, Football Bros, and more.',
    logo: './assets/logos/gaming.svg',
    buttonLabel: 'OPEN →',
    type: 'scroll',
    badge: 'FEATURED HITS',
    accentColor: '#06B6D4'
  },
  {
    id: 'unblocker',
    name: 'UNBLOCKER',
    category: 'Portal',
    url: '#hero-search',
    description: 'Fast web search & direct website address portal. Enter any URL to browse openly.',
    logo: './assets/logos/unblocker.svg',
    buttonLabel: 'OPEN →',
    type: 'portal',
    badge: 'FAST PORTAL',
    accentColor: '#A855F7'
  }
];

const QA_FAV_KEY = 'akwasi_qa_favorites';

export function getQAFavorites() {
  try {
    const raw = localStorage.getItem(QA_FAV_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

export function toggleQAFavorite(id) {
  try {
    let favs = getQAFavorites();
    if (favs.includes(id)) {
      favs = favs.filter(i => i !== id);
    } else {
      favs.push(id);
    }
    localStorage.setItem(QA_FAV_KEY, JSON.stringify(favs));
    return favs.includes(id);
  } catch (e) {
    return false;
  }
}

export function getQuickAccessItems() {
  return QUICK_ACCESS_LIST;
}

export function renderQuickAccess(items) {
  const list = items || QUICK_ACCESS_LIST;
  const container = document.querySelector('#quick-access-grid');
  if (!container) return;

  const favs = getQAFavorites();

  if (list.length === 0) {
    container.innerHTML = `
      <div class="empty-state-box" style="grid-column: 1 / -1; padding: 40px 20px; text-align: center;">
        <p class="empty-state-title" style="font-size: 16px; font-weight: 700; color: #f1f5f9; margin-bottom: 6px;">No matching quick access cards</p>
        <p class="empty-state-desc" style="font-size: 13.5px; color: #94a3b8; margin: 0;">Try clearing your search or typing a different website name</p>
      </div>
    `;
    return;
  }

  container.innerHTML = list.map(item => {
    const isFav = favs.includes(item.id);
    return `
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
            <div class="card-logo-fallback" style="display:none; color: ${item.accentColor}; font-weight: 800;">
              ${item.name.substring(0, 2).toUpperCase()}
            </div>
          </div>

          <div style="display: flex; align-items: center; gap: 8px;">
            <span class="card-badge" style="border-color: ${item.accentColor}50; color: ${item.accentColor}; background: ${item.accentColor}18;">
              ${item.category}
            </span>
            <button 
              type="button" 
              class="qa-fav-btn ${isFav ? 'is-fav' : ''}" 
              data-qa-id="${item.id}" 
              title="${isFav ? 'Remove from favorites' : 'Add to favorites'}"
              aria-label="${isFav ? 'Remove from favorites' : 'Add to favorites'}"
            >
              ★
            </button>
          </div>
        </div>

        <div class="card-body">
          <h3 class="card-title">${item.name}</h3>
          <p class="card-desc">${item.description}</p>
        </div>

        <div class="card-footer">
          ${item.type === 'scroll' ? `
            <a href="${item.url}" class="action-btn open-btn" title="Explore ${item.name}">
              <span>OPEN →</span>
            </a>
          ` : (item.type === 'portal' ? `
            <a href="${item.url}" class="action-btn open-btn" title="Focus search portal">
              <span>OPEN →</span>
            </a>
          ` : `
            <a href="${item.url}" target="_blank" rel="noopener noreferrer" class="action-btn open-btn" title="Open ${item.name}">
              <span>OPEN →</span>
            </a>
          `)}
        </div>
      </div>
    `;
  }).join('');

  // Attach favorite handlers
  container.querySelectorAll('.qa-fav-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-qa-id');
      if (!id) return;
      const nowFav = toggleQAFavorite(id);
      btn.classList.toggle('is-fav', nowFav);
    });
  });
}

export function initWebsites() {
  renderQuickAccess();
}
