import React, { useEffect, useMemo, useState } from 'react';
import { Game, GameCategory, GamesSubTab } from '../types';
import { CATEGORIES } from '../data/games';
import { GameCard } from './GameCard';
import { CategoryBar, getCategoryIcon } from './CategoryBar';
import { SearchBar } from './SearchBar';
import { Heart, SearchX, RotateCcw, Clock } from 'lucide-react';
import { sound } from '../utils/audio';

export type SortOption = 'featured' | 'popular' | 'rating' | 'newest' | 'title';

interface LibraryViewProps {
  subTab: GamesSubTab;
  onChangeSubTab: (tab: GamesSubTab) => void;
  games: Game[];
  favorites: string[];
  recentlyPlayedIds: string[];
  selectedCategory: GameCategory;
  onSelectCategory: (category: GameCategory) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onToggleFavorite: (gameId: string) => void;
  onPlayGame: (game: Game) => void;
  gameCounts: Record<GameCategory, number>;
}

const SUB_TABS: { id: GamesSubTab; label: string }[] = [
  { id: 'all', label: 'All Games' },
  { id: 'categories', label: 'Categories' },
  { id: 'popular', label: 'Popular' },
  { id: 'recent', label: 'Recently Added' },
  { id: 'favorites', label: 'Favorites' },
];

