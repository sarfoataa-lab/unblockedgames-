/**
 * Akwasi Unblocked Games - Game Library & Gaming Section Engine
 * Features legitimate web hits and curated browser games:
 * - Categories: Action, Arcade, Racing, Sports, Puzzle, Multiplayer, Strategy
 * - Category filtering, live search, favorites persistence (localStorage), recently played tracking
 * - Random game selector from configured catalog
 * - Smooth hover effects, thumbnail zoom, glassmorphism cards
 */

import { showSchoolFilterModal } from "./schoolFilterHelper.js";

export const GAMING_SITES = [
  // FEATURED HITS & SPORTS
  {
    id: 'soccer-bros',
    name: 'Soccer Bros',
    domain: 'soccerbros.com',
    url: 'https://soccerbros.com/',
    category: 'Sports',
    badge: '1v1 & 2v2',
    accentColor: '#10B981',
    logo: './assets/logos/soccerbros.svg',
    rating: '4.9',
    description: 'Fast-paced multiplayer arcade soccer action. Pick your pro bro, score bicycle kicks, and dominate the pitch.'
  },
  {
    id: 'football-bros',
    name: 'Football Bros',
    domain: 'footballbros.com',
    url: 'https://footballbros.com/',
    category: 'Sports',
    badge: 'RETRO FOOTBALL',
    accentColor: '#EA580C',
    logo: './assets/logos/footballbros.svg',
    rating: '4.8',
    description: 'Throw hail-mary passes, perform stiff-arms, break tackles, and score electrifying touchdowns in retro gridiron style.'
  },
  {
    id: 'wrestle-bros',
    name: 'Wrestle Bros',
    domain: 'wrestlebros.com',
    url: 'https://wrestlebros.com/',
    category: 'Action',
    badge: 'RING MAYHEM',
    accentColor: '#EF4444',
    logo: './assets/logos/wrestlebros.svg',
    rating: '4.9',
    description: 'Step inside the squared circle! Perform flying suplexes, top-rope elbow drops, and unlock championship wrestlers.'
  },
  {
    id: 'basket-bros',
    name: 'Basket Bros',
    domain: 'basketbros.io',
    url: 'https://basketbros.io/',
    category: 'Sports',
    badge: 'HOOPS PVP',
    accentColor: '#F59E0B',
    logo: './assets/logos/gaming.svg',
    rating: '4.8',
    description: 'Classic high-flying 1v1 and 2v2 basketball showdown. Throw down monster dunks and sink clutch step-back threes.'
  },
  {
    id: 'retro-bowl',
    name: 'Retro Bowl',
    domain: 'poki.com/en/g/retro-bowl',
    url: 'https://poki.com/en/g/retro-bowl',
    category: 'Sports',
    badge: '8-BIT CLASSIC',
    accentColor: '#3B82F6',
    logo: './assets/logos/poki.svg',
    rating: '4.9',
    description: 'The ultimate American football franchise sim. Call plays, draft superstars, manage your team, and win the championship.'
  },

  // WEB HUBS & ARCADE
  {
    id: 'poki',
    name: 'Poki Games Hub',
    domain: 'poki.com',
    url: 'https://poki.com/',
    category: 'Arcade',
    badge: 'POPULAR HUB',
    accentColor: '#00D2B4',
    logo: './assets/logos/poki.svg',
    rating: '4.9',
    description: 'Play thousands of top free web games including Subway Surfers, Stickman Hook, and Temple Run with zero downloads.'
  },
  {
    id: 'subway-surfers',
    name: 'Subway Surfers',
    domain: 'poki.com/en/g/subway-surfers',
    url: 'https://poki.com/en/g/subway-surfers',
    category: 'Arcade',
    badge: 'ENDLESS RUNNER',
    accentColor: '#06B6D4',
    logo: './assets/logos/poki.svg',
    rating: '4.9',
    description: 'Dash through the subway tracks, dodge speeding trains, collect coins, and outrun the grumpy inspector on your hoverboard.'
  },
  {
    id: 'crossy-road',
    name: 'Crossy Road',
    domain: 'poki.com/en/g/crossy-road',
    url: 'https://poki.com/en/g/crossy-road',
    category: 'Arcade',
    badge: 'ENDLESS HOPPER',
    accentColor: '#84CC16',
    logo: './assets/logos/poki.svg',
    rating: '4.7',
    description: 'Hop across busy highways, rushing rivers, and train tracks in this blocky, addictive arcade survival adventure.'
  },

  // RACING
  {
    id: 'smash-karts',
    name: 'Smash Karts',
    domain: 'smashkarts.io',
    url: 'https://smashkarts.io/',
    category: 'Racing',
    badge: '3D KART BATTLE',
    accentColor: '#EC4899',
    logo: './assets/logos/gaming.svg',
    rating: '4.9',
    description: '3D multiplayer kart combat battle royale. Pick up rocket launchers, landmines, and spikeballs to eliminate rival racers.'
  },
  {
    id: 'moto-x3m',
    name: 'Moto X3M',
    domain: 'poki.com/en/g/moto-x3m',
    url: 'https://poki.com/en/g/moto-x3m',
    category: 'Racing',
    badge: 'BIKE STUNTS',
    accentColor: '#F97316',
    logo: './assets/logos/poki.svg',
    rating: '4.8',
    description: 'Speed through extreme obstacle tracks on a high-power dirt bike. Perform flips, avoid deadly saws, and race the clock.'
  },
  {
    id: 'drift-hunters',
    name: 'Drift Hunters',
    domain: 'drift-hunters.io',
    url: 'https://drift-hunters.io/',
    category: 'Racing',
    badge: 'SIMULATOR',
    accentColor: '#A855F7',
    logo: './assets/logos/gaming.svg',
    rating: '4.7',
    description: 'Tune your drift cars, upgrade turbochargers, hit apexes, and pull off huge tandem drifts across scenic tracks.'
  },

  // MULTIPLAYER & IO
  {
    id: '2v2-io',
    name: '2v2.io',
    domain: '2v2.io',
    url: 'https://2v2.io/',
    category: 'Multiplayer',
    badge: 'DUO COMBAT',
    accentColor: '#6366F1',
    logo: './assets/logos/2v2io.svg',
    rating: '4.7',
    description: 'Team up with a buddy or queue solo in intense 2v2 fast-action arena showdowns with smooth combat matchmaking.'
  },
  {
    id: 'slither-io',
    name: 'Slither.io',
    domain: 'slither.io',
    url: 'https://slither.io/',
    category: 'Multiplayer',
    badge: 'SNAKE ARENA',
    accentColor: '#10B981',
    logo: './assets/logos/gaming.svg',
    rating: '4.8',
    description: 'Eat glowing orbs, outmaneuver massive snakes, encircle rivals, and grow to become the longest serpent in the arena.'
  },
  {
    id: 'paper-io-2',
    name: 'Paper.io 2',
    domain: 'paper-io.com',
    url: 'https://paper-io.com/',
    category: 'Multiplayer',
    badge: 'TERRITORY IO',
    accentColor: '#0EA5E9',
    logo: './assets/logos/gaming.svg',
    rating: '4.7',
    description: 'Conquer the arena by enclosing space with your color trail. Watch your tail and bite opponents who enter your territory.'
  },
  {
    id: 'shell-shockers',
    name: 'Shell Shockers',
    domain: 'shellshock.io',
    url: 'https://shellshock.io/',
    category: 'Multiplayer',
    badge: 'EGG FPS',
    accentColor: '#F59E0B',
    logo: './assets/logos/gaming.svg',
    rating: '4.8',
    description: 'The world premier egg-based 3D multiplayer shooter. Crack shells with sniper rifles, shotguns, and egg-streme firepower.'
  },

  // ACTION & SHOOTER
  {
    id: '1v1-lol',
    name: '1v1.LOL',
    domain: '1v1.lol',
    url: 'https://1v1.lol/',
    category: 'Action',
    badge: 'BUILD & SHOOT',
    accentColor: '#38BDF8',
    logo: './assets/logos/gaming.svg',
    rating: '4.8',
    description: 'Competitive 3D battle royale training sim. Master rapid wall and ramp building, shotgun edits, and box-fight duels.'
  },
  {
    id: 'krunker',
    name: 'Krunker',
    domain: 'krunker.io',
    url: 'https://krunker.io/',
    category: 'Action',
    badge: 'FAST FPS',
    accentColor: '#EF4444',
    logo: './assets/logos/gaming.svg',
    rating: '4.8',
    description: 'Lightning-fast pixelated first-person shooter. Slide-hop across maps, customize loadouts, and play user-made game modes.'
  },

  // PUZZLE
  {
    id: '2048',
    name: '2048',
    domain: 'play2048.co',
    url: 'https://play2048.co/',
    category: 'Puzzle',
    badge: 'BRAIN TEASER',
    accentColor: '#EAB308',
    logo: './assets/logos/gaming.svg',
    rating: '4.9',
    description: 'Join identical numbers, slide tiles across the grid, plan ahead, and merge your way to the elusive 2048 tile.'
  },
  {
    id: 'wordle',
    name: 'Wordle',
    domain: 'nytimes.com/games/wordle',
    url: 'https://www.nytimes.com/games/wordle/index.html',
    category: 'Puzzle',
    badge: 'DAILY WORD',
    accentColor: '#22C55E',
    logo: './assets/logos/google.svg',
    rating: '4.9',
    description: 'Guess the hidden 5-letter word in six tries. Use color-coded hints to eliminate letters and sharpen your vocabulary.'
  },
  {
    id: 'cut-the-rope',
    name: 'Cut the Rope',
    domain: 'poki.com/en/g/cut-the-rope',
    url: 'https://poki.com/en/g/cut-the-rope',
    category: 'Puzzle',
    badge: 'PHYSICS PUZZLE',
    accentColor: '#10B981',
    logo: './assets/logos/poki.svg',
    rating: '4.8',
    description: 'Cut ropes with precision physics, pop bubbles, avoid spikes, and feed candy to the hungry green monster Om Nom.'
  },

  // STRATEGY
  {
    id: 'oz-games',
    name: 'OZ Games Hub',
    domain: 'ozgames.io',
    url: 'https://ozgames.io/',
    category: 'Strategy',
    badge: 'CURATED HUB',
    accentColor: '#059669',
    logo: './assets/logos/ozgames.svg',
    rating: '4.8',
    description: 'Curated collection of unblocked strategy games, tower defense hits, puzzle challenges, and school-ready classics.'
  },
  {
    id: 'chess',
    name: 'Chess.com',
    domain: 'chess.com/play/online',
    url: 'https://www.chess.com/play/online',
    category: 'Strategy',
    badge: 'GRANDMASTER',
    accentColor: '#64748B',
    logo: './assets/logos/google.svg',
    rating: '4.9',
    description: 'Play online chess against millions of players worldwide or challenge adaptive AI bots with game analysis.'
  },
  {
    id: 'bloons-td',
    name: 'Bloons Tower Defense',
    domain: 'poki.com',
    url: 'https://poki.com/',
    category: 'Strategy',
    badge: 'TOWER DEFENSE',
    accentColor: '#F59E0B',
    logo: './assets/logos/poki.svg',
    rating: '4.9',
    description: 'Position dart monkeys, super monkeys, and tack shooters to pop relentless waves of balloons before they reach the exit.'
  }
];

