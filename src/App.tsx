import React, { useEffect, useMemo, useState } from 'react';
import {
  Game,
  GameCategory,
  GamesSubTab,
  ModalType,
  NavView,
  SearchEngineId,
  Shortcut,
  ShortcutCategory,
  VisitEntry,
} from './types';
import { CATEGORIES, GAMES_LIST } from './data/games';
import {
  PRESET_SHORTCUTS,
  SEARCH_ENGINES,
  SHORTCUT_SWATCHES,
  parseDirectUrl,
} from './data/kwasiData';
import { Navbar } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { AppsView } from './components/AppsView';
import { LibraryView } from './components/LibraryView';
import { HistoryView } from './components/HistoryView';
import { FavoritesView } from './components/FavoritesView';
import { GamePlayer } from './components/GamePlayer';
import { ShortcutModal } from './components/ShortcutModal';
import { Footer } from './components/Footer';
import { NetworkProvider } from './context/NetworkContext';
import { NetworkBanner } from './components/NetworkBanner';
import { NetworkDashboard } from './components/NetworkDashboard';
import { sound } from './utils/audio';

const KEYS = {
  SHORTCUTS: 'kwasi_shortcuts_v1',
  REMOVED_PRESETS: 'kwasi_removed_presets_v1',
  SEARCH_ENGINE: 'kwasi_search_engine_v1',
  VISIT_HISTORY: 'kwasi_visit_history_v1',
  FAVORITE_GAMES: 'kwasi_favorite_games_v1',
  RECENT_GAMES: 'kwasi_recent_games_v1',
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore private-mode or quota errors
  }
}

function loadInitialShortcuts(): Shortcut[] {
  const saved = readJson<Shortcut[] | null>(KEYS.SHORTCUTS, null);
  if (Array.isArray(saved)) return saved;
  return PRESET_SHORTCUTS;
}

function loadInitialFavoriteGames(): string[] {
  const current = readJson<string[] | null>(KEYS.FAVORITE_GAMES, null);
  if (Array.isArray(current)) return current;
  const legacy = readJson<string[] | null>('akwasi_games_favorites', null);
  return Array.isArray(legacy) ? legacy : [];
}

function loadInitialRecentGames(): string[] {
  const current = readJson<string[] | null>(KEYS.RECENT_GAMES, null);
  if (Array.isArray(current)) return current;
  const legacy = readJson<string[] | null>('akwasi_recently_played_games', null);
  return Array.isArray(legacy) ? legacy : [];
}

function findGameFromHash(): Game | null {
  try {
    const hash = window.location.hash;
    const match = hash.match(/game=([^&]+)/);
    if (!match) return null;
    const slug = decodeURIComponent(match[1]);
    return GAMES_LIST.find((g) => g.slug === slug || g.id === slug) ?? null;
  } catch {
    return null;
  }
}

