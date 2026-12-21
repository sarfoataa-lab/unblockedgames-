/**
 * Akwasi Unblocked Games - Gaming Section Module
 * Dedicated Gaming Section featuring:
 * - Poki (https://poki.com/)
 * - Soccer Bros (https://soccerbros.com/)
 * - Football Bros (https://footballbros.com/)
 * - Wrestle Bros (https://wrestlebros.com/)
 * - 2v2.io (https://2v2.io/)
 * - OZ Games (https://ozgames.io/)
 *
 * Each card displays the actual website name, recognizable branding/logo,
 * and a prominent "Play" button opening the legitimate websites directly.
 */

export const GAMING_SITES = [
  {
    id: 'poki',
    name: 'Poki',
    domain: 'poki.com',
    url: 'https://poki.com/',
    genre: 'Web Games Hub',
    badge: 'POPULAR HUB',
    accentColor: '#00D2B4',
    logo: './assets/logos/poki.svg',
    rating: '4.9',
    description: 'Play thousands of top free online games including Subway Surfers, Stickman Hook, and Retro Bowl with no downloads required.'
  },
  {
    id: 'soccer-bros',
    name: 'Soccer Bros',
    domain: 'soccerbros.com',
    url: 'https://soccerbros.com/',
    genre: 'Sports & PvP',
    badge: '1v1 & 2v2 SOCCER',
    accentColor: '#10B981',
    logo: './assets/logos/soccerbros.svg',
    rating: '4.8',
    description: 'Fast-paced multiplayer arcade soccer action from the creators of Basket Bros. Pick your pro bro, score crazy bicycle kicks, and dominate.'
  },
  {
    id: 'football-bros',
    name: 'Football Bros',
    domain: 'footballbros.com',
    url: 'https://footballbros.com/',
    genre: 'Sports & Retro',
    badge: 'RETRO FOOTBALL',
    accentColor: '#EA580C',
    logo: './assets/logos/footballbros.svg',
    rating: '4.8',
    description: 'Throw epic hail-mary passes, perform stiff-arms, break tackles, and score electrifying touchdowns in this retro-styled gridiron football hit.'
  },
  {
    id: 'wrestle-bros',
    name: 'Wrestle Bros',
    domain: 'wrestlebros.com',
    url: 'https://wrestlebros.com/',
    genre: 'Fighting & Brawl',
    badge: 'RING MAYHEM',
    accentColor: '#EF4444',
    logo: './assets/logos/wrestlebros.svg',
    rating: '4.9',
    description: 'Step inside the squared circle! Perform flying suplexes, top-rope elbow drops, pin opponents, and unlock legendary championship wrestlers.'
  },
  {
    id: '2v2-io',
    name: '2v2.io',
    domain: '2v2.io',
    url: 'https://2v2.io/',
    genre: 'IO & Battle Arena',
    badge: 'DUO COMBAT',
    accentColor: '#6366F1',
    logo: './assets/logos/2v2io.svg',
    rating: '4.7',
    description: 'Team up with a friend or queue solo in intense 2v2 fast-action arena showdowns. High skill ceiling, fast matchmaking, and smooth combat.'
  },
  {
    id: 'oz-games',
    name: 'OZ Games',
    domain: 'ozgames.io',
    url: 'https://ozgames.io/',
    genre: 'Curated Games Hub',
    badge: 'UNBLOCKED HUB',
    accentColor: '#059669',
    logo: './assets/logos/ozgames.svg',
    rating: '4.8',
    description: 'Premier browser games catalog featuring unblocked hits, IO multiplayer rooms, action-packed runners, racing simulators, and school-ready games.'
  }
];

export function getGamingSites() {
  return GAMING_SITES;
}

export function renderGamingSection() {
  const container = document.querySelector('#gaming-grid');
  if (!container) return;

  container.innerHTML = GAMING_SITES.map(site => `
    <div class="glass-card gaming-card" data-id="${site.id}">
      <div class="card-glow" style="background: radial-gradient(circle at top right, ${site.accentColor}25, transparent 70%);"></div>
      
      <div class="card-header-row">
        <div class="gaming-logo-wrap" style="border-color: ${site.accentColor}50; background: ${site.accentColor}18;">
          <img
            src="${site.logo}"
            alt="${site.name} logo"
            class="gaming-logo-img"
            loading="lazy"
            onerror="this.style.display='none'; if (this.nextElementSibling) this.nextElementSibling.style.display='flex';"
          />
          <div class="gaming-logo-fallback" style="display:none; color: ${site.accentColor};">
            ${site.name.substring(0, 2).toUpperCase()}
          </div>
        </div>

        <div class="gaming-badge-wrap">
          <span class="card-badge" style="border-color: ${site.accentColor}50; color: ${site.accentColor}; background: ${site.accentColor}18;">
            ${site.badge}
          </span>
          <span class="gaming-rating">★ ${site.rating}</span>
        </div>
      </div>

      <div class="card-body">
        <div class="gaming-title-row">
          <h3 class="card-title">${site.name}</h3>
          <span class="gaming-domain">${site.domain}</span>
        </div>
        <p class="card-desc">${site.description}</p>
        <span class="gaming-genre-tag">${site.genre}</span>
      </div>

      <div class="card-footer">
        <a
          href="${site.url}"
          target="_blank"
          rel="noopener noreferrer"
          class="action-btn play-btn"
          title="Play ${site.name} now at ${site.domain}"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
            <polygon points="5 3 19 12 5 21 5 3"></polygon>
          </svg>
          <span>Play</span>
          <svg class="icon-arrow" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        </a>
      </div>
    </div>
  `).join('');
}

export function initGaming() {
  try {
    renderGamingSection();
  } catch (err) {
    console.error('Error initializing Gaming section:', err);
  }
}