export const LibraryView: React.FC<LibraryViewProps> = ({
  subTab,
  onChangeSubTab,
  games,
  favorites,
  recentlyPlayedIds,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  onToggleFavorite,
  onPlayGame,
  gameCounts,
}) => {
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [recentMode, setRecentMode] = useState<'added' | 'played'>('added');

  useEffect(() => {
    if (subTab === 'popular') setSortBy('popular');
    else if (subTab === 'recent') setSortBy('newest');
    else setSortBy('featured');
  }, [subTab]);

  const filteredGames = useMemo(() => {
    let list = [...games];

    if (subTab === 'favorites') {
      list = list.filter((g) => favorites.includes(g.id));
    }

    if (subTab === 'recent' && recentMode === 'played') {
      const orderMap = new Map(recentlyPlayedIds.map((id, idx) => [id, idx]));
      list = list
        .filter((g) => orderMap.has(g.id))
        .sort((a, b) => (orderMap.get(a.id) ?? 0) - (orderMap.get(b.id) ?? 0));
    }

    if (selectedCategory !== 'all') {
      list = list.filter((g) => g.category === selectedCategory);
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (g) =>
          g.title.toLowerCase().includes(q) ||
          g.category.toLowerCase().includes(q) ||
          g.shortDesc.toLowerCase().includes(q) ||
          g.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    if (!(subTab === 'recent' && recentMode === 'played')) {
      switch (sortBy) {
        case 'popular':
          list.sort((a, b) => b.plays - a.plays);
          break;
        case 'rating':
          list.sort((a, b) => b.rating - a.rating || b.plays - a.plays);
          break;
        case 'newest':
          list.sort(
            (a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()
          );
          break;
        case 'title':
          list.sort((a, b) => a.title.localeCompare(b.title));
          break;
        case 'featured':
        default:
          list.sort((a, b) => {
            const scoreA = (a.featured ? 2 : 0) + (a.trending ? 1 : 0);
            const scoreB = (b.featured ? 2 : 0) + (b.trending ? 1 : 0);
            return scoreB - scoreA || b.plays - a.plays;
          });
          break;
      }
    }

    return list;
  }, [games, subTab, recentMode, recentlyPlayedIds, favorites, selectedCategory, searchQuery, sortBy]);

  const browseCategories = CATEGORIES.filter((c) => c.id !== 'all');
  const hasFilters = selectedCategory !== 'all' || searchQuery.trim().length > 0;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#141210]">
            Kwasi Games
          </h1>
          <p className="text-sm sm:text-base text-[#6B6258] mt-1.5">
            Play all {games.length} built-in HTML5 games instantly—no downloads, no external blockers.
          </p>
        </div>

        {/* Sub-view segmented tabs */}
        <div
          className="inline-flex items-center gap-1 p-1 bg-[#F3ECE1] border border-[#E6DDD0] rounded-xl overflow-x-auto no-scrollbar max-w-full"
          role="tablist"
          aria-label="Game library sections"
        >
          {SUB_TABS.map((tab) => {
            const isSelected = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  sound.playClick();
                  onChangeSubTab(tab.id);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#FFFDF9] text-[#141210] shadow-2xs'
                    : 'text-[#6B6258] hover:text-[#141210]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Optional toggle inside Recently Added */}
      {subTab === 'recent' && (
        <div className="inline-flex items-center p-1 bg-[#F3ECE1] border border-[#E6DDD0] rounded-xl">
          <button
            type="button"
            onClick={() => setRecentMode('added')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              recentMode === 'added'
                ? 'bg-[#FFFDF9] text-[#141210] shadow-2xs'
                : 'text-[#6B6258] hover:text-[#141210]'
            }`}
          >
            Newly Added
          </button>
          <button
            type="button"
            onClick={() => setRecentMode('played')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 ${
              recentMode === 'played'
                ? 'bg-[#FFFDF9] text-[#141210] shadow-2xs'
                : 'text-[#6B6258] hover:text-[#141210]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Recently Played ({recentlyPlayedIds.length})</span>
          </button>
        </div>
      )}

      {/* Category cards showcase on Categories tab */}
      {subTab === 'categories' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {browseCategories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  sound.playClick();
                  onSelectCategory(isSelected ? 'all' : cat.id);
                }}
                className={`rounded-2xl p-4 text-left transition-colors cursor-pointer border ${
                  isSelected
                    ? 'bg-[#F7E8E1] border-[#B84A27] shadow-xs'
                    : 'kw-card'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${cat.accentBg} ${cat.accentText}`}
                  >
                    {getCategoryIcon(cat.iconName, 'w-5 h-5')}
                  </div>
                  <span className="text-xs font-semibold text-[#6B6258] tabular-nums">
                    {gameCounts[cat.id] ?? 0} {(gameCounts[cat.id] ?? 0) === 1 ? 'game' : 'games'}
                  </span>
                </div>
                <h2 className="font-display text-base font-bold text-[#141210]">
                  {cat.name}
                </h2>
                <p className="text-xs text-[#6B6258] mt-0.5 line-clamp-2 leading-relaxed">
                  {cat.description}
                </p>
              </button>
            );
          })}
        </div>
      )}

      {/* Search + Sort Toolbar */}
      <div className="bg-[#F3ECE1]/80 border border-[#E6DDD0] rounded-2xl p-4 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center gap-3">
          <div className="flex-1">
            <SearchBar
              value={searchQuery}
              onChange={onSearchChange}
              resultCount={filteredGames.length}
            />
          </div>

          {!(subTab === 'recent' && recentMode === 'played') && (
            <div className="flex items-center gap-2 shrink-0">
              <label htmlFor="library-sort" className="text-xs font-semibold text-[#6B6258] whitespace-nowrap">
                Sort by
              </label>
              <select
                id="library-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="px-3 py-2.5 bg-[#FFFDF9] border border-[#D4C7B4] rounded-xl text-sm font-medium text-[#141210] focus:border-[#B84A27] focus:outline-hidden cursor-pointer"
              >
                <option value="featured">Featured</option>
                <option value="popular">Most Popular</option>
                <option value="rating">Top Rated</option>
                <option value="newest">Recently Added</option>
                <option value="title">Title A–Z</option>
              </select>
            </div>
          )}
        </div>

        <CategoryBar
          selectedCategory={selectedCategory}
          onSelectCategory={onSelectCategory}
          gameCounts={gameCounts}
        />
      </div>

      {/* Results Grid or Empty State */}
      {filteredGames.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredGames.map((game) => (
            <GameCard
              key={game.id}
              game={game}
              isFavorite={favorites.includes(game.id)}
              onToggleFavorite={onToggleFavorite}
              onPlay={onPlayGame}
            />
          ))}
        </div>
      ) : subTab === 'favorites' && favorites.length === 0 ? (
        <div className="bg-[#F3ECE1]/60 border border-[#E6DDD0] rounded-2xl p-12 text-center max-w-lg mx-auto">
          <div className="w-12 h-12 rounded-2xl bg-[#F7E8E1] text-[#B84A27] flex items-center justify-center mx-auto mb-4">
            <Heart className="w-6 h-6" />
          </div>
          <h3 className="font-display text-xl font-bold text-[#141210]">
            No favorite games yet
          </h3>
          <p className="text-sm text-[#6B6258] mt-1.5 mb-5">
            Tap the heart icon on any game card to save it here for quick access.
          </p>
          <button
            type="button"
            onClick={() => onChangeSubTab('all')}
            className="px-5 py-2.5 rounded-xl bg-[#B84A27] hover:bg-[#9A3B1D] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Browse All Games
          </button>
        </div>
      ) : subTab === 'recent' && recentMode === 'played' && recentlyPlayedIds.length === 0 ? (
        <div className="bg-[#F3ECE1]/60 border border-[#E6DDD0] rounded-2xl p-12 text-center max-w-lg mx-auto">
          <div className="w-12 h-12 rounded-2xl bg-[#FFFDF9] border border-[#E6DDD0] text-[#6B6258] flex items-center justify-center mx-auto mb-4">
            <Clock className="w-6 h-6" />
          </div>
          <h3 className="font-display text-xl font-bold text-[#141210]">
            Your play history is empty
          </h3>
          <p className="text-sm text-[#6B6258] mt-1.5 mb-5">
            Games you launch will appear here automatically.
          </p>
          <button
            type="button"
            onClick={() => onChangeSubTab('all')}
            className="px-5 py-2.5 rounded-xl bg-[#B84A27] hover:bg-[#9A3B1D] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Start Playing
          </button>
        </div>
      ) : (
        <div className="bg-[#F3ECE1]/60 border border-[#E6DDD0] rounded-2xl p-12 text-center max-w-lg mx-auto">
          <div className="w-12 h-12 rounded-2xl bg-[#FFFDF9] border border-[#E6DDD0] text-[#6B6258] flex items-center justify-center mx-auto mb-4">
            <SearchX className="w-6 h-6" />
          </div>
          <h3 className="font-display text-xl font-bold text-[#141210]">
            No matching games found
          </h3>
          <p className="text-sm text-[#6B6258] mt-1.5 mb-5">
            Try clearing your search or choosing a different category.
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onSelectCategory('all');
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#B84A27] hover:bg-[#9A3B1D] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