// Local Storage Keys
const FAVORITES_KEY = 'akwasi_game_favorites';
const RECENT_KEY = 'akwasi_recently_played';

export function getFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

export function isGameFavorite(gameId) {
  const favs = getFavorites();
  return favs.includes(gameId);
}

export function toggleGameFavorite(gameId) {
  try {
    let favs = getFavorites();
    if (favs.includes(gameId)) {
      favs = favs.filter(id => id !== gameId);
    } else {
      favs.push(gameId);
    }
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favs));
    updateStatsCounter();
    return favs.includes(gameId);
  } catch (e) {
    return false;
  }
}

export function getRecentlyPlayed() {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

export function recordGamePlayed(gameId) {
  try {
    let recents = getRecentlyPlayed();
    recents = [gameId, ...recents.filter(id => id !== gameId)].slice(0, 15);
    localStorage.setItem(RECENT_KEY, JSON.stringify(recents));
    updateStatsCounter();
  } catch (e) {}
}

export function getRandomGame() {
  const idx = Math.floor(Math.random() * GAMING_SITES.length);
  return GAMING_SITES[idx];
}

export function getGamingSites() {
  return GAMING_SITES;
}

// Current Filter State
let currentCategory = 'All';
let currentSearchQuery = '';
let showingFavoritesOnly = false;
let showingRecentOnly = false;

/**
 * Renders the dedicated Game Library grid with filters, search, and action handlers
 */
export function renderGameLibrary() {
  const container = document.querySelector('#game-library-grid');
  if (!container) return;

  const favorites = getFavorites();
  const recents = getRecentlyPlayed();

  let filtered = GAMING_SITES.filter(game => {
    // 1. Category Filter
    if (currentCategory !== 'All' && game.category.toLowerCase() !== currentCategory.toLowerCase()) {
      return false;
    }

    // 2. Favorites only
    if (showingFavoritesOnly && !favorites.includes(game.id)) {
      return false;
    }

    // 3. Recently played only
    if (showingRecentOnly && !recents.includes(game.id)) {
      return false;
    }

    // 4. Text Search
    if (currentSearchQuery) {
      const q = currentSearchQuery.toLowerCase();
      return (
        game.name.toLowerCase().includes(q) ||
        game.description.toLowerCase().includes(q) ||
        game.category.toLowerCase().includes(q) ||
        game.badge.toLowerCase().includes(q)
      );
    }

    return true;
  });

  // If showing recent, sort in the order they were played
  if (showingRecentOnly) {
    filtered.sort((a, b) => recents.indexOf(a.id) - recents.indexOf(b.id));
  }

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="empty-state-box" style="grid-column: 1 / -1; padding: 40px 20px; text-align: center;">
        <div style="font-size: 38px; margin-bottom: 12px;">🎮</div>
        <p class="empty-state-title" style="font-size: 17px; font-weight: 700; color: #f1f5f9; margin-bottom: 6px;">No games found</p>
        <p class="empty-state-desc" style="font-size: 13.5px; color: #94a3b8; margin: 0;">Try adjusting your search terms or picking another category filter above.</p>
        <button type="button" class="action-btn" id="clear-game-filters-btn" style="margin-top: 16px; padding: 8px 18px; display: inline-flex;">Reset Filters</button>
      </div>
    `;
    const resetBtn = document.getElementById('clear-game-filters-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        currentCategory = 'All';
        currentSearchQuery = '';
        showingFavoritesOnly = false;
        showingRecentOnly = false;
        updateFilterUI();
        renderGameLibrary();
      });
    }
    return;
  }

  container.innerHTML = filtered.map(game => {
    const isFav = favorites.includes(game.id);
    return `
      <div class="glass-card game-lib-card" data-id="${game.id}" data-category="${game.category}">
        <div class="card-glow" style="background: radial-gradient(circle at top right, ${game.accentColor}25, transparent 70%);"></div>
        
        <!-- Thumbnail & Logo Wrapper with subtle hover zoom -->
        <div class="game-thumb-wrap" style="background: linear-gradient(135deg, ${game.accentColor}18 0%, rgba(15, 23, 42, 0.95) 100%);">
          <div class="game-thumb-inner">
            <img
              src="${game.logo}"
              alt="${game.name} thumbnail"
              class="game-thumb-img"
              loading="lazy"
              onerror="this.style.display='none'; if (this.nextElementSibling) this.nextElementSibling.style.display='flex';"
            />
            <div class="gaming-logo-fallback" style="display:none; color: ${game.accentColor}; font-size: 26px; font-weight: 900;">
              ${game.name.substring(0, 2).toUpperCase()}
            </div>
          </div>
          <span class="game-category-badge" style="border-color: ${game.accentColor}50; color: ${game.accentColor}; background: ${game.accentColor}22;">
            ${game.category}
          </span>
          <button 
            type="button" 
            class="game-fav-btn ${isFav ? 'is-fav' : ''}" 
            data-game-id="${game.id}" 
            title="${isFav ? 'Remove from favorites' : 'Save to favorites'}"
            aria-label="${isFav ? 'Remove from favorites' : 'Save to favorites'}"
          >
            ★
          </button>
        </div>

        <div class="game-card-body">
          <div class="game-card-title-row">
            <h3 class="game-card-title">${game.name}</h3>
            <span class="game-rating-tag">★ ${game.rating}</span>
          </div>
          <p class="game-card-desc">${game.description}</p>
        </div>

        <div class="game-card-footer">
          <a
            href="${game.url}"
            target="_blank"
            rel="noopener noreferrer"
            class="action-btn game-play-btn"
            data-game-id="${game.id}"
            data-game-name="${game.name}"
            data-game-url="${game.url}"
            title="Play ${game.name} at ${game.domain}"
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
              <polygon points="5 3 19 12 5 21 5 3"></polygon>
            </svg>
            <span>Play</span>
            <svg class="icon-arrow" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="9 18 15 12 9 6"></polyline>
            </svg>
          </a>
          <button
            type="button"
            class="game-filter-help-btn"
            data-game-name="${game.name}"
            data-game-url="${game.url}"
            title="School district network options & unblock fallback"
          >
            🛡️
          </button>
        </div>
      </div>
    `;
  }).join('');

  // Attach favorite button handlers
  container.querySelectorAll('.game-fav-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const gid = btn.getAttribute('data-game-id');
      if (!gid) return;
      const nowFav = toggleGameFavorite(gid);
      btn.classList.toggle('is-fav', nowFav);
      btn.setAttribute('title', nowFav ? 'Remove from favorites' : 'Save to favorites');
      if (showingFavoritesOnly) {
        renderGameLibrary();
      }
    });
  });

  // Attach play click handlers to record recently played and gracefully handle offline
  container.querySelectorAll('.game-play-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const gid = btn.getAttribute('data-game-id');
      const gname = btn.getAttribute('data-game-name');
      const gurl = btn.getAttribute('data-game-url');
      if (gid) recordGamePlayed(gid);

      if (navigator.onLine === false) {
        e.preventDefault();
        showSchoolFilterModal(gname, gurl);
      }
    });
  });

  // Attach school network filter help modal buttons
  container.querySelectorAll('.game-filter-help-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const gname = btn.getAttribute('data-game-name');
      const gurl = btn.getAttribute('data-game-url');
      showSchoolFilterModal(gname, gurl);
    });
  });
}

function updateFilterUI() {
  document.querySelectorAll('.game-cat-pill').forEach(pill => {
    const cat = pill.getAttribute('data-category');
    pill.classList.toggle('cat-active', cat === currentCategory && !showingFavoritesOnly && !showingRecentOnly);
  });

  const favFilterBtn = document.getElementById('filter-favorites-btn');
  if (favFilterBtn) {
    favFilterBtn.classList.toggle('cat-active', showingFavoritesOnly);
  }

  const recentFilterBtn = document.getElementById('filter-recent-btn');
  if (recentFilterBtn) {
    recentFilterBtn.classList.toggle('cat-active', showingRecentOnly);
  }
}

/**
 * Updates dynamic statistics counters in Portal Statistics section & status bar
 */
export function updateStatsCounter() {
  const gamesCountEl = document.getElementById('stat-games-count');
  const favsCountEl = document.getElementById('stat-favs-count');
  const recentCountEl = document.getElementById('stat-recent-count');
  const catCountEl = document.getElementById('stat-cat-count');
  const barGamesEl = document.getElementById('status-bar-games-val');

  const favs = getFavorites();
  const recents = getRecentlyPlayed();

  if (gamesCountEl) gamesCountEl.textContent = `${GAMING_SITES.length}+`;
  if (barGamesEl) barGamesEl.textContent = `${GAMING_SITES.length}+`;
  if (favsCountEl) favsCountEl.textContent = `${favs.length}`;
  if (recentCountEl) recentCountEl.textContent = `${recents.length}`;

  const categories = new Set(GAMING_SITES.map(g => g.category));
  if (catCountEl) catCountEl.textContent = `${categories.size}`;
}

/**
 * Initializes Game Library bindings, category tabs, random button, and search
 */
export function initGaming() {
  try {
    // Initial Render
    renderGameLibrary();
    updateStatsCounter();

    // Category filter pills
    document.querySelectorAll('.game-cat-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        const cat = pill.getAttribute('data-category');
        if (!cat) return;
        currentCategory = cat;
        showingFavoritesOnly = false;
        showingRecentOnly = false;
        updateFilterUI();
        renderGameLibrary();
      });
    });

    // Favorites Filter button
    const favFilterBtn = document.getElementById('filter-favorites-btn');
    if (favFilterBtn) {
      favFilterBtn.addEventListener('click', () => {
        showingFavoritesOnly = !showingFavoritesOnly;
        showingRecentOnly = false;
        updateFilterUI();
        renderGameLibrary();
      });
    }

    // Recent Filter button
    const recentFilterBtn = document.getElementById('filter-recent-btn');
    if (recentFilterBtn) {
      recentFilterBtn.addEventListener('click', () => {
        showingRecentOnly = !showingRecentOnly;
        showingFavoritesOnly = false;
        updateFilterUI();
        renderGameLibrary();
      });
    }

    // Game Search Input
    const gameSearchInput = document.getElementById('game-library-search');
    if (gameSearchInput) {
      gameSearchInput.addEventListener('input', (e) => {
        const target = e.target;
        currentSearchQuery = target ? target.value.trim() : '';
        renderGameLibrary();
      });
    }

    // Random Game Button in Library Header
    const randomGameBtn = document.getElementById('lib-random-game-btn');
    if (randomGameBtn) {
      randomGameBtn.addEventListener('click', () => {
        const game = getRandomGame();
        if (!game) return;
        recordGamePlayed(game.id);
        window.open(game.url, '_blank', 'noopener,noreferrer');
      });
    }

    // Quick Action Bar: Random Game
    const quickRandomBtn = document.getElementById('action-random-game');
    if (quickRandomBtn) {
      quickRandomBtn.addEventListener('click', () => {
        const game = getRandomGame();
        if (!game) return;
        recordGamePlayed(game.id);
        window.open(game.url, '_blank', 'noopener,noreferrer');
      });
    }

    // Quick Action Bar: Favorites
    const quickFavBtn = document.getElementById('action-favorites');
    if (quickFavBtn) {
      quickFavBtn.addEventListener('click', () => {
        showingFavoritesOnly = true;
        showingRecentOnly = false;
        updateFilterUI();
        renderGameLibrary();
        const section = document.getElementById('game-library-section');
        if (section) section.scrollIntoView({ behavior: 'smooth' });
      });
    }

    // Quick Action Bar: Recent
    const quickRecentBtn = document.getElementById('action-recent');
    if (quickRecentBtn) {
      quickRecentBtn.addEventListener('click', () => {
        showingRecentOnly = true;
        showingFavoritesOnly = false;
        updateFilterUI();
        renderGameLibrary();
        const section = document.getElementById('game-library-section');
        if (section) section.scrollIntoView({ behavior: 'smooth' });
      });
    }

  } catch (err) {
    console.error('Error initializing gaming library:', err);
  }
}
