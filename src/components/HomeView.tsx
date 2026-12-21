import React, { useMemo, useState } from 'react';
import {
  Game,
  GameCategory,
  GamesSubTab,
  NavView,
  SearchEngineId,
  Shortcut,
  VisitEntry,
} from '../types';
import { CATEGORIES } from '../data/games';
import {
  SEARCH_ENGINES,
  formatRelativeTime,
  parseDirectUrl,
} from '../data/kwasiData';
import { GameCard } from './GameCard';
import { GameThumbnail } from './GameThumbnail';
import { ShortcutIcon } from './ShortcutIcon';
import { getCategoryIcon } from './CategoryBar';
import {
  Search,
  X,
  Plus,
  Pencil,
  ArrowRight,
  ExternalLink,
  Shuffle,
  Clock,
  Globe,
} from 'lucide-react';
import { sound } from '../utils/audio';

interface HomeViewProps {
  games: Game[];
  shortcuts: Shortcut[];
  visitHistory: VisitEntry[];
  favorites: string[];
  searchEngine: SearchEngineId;
  onSelectSearchEngine: (engine: SearchEngineId) => void;
  onUniversalSearch: (query: string, engine: SearchEngineId) => void;
  onLaunchShortcut: (shortcut: Shortcut) => void;
  onOpenAddShortcut: () => void;
  onOpenEditShortcut: (shortcut: Shortcut) => void;
  onOpenVisit: (entry: VisitEntry) => void;
  onToggleFavoriteGame: (gameId: string) => void;
  onPlayGame: (game: Game) => void;
  onNavigate: (view: NavView) => void;
  onOpenGamesTab: (tab: GamesSubTab, category?: GameCategory) => void;
  onPlayRandom: () => void;
  gameCounts: Record<GameCategory, number>;
}