export function App() {
  const [view, setView] = useState<NavView>(() => (findGameFromHash() ? 'player' : 'home'));
  const [previousView, setPreviousView] = useState<Exclude<NavView, 'player'>>('home');
  const [gamesSubTab, setGamesSubTab] = useState<GamesSubTab>('all');
  const [selectedGame, setSelectedGame] = useState<Game | null>(() => findGameFromHash());
  const [selectedCategory, setSelectedCategory] = useState<GameCategory>('all');
  const [gameSearchQuery, setGameSearchQuery] = useState('');

  const [shortcuts, setShortcuts] = useState<Shortcut[]>(loadInitialShortcuts);
  const [removedPresets, setRemovedPresets] = useState<string[]>(() =>
    readJson<string[]>(KEYS.REMOVED_PRESETS, [])
  );
  const [searchEngine, setSearchEngine] = useState<SearchEngineId>(() => {
    const saved = readJson<SearchEngineId>(KEYS.SEARCH_ENGINE, 'google');
    return SEARCH_ENGINES.some((e) => e.id === saved) ? saved : 'google';
  });
  const [visitHistory, setVisitHistory] = useState<VisitEntry[]>(() =>
    readJson<VisitEntry[]>(KEYS.VISIT_HISTORY, [])
  );

  const [favoriteGames, setFavoriteGames] = useState<string[]>(loadInitialFavoriteGames);
  const [recentlyPlayedIds, setRecentlyPlayedIds] = useState<string[]>(loadInitialRecentGames);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(sound.enabled);

  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [shortcutModalOpen, setShortcutModalOpen] = useState(false);
  const [editingShortcut, setEditingShortcut] = useState<Shortcut | null>(null);

  useEffect(() => {
    writeJson(KEYS.SHORTCUTS, shortcuts);
  }, [shortcuts]);

  useEffect(() => {
    writeJson(KEYS.REMOVED_PRESETS, removedPresets);
  }, [removedPresets]);

  useEffect(() => {
    writeJson(KEYS.SEARCH_ENGINE, searchEngine);
  }, [searchEngine]);

  useEffect(() => {
    writeJson(KEYS.VISIT_HISTORY, visitHistory);
  }, [visitHistory]);

  useEffect(() => {
    writeJson(KEYS.FAVORITE_GAMES, favoriteGames);
  }, [favoriteGames]);

  useEffect(() => {
    writeJson(KEYS.RECENT_GAMES, recentlyPlayedIds);
  }, [recentlyPlayedIds]);

  useEffect(() => {
    const onHashChange = () => {
      const matched = findGameFromHash();
      if (matched) {
        setSelectedGame(matched);
        setView('player');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const gameCounts = useMemo(() => {
    const counts = {} as Record<GameCategory, number>;
    CATEGORIES.forEach((c) => {
      counts[c.id] = 0;
    });
    counts.all = GAMES_LIST.length;
    GAMES_LIST.forEach((game) => {
      counts[game.category] = (counts[game.category] ?? 0) + 1;
    });
    return counts;
  }, []);

  const favoriteShortcuts = useMemo(
    () => shortcuts.filter((s) => s.isFavorite),
    [shortcuts]
  );

  const favoriteGameObjects = useMemo(
    () => GAMES_LIST.filter((g) => favoriteGames.includes(g.id)),
    [favoriteGames]
  );

  const recentlyPlayedGames = useMemo(() => {
    const map = new Map(GAMES_LIST.map((g) => [g.id, g]));
    return recentlyPlayedIds
      .map((id) => map.get(id))
      .filter((g): g is Game => Boolean(g));
  }, [recentlyPlayedIds]);

  const scrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const recordVisit = (item: {
    name: string;
    url: string;
    domain: string;
    iconKey?: string;
    color: string;
  }) => {
    const now = new Date().toISOString();
    const normUrl = item.url.replace(/\/$/, '').toLowerCase();
    setVisitHistory((prev) => {
      const existing = prev.find(
        (v) => v.url.replace(/\/$/, '').toLowerCase() === normUrl
      );
      if (existing) {
        const updated: VisitEntry = {
          ...existing,
          name: item.name,
          lastVisited: now,
          visitCount: existing.visitCount + 1,
        };
        return [updated, ...prev.filter((v) => v.id !== existing.id)].slice(0, 30);
      }
      const next: VisitEntry = {
        id: `visit-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: item.name,
        url: item.url,
        domain: item.domain,
        iconKey: item.iconKey,
        color: item.color,
        lastVisited: now,
        visitCount: 1,
      };
      return [next, ...prev].slice(0, 30);
    });
  };

  const openExternalSafely = (url: string) => {
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };

  const handleLaunchShortcut = (shortcut: Shortcut) => {
    sound.playClick();
    recordVisit({
      name: shortcut.name,
      url: shortcut.url,
      domain: shortcut.domain,
      iconKey: shortcut.iconKey,
      color: shortcut.color,
    });
    openExternalSafely(shortcut.url);
  };

  const handleOpenVisit = (entry: VisitEntry) => {
    sound.playClick();
    recordVisit({
      name: entry.name,
      url: entry.url,
      domain: entry.domain,
      iconKey: entry.iconKey,
      color: entry.color,
    });
    openExternalSafely(entry.url);
  };

  const handleUniversalSearch = (rawQuery: string, engineId: SearchEngineId) => {
    const trimmed = rawQuery.trim();
    if (!trimmed) return;

    if (engineId === 'kwasi-games') {
      setGameSearchQuery(trimmed);
      setGamesSubTab('all');
      setSelectedCategory('all');
      setView('games');
      scrollTop();
      return;
    }

    const direct = parseDirectUrl(trimmed);
    if (direct) {
      recordVisit({
        name: direct.domain,
        url: direct.url,
        domain: direct.domain,
        color: '#2D2926',
      });
      openExternalSafely(direct.url);
      return;
    }

    const engine = SEARCH_ENGINES.find((e) => e.id === engineId) || SEARCH_ENGINES[0];
    if (engine.urlTemplate) {
      const targetUrl = `${engine.urlTemplate}${encodeURIComponent(trimmed)}`;
      recordVisit({
        name: `${trimmed} — ${engine.name}`,
        url: targetUrl,
        domain: new URL(targetUrl).hostname.replace(/^www\./i, ''),
        iconKey: engine.id === 'duckduckgo' ? undefined : engine.id,
        color: engine.accentHex,
      });
      openExternalSafely(targetUrl);
    }
  };

  const handleSaveShortcut = (data: {
    id?: string;
    name: string;
    url: string;
    domain: string;
    category: ShortcutCategory;
    description?: string;
    color: string;
    isFavorite: boolean;
    iconKey?: string;
  }) => {
    if (data.id) {
      setShortcuts((prev) =>
        prev.map((sc) =>
          sc.id === data.id
            ? {
                ...sc,
                name: data.name,
                url: data.url,
                domain: data.domain,
                category: data.category,
                description: data.description,
                color: data.color,
                isFavorite: data.isFavorite,
                iconKey: data.iconKey ?? sc.iconKey,
              }
            : sc
        )
      );
      return;
    }

    const created: Shortcut = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: data.name,
      url: data.url,
      domain: data.domain,
      category: data.category,
      description: data.description,
      color: data.color,
      iconKey: data.iconKey,
      isPreset: false,
      isFavorite: data.isFavorite,
    };
    setShortcuts((prev) => [created, ...prev]);
  };

  const handleDeleteShortcut = (id: string) => {
    const target = shortcuts.find((s) => s.id === id);
    if (target?.isPreset) {
      setRemovedPresets((prev) => (prev.includes(id) ? prev : [...prev, id]));
    }
    setShortcuts((prev) => prev.filter((s) => s.id !== id));
  };

  const handleToggleFavoriteShortcut = (id: string) => {
    setShortcuts((prev) =>
      prev.map((sc) => (sc.id === id ? { ...sc, isFavorite: !sc.isFavorite } : sc))
    );
  };

  const handleRestoreDefaultShortcuts = () => {
    const existingIds = new Set(shortcuts.map((s) => s.id));
    const missingPresets = PRESET_SHORTCUTS.filter((p) => !existingIds.has(p.id));
    setShortcuts((prev) => [...prev, ...missingPresets]);
    setRemovedPresets([]);
  };

  const handleSaveHistoryAsShortcut = (entry: VisitEntry) => {
    const exists = shortcuts.some(
      (s) => s.url.replace(/\/$/, '').toLowerCase() === entry.url.replace(/\/$/, '').toLowerCase()
    );
    if (exists) return;
    handleSaveShortcut({
      name: entry.name.split(' — ')[0].slice(0, 32),
      url: entry.url,
      domain: entry.domain,
      category: 'custom',
      color: entry.color || SHORTCUT_SWATCHES[0].hex,
      iconKey: entry.iconKey,
      isFavorite: false,
    });
  };

  const handleNavigate = (nextView: NavView) => {
    if (nextView === 'player') return;
    setSelectedGame(null);
    setView(nextView);
    if (nextView === 'home') {
      setSelectedCategory('all');
      setGameSearchQuery('');
    }
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    scrollTop();
  };

  const handleOpenGamesTab = (tab: GamesSubTab, category: GameCategory = 'all') => {
    setGamesSubTab(tab);
    setSelectedCategory(category);
    setSelectedGame(null);
    setView('games');
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    scrollTop();
  };

  const handlePlayGame = (game: Game) => {
    if (view !== 'player') {
      setPreviousView(view);
    }
    setSelectedGame(game);
    setView('player');
    setRecentlyPlayedIds((prev) => [game.id, ...prev.filter((id) => id !== game.id)].slice(0, 12));
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${window.location.search}#game=${encodeURIComponent(game.slug)}`
    );
    scrollTop();
  };

  const handleBackFromPlayer = () => {
    setSelectedGame(null);
    setView(previousView);
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    scrollTop();
  };

  const handleToggleFavoriteGame = (gameId: string) => {
    setFavoriteGames((prev) =>
      prev.includes(gameId) ? prev.filter((id) => id !== gameId) : [...prev, gameId]
    );
  };

  const handlePlayRandom = () => {
    const pool = selectedGame
      ? GAMES_LIST.filter((g) => g.id !== selectedGame.id)
      : GAMES_LIST;
    const pick = pool[Math.floor(Math.random() * pool.length)] || GAMES_LIST[0];
    if (pick) handlePlayGame(pick);
  };

  const handleToggleSound = () => {
    const next = sound.toggleSound();
    setSoundEnabled(next);
  };

  const backLabel = useMemo(() => {
    switch (previousView) {
      case 'home':
        return 'Home';
      case 'apps':
        return 'Apps';
      case 'history':
        return 'History';
      case 'favorites':
        return 'Favorites';
      case 'games':
      default:
        return 'Games';
    }
  }, [previousView]);

  const totalFavoritesCount = favoriteShortcuts.length + favoriteGameObjects.length;

  return (
    <NetworkProvider>
      <div className="min-h-screen flex flex-col bg-[#FBF7F0] text-[#141210]">
        <Navbar
          activeView={view}
          onNavigate={handleNavigate}
          onOpenAddShortcut={() => {
            setEditingShortcut(null);
            setShortcutModalOpen(true);
          }}
          shortcuts={shortcuts}
          onLaunchShortcut={handleLaunchShortcut}
          favoritesCount={totalFavoritesCount}
        />

        <NetworkBanner />

        <main className="flex-1 w-full">
        {view === 'home' && (
          <HomeView
            games={GAMES_LIST}
            shortcuts={shortcuts}
            visitHistory={visitHistory}
            favorites={favoriteGames}
            searchEngine={searchEngine}
            onSelectSearchEngine={setSearchEngine}
            onUniversalSearch={handleUniversalSearch}
            onLaunchShortcut={handleLaunchShortcut}
            onOpenAddShortcut={() => {
              setEditingShortcut(null);
              setShortcutModalOpen(true);
            }}
            onOpenEditShortcut={(sc) => {
              setEditingShortcut(sc);
              setShortcutModalOpen(true);
            }}
            onOpenVisit={handleOpenVisit}
            onToggleFavoriteGame={handleToggleFavoriteGame}
            onPlayGame={handlePlayGame}
            onNavigate={handleNavigate}
            onOpenGamesTab={handleOpenGamesTab}
            onPlayRandom={handlePlayRandom}
            gameCounts={gameCounts}
          />
        )}

        {view === 'apps' && (
          <AppsView
            shortcuts={shortcuts}
            hasRemovedPresets={removedPresets.length > 0}
            onLaunchShortcut={handleLaunchShortcut}
            onToggleFavoriteShortcut={handleToggleFavoriteShortcut}
            onOpenAdd={() => {
              setEditingShortcut(null);
              setShortcutModalOpen(true);
            }}
            onOpenEdit={(sc) => {
              setEditingShortcut(sc);
              setShortcutModalOpen(true);
            }}
            onRestoreDefaults={handleRestoreDefaultShortcuts}
          />
        )}

        {view === 'games' && (
          <LibraryView
            subTab={gamesSubTab}
            onChangeSubTab={setGamesSubTab}
            games={GAMES_LIST}
            favorites={favoriteGames}
            recentlyPlayedIds={recentlyPlayedIds}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            searchQuery={gameSearchQuery}
            onSearchChange={setGameSearchQuery}
            onToggleFavorite={handleToggleFavoriteGame}
            onPlayGame={handlePlayGame}
            gameCounts={gameCounts}
          />
        )}

        {view === 'history' && (
          <HistoryView
            visitHistory={visitHistory}
            shortcuts={shortcuts}
            recentlyPlayedGames={recentlyPlayedGames}
            favoriteGameIds={favoriteGames}
            onOpenVisit={handleOpenVisit}
            onRemoveVisit={(id) =>
              setVisitHistory((prev) => prev.filter((v) => v.id !== id))
            }
            onClearHistory={() => setVisitHistory([])}
            onSaveAsShortcut={handleSaveHistoryAsShortcut}
            onToggleFavoriteGame={handleToggleFavoriteGame}
            onPlayGame={handlePlayGame}
            onGoHome={() => handleNavigate('home')}
          />
        )}

        {view === 'favorites' && (
          <FavoritesView
            favoriteShortcuts={favoriteShortcuts}
            favoriteGames={favoriteGameObjects}
            onLaunchShortcut={handleLaunchShortcut}
            onToggleFavoriteShortcut={handleToggleFavoriteShortcut}
            onEditShortcut={(sc) => {
              setEditingShortcut(sc);
              setShortcutModalOpen(true);
            }}
            onToggleFavoriteGame={handleToggleFavoriteGame}
            onPlayGame={handlePlayGame}
            onOpenAddShortcut={() => {
              setEditingShortcut(null);
              setShortcutModalOpen(true);
            }}
            onNavigate={handleNavigate}
          />
        )}

        {view === 'player' && selectedGame && (
          <GamePlayer
            game={selectedGame}
            backLabel={backLabel}
            onBack={handleBackFromPlayer}
            isFavorite={favoriteGames.includes(selectedGame.id)}
            onToggleFavorite={handleToggleFavoriteGame}
            onSelectGame={handlePlayGame}
            favorites={favoriteGames}
            soundEnabled={soundEnabled}
            onToggleSound={handleToggleSound}
          />
        )}
      </main>

      <Footer
        onNavigate={handleNavigate}
        onOpenModal={setActiveModal}
        activeModal={activeModal}
        onCloseModal={() => setActiveModal(null)}
      />

        <ShortcutModal
          isOpen={shortcutModalOpen}
          editingShortcut={editingShortcut}
          onClose={() => {
            setShortcutModalOpen(false);
            setEditingShortcut(null);
          }}
          onSave={handleSaveShortcut}
          onDelete={handleDeleteShortcut}
        />

        <NetworkDashboard />
      </div>
    </NetworkProvider>
  );
}

export default App;