export const HomeView: React.FC<HomeViewProps> = ({
  games,
  shortcuts,
  visitHistory,
  favorites,
  searchEngine,
  onSelectSearchEngine,
  onUniversalSearch,
  onLaunchShortcut,
  onOpenAddShortcut,
  onOpenEditShortcut,
  onOpenVisit,
  onToggleFavoriteGame,
  onPlayGame,
  onNavigate,
  onOpenGamesTab,
  onPlayRandom,
  gameCounts,
}) => {
  const [query, setQuery] = useState('');

  const activeEngine =
    SEARCH_ENGINES.find((e) => e.id === searchEngine) || SEARCH_ENGINES[0];

  const directUrl = useMemo(() => parseDirectUrl(query), [query]);

  const liveGameMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || searchEngine !== 'kwasi-games') return [];
    return games
      .filter(
        (g) =>
          g.title.toLowerCase().includes(q) ||
          g.category.toLowerCase().includes(q) ||
          g.shortDesc.toLowerCase().includes(q) ||
          g.tags.some((t) => t.toLowerCase().includes(q))
      )
      .slice(0, 5);
  }, [games, query, searchEngine]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    sound.playClick();
    onUniversalSearch(query, searchEngine);
    if (searchEngine !== 'kwasi-games') {
      setQuery('');
    }
  };

  // Prioritize favorited shortcuts first on homepage dock, showing up to 11 + Add button
  const dockShortcuts = useMemo(() => {
    const sorted = [
      ...shortcuts.filter((s) => s.isFavorite),
      ...shortcuts.filter((s) => !s.isFavorite),
    ];
    return sorted.slice(0, 11);
  }, [shortcuts]);

  const featuredGames = games.filter((g) => g.featured).slice(0, 4);
  const popularGames = [...games].sort((a, b) => b.plays - a.plays).slice(0, 4);
  const recentGames = [...games]
    .sort((a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime())
    .slice(0, 4);
  const browseCategories = CATEGORIES.filter((c) => c.id !== 'all');

  return (
    <div className="w-full">
      {/* Band 1: Search Hub & Shortcuts First */}
      <section className="w-full bg-[#FBF7F0] border-b border-[#E6DDD0]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 sm:pt-14 sm:pb-16 space-y-8">
          <div className="text-center space-y-2.5 max-w-2xl mx-auto">
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#141210] tracking-tight leading-[1.1]">
              Search, launch, and play from one calm home base
            </h1>
            <p className="text-sm sm:text-base text-[#6B6258] leading-relaxed">
              Pick a search engine, open your favorite sites over standard HTTPS, or scroll below for {games.length} built-in browser games.
            </p>
          </div>

          {/* Universal Search Console */}
          <div className="max-w-3xl mx-auto space-y-3">
            {/* Search Engine Selector */}
            <div
              className="flex items-center justify-start sm:justify-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
              role="tablist"
              aria-label="Choose search engine"
            >
              {SEARCH_ENGINES.map((engine) => {
                const selected = engine.id === searchEngine;
                return (
                  <button
                    key={engine.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => {
                      sound.playClick();
                      onSelectSearchEngine(engine.id);
                    }}
                    className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#141210] text-[#FBF7F0] shadow-xs'
                        : 'bg-[#F3ECE1] text-[#2D2926] hover:bg-[#E6DDD0]'
                    }`}
                  >
                    {engine.name}
                  </button>
                );
              })}
            </div>

            {/* Search Input Form */}
            <div className="relative">
              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-2 bg-[#FFFDF9] border border-[#D4C7B4] focus-within:border-[#B84A27] rounded-2xl p-2 shadow-sm transition-colors"
              >
                <div className="pl-2.5 text-[#6B6258] shrink-0">
                  {directUrl && searchEngine !== 'kwasi-games' ? (
                    <Globe className="w-5 h-5 text-[#B84A27]" />
                  ) : (
                    <Search className="w-5 h-5" />
                  )}
                </div>

                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={activeEngine.placeholder}
                  aria-label="Universal search"
                  className="flex-1 min-w-0 py-2.5 bg-transparent text-sm sm:text-base text-[#141210] placeholder-[#8E8479] focus:outline-hidden"
                />

                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    className="p-2 rounded-xl text-[#8E8479] hover:text-[#141210] hover:bg-[#F3ECE1] transition-colors cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}

                <button
                  type="submit"
                  className="px-4 sm:px-5 py-2.5 rounded-xl bg-[#B84A27] hover:bg-[#9A3B1D] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer inline-flex items-center gap-1.5"
                >
                  <span>
                    {directUrl && searchEngine !== 'kwasi-games'
                      ? 'Go to site'
                      : 'Search'}
                  </span>
                  {directUrl && searchEngine !== 'kwasi-games' && (
                    <ExternalLink className="w-3.5 h-3.5" />
                  )}
                </button>
              </form>

              {/* Live inline results when Kwasi Games engine is selected */}
              {searchEngine === 'kwasi-games' && query.trim().length > 0 && (
                <div className="mt-2 bg-[#FFFDF9] border border-[#E6DDD0] rounded-2xl shadow-lg overflow-hidden">
                  {liveGameMatches.length > 0 ? (
                    <div className="divide-y divide-[#E6DDD0]">
                      {liveGameMatches.map((game) => (
                        <button
                          key={game.id}
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            onPlayGame(game);
                          }}
                          className="w-full p-3 flex items-center gap-3 hover:bg-[#F3ECE1]/60 text-left transition-colors cursor-pointer"
                        >
                          <div className="w-16 h-10 rounded-lg overflow-hidden shrink-0 bg-[#F3ECE1]">
                            <GameThumbnail
                              thumbnailUrl={game.thumbnailUrl}
                              iconType={game.iconType}
                              accentColor={game.accentColor}
                              title={game.title}
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-display text-sm font-bold text-[#141210] truncate">
                              {game.title}
                            </div>
                            <div className="text-xs text-[#6B6258] capitalize">
                              {game.category} · {game.rating.toFixed(1)} rating
                            </div>
                          </div>
                          <span className="text-xs font-semibold text-[#B84A27] shrink-0">
                            Play
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 text-center text-sm text-[#6B6258]">
                      No games matched &ldquo;{query.trim()}&rdquo;.
                    </div>
                  )}
                </div>
              )}
            </div>

            {directUrl && searchEngine !== 'kwasi-games' && (
              <p className="text-xs text-center text-[#6B6258]">
                Opens <span className="font-semibold text-[#2D2926]">{directUrl.domain}</span> directly in a new tab over HTTPS.
              </p>
            )}
          </div>

          {/* Customizable Website Shortcuts Dock */}
          <div className="pt-2 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-bold text-[#141210]">
                Shortcuts
              </h2>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onNavigate('apps');
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#B84A27] hover:text-[#9A3B1D] cursor-pointer"
              >
                <span>Manage all apps ({shortcuts.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {dockShortcuts.map((shortcut) => (
                <div
                  key={shortcut.id}
                  className="group relative kw-card rounded-2xl p-3 flex flex-col items-center text-center gap-2"
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      sound.playClick();
                      onOpenEditShortcut(shortcut);
                    }}
                    aria-label={`Edit ${shortcut.name}`}
                    className="absolute top-1.5 right-1.5 p-1 rounded-md text-[#8E8479] hover:text-[#141210] hover:bg-[#F3ECE1] opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onLaunchShortcut(shortcut)}
                    className="w-full flex flex-col items-center gap-2 cursor-pointer"
                  >
                    <ShortcutIcon
                      iconKey={shortcut.iconKey}
                      name={shortcut.name}
                      color={shortcut.color}
                      size="md"
                    />
                    <span className="text-xs font-semibold text-[#2D2926] group-hover:text-[#B84A27] transition-colors truncate w-full">
                      {shortcut.name}
                    </span>
                  </button>
                </div>
              ))}

              {/* Add Shortcut tile */}
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onOpenAddShortcut();
                }}
                className="rounded-2xl p-3 border border-dashed border-[#D4C7B4] hover:border-[#B84A27] bg-[#F3ECE1]/50 hover:bg-[#F7E8E1]/60 flex flex-col items-center justify-center gap-2 text-[#6B6258] hover:text-[#9A3B1D] transition-colors cursor-pointer min-h-[104px]"
              >
                <div className="w-11 h-11 rounded-xl bg-[#FFFDF9] border border-[#E6DDD0] flex items-center justify-center">
                  <Plus className="w-5 h-5" />
                </div>
                <span className="text-xs font-semibold">Add Shortcut</span>
              </button>
            </div>
          </div>

          {/* Recently Visited Strip (shown when user has visit history) */}
          {visitHistory.length > 0 && (
            <div className="pt-2 space-y-3 border-t border-[#E6DDD0]/80">
              <div className="flex items-center justify-between gap-4 pt-2">
                <h2 className="font-display text-base font-bold text-[#141210] flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#B84A27]" />
                  <span>Recently Visited</span>
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onNavigate('history');
                  }}
                  className="text-xs font-semibold text-[#B84A27] hover:text-[#9A3B1D] cursor-pointer"
                >
                  View history
                </button>
              </div>

              <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
                {visitHistory.slice(0, 6).map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => onOpenVisit(entry)}
                    className="shrink-0 bg-[#FFFDF9] hover:bg-[#F7E8E1]/50 border border-[#E6DDD0] rounded-xl px-3 py-2 flex items-center gap-2.5 transition-colors cursor-pointer max-w-[220px]"
                  >
                    <ShortcutIcon
                      iconKey={entry.iconKey}
                      name={entry.name}
                      color={entry.color}
                      size="sm"
                    />
                    <div className="min-w-0 text-left">
                      <div className="text-xs font-semibold text-[#141210] truncate">
                        {entry.name}
                      </div>
                      <div className="text-[11px] text-[#8E8479] truncate tabular-nums">
                        {formatRelativeTime(entry.lastVisited)}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Band 2: Featured Games */}
      <section className="w-full bg-[#F3ECE1] border-b border-[#E6DDD0] py-12 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#141210]">
                Featured Games
              </h2>
              <p className="text-sm text-[#6B6258] mt-1">
                Built-in HTML5 classics ready to play instantly right inside Kwasi.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onPlayRandom();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFFDF9] hover:bg-white border border-[#D4C7B4] text-xs font-semibold text-[#2D2926] cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Random</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onOpenGamesTab('all', 'all');
                }}
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#B84A27] hover:text-[#9A3B1D] whitespace-nowrap cursor-pointer"
              >
                <span>All {games.length} games</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredGames.map((game) => (
              <GameCard
                key={game.id}
                game={game}
                isFavorite={favorites.includes(game.id)}
                onToggleFavorite={onToggleFavoriteGame}
                onPlay={onPlayGame}
                priority
              />
            ))}
          </div>
        </div>
      </section>

      {/* Band 3: Browse Games by Category */}
      <section className="w-full bg-[#FBF7F0] border-b border-[#E6DDD0] py-12 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#141210]">
                Browse by Category
              </h2>
              <p className="text-sm text-[#6B6258] mt-1">
                Jump into your favorite genre.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onOpenGamesTab('categories', 'all');
              }}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#B84A27] hover:text-[#9A3B1D] whitespace-nowrap cursor-pointer"
            >
              <span>All categories</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {browseCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  sound.playClick();
                  onOpenGamesTab('all', cat.id);
                }}
                className="kw-card rounded-2xl p-4 text-left flex flex-col gap-3 cursor-pointer"
              >
                <div className="flex items-center justify-between w-full">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${cat.accentBg} ${cat.accentText}`}
                  >
                    {getCategoryIcon(cat.iconName, 'w-5 h-5')}
                  </div>
                  <span className="text-xs font-semibold text-[#6B6258] tabular-nums">
                    {gameCounts[cat.id] ?? 0} {(gameCounts[cat.id] ?? 0) === 1 ? 'game' : 'games'}
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-[#141210]">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-[#6B6258] mt-0.5 line-clamp-2 leading-relaxed">
                    {cat.description}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Band 4: Popular Games */}
      <section className="w-full bg-[#F3ECE1] border-b border-[#E6DDD0] py-12 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#141210]">
                Popular Games
              </h2>
              <p className="text-sm text-[#6B6258] mt-1">
                Most-played titles across Kwasi.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onOpenGamesTab('popular', 'all');
              }}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#B84A27] hover:text-[#9A3B1D] whitespace-nowrap cursor-pointer"
            >
              <span>See popular</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {popularGames.map((game) => (
              <GameCard
                key={game.id}
                game={game}
                isFavorite={favorites.includes(game.id)}
                onToggleFavorite={onToggleFavoriteGame}
                onPlay={onPlayGame}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Band 5: Recently Added Games */}
      <section className="w-full bg-[#FBF7F0] py-12 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#141210]">
                Recently Added
              </h2>
              <p className="text-sm text-[#6B6258] mt-1">
                Fresh additions to the built-in arcade.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onOpenGamesTab('recent', 'all');
              }}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#B84A27] hover:text-[#9A3B1D] whitespace-nowrap cursor-pointer"
            >
              <span>See latest</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {recentGames.map((game) => (
              <GameCard
                key={game.id}
                game={game}
                isFavorite={favorites.includes(game.id)}
                onToggleFavorite={onToggleFavoriteGame}
                onPlay={onPlayGame}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
