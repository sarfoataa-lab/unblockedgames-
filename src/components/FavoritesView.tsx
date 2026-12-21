import React from 'react';
import { Game, Shortcut, NavView } from '../types';
import { ShortcutIcon } from './ShortcutIcon';
import { GameCard } from './GameCard';
import { ExternalLink, Heart, Pencil, Plus } from 'lucide-react';
import { sound } from '../utils/audio';

interface FavoritesViewProps {
  favoriteShortcuts: Shortcut[];
  favoriteGames: Game[];
  onLaunchShortcut: (shortcut: Shortcut) => void;
  onToggleFavoriteShortcut: (id: string) => void;
  onEditShortcut: (shortcut: Shortcut) => void;
  onToggleFavoriteGame: (id: string) => void;
  onPlayGame: (game: Game) => void;
  onOpenAddShortcut: () => void;
  onNavigate: (view: NavView) => void;
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({
  favoriteShortcuts,
  favoriteGames,
  onLaunchShortcut,
  onToggleFavoriteShortcut,
  onEditShortcut,
  onToggleFavoriteGame,
  onPlayGame,
  onOpenAddShortcut,
  onNavigate,
}) => {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-12">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#141210]">
          Favorites
        </h1>
        <p className="text-sm sm:text-base text-[#6B6258] mt-1.5">
          Your pinned websites and saved browser games, stored locally in this browser.
        </p>
      </div>

      {/* Pinned Websites */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl font-bold text-[#141210]">
            Pinned Websites{' '}
            <span className="text-base font-normal text-[#8E8479] tabular-nums">
              ({favoriteShortcuts.length})
            </span>
          </h2>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onOpenAddShortcut();
            }}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B84A27] hover:text-[#9A3B1D] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Shortcut</span>
          </button>
        </div>

        {favoriteShortcuts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {favoriteShortcuts.map((sc) => (
              <article
                key={sc.id}
                className="group kw-card rounded-2xl p-4 flex items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => onLaunchShortcut(sc)}
                  className="flex items-center gap-3 min-w-0 text-left flex-1 cursor-pointer"
                >
                  <ShortcutIcon
                    iconKey={sc.iconKey}
                    name={sc.name}
                    color={sc.color}
                    size="md"
                  />
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-bold text-[#141210] group-hover:text-[#B84A27] transition-colors truncate">
                      {sc.name}
                    </h3>
                    <p className="text-xs text-[#6B6258] truncate">{sc.domain}</p>
                  </div>
                </button>

                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onEditShortcut(sc)}
                    aria-label={`Edit ${sc.name}`}
                    className="p-1.5 rounded-lg text-[#8E8479] hover:text-[#141210] hover:bg-[#F3ECE1] cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleFavoriteShortcut(sc.id)}
                    aria-label={`Unpin ${sc.name}`}
                    className="p-1.5 rounded-lg text-[#B84A27] bg-[#F7E8E1] hover:bg-[#efdacd] cursor-pointer"
                  >
                    <Heart className="w-4 h-4 fill-current" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onLaunchShortcut(sc)}
                    aria-label={`Open ${sc.name}`}
                    className="p-1.5 rounded-lg text-[#6B6258] hover:text-[#B84A27] hover:bg-[#F3ECE1] cursor-pointer"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="bg-[#F3ECE1]/60 border border-[#E6DDD0] rounded-2xl p-8 text-center">
            <p className="text-sm text-[#6B6258] mb-3">
              You haven&apos;t pinned any websites yet.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('apps')}
              className="px-4 py-2 rounded-xl bg-[#141210] text-[#FBF7F0] text-sm font-semibold cursor-pointer"
            >
              Browse Apps
            </button>
          </div>
        )}
      </section>

      {/* Saved Games */}
      <section className="space-y-4 pt-6 border-t border-[#E6DDD0]">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl font-bold text-[#141210]">
            Saved Games{' '}
            <span className="text-base font-normal text-[#8E8479] tabular-nums">
              ({favoriteGames.length})
            </span>
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('games')}
            className="text-sm font-semibold text-[#B84A27] hover:text-[#9A3B1D] cursor-pointer"
          >
            Browse Games
          </button>
        </div>

        {favoriteGames.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {favoriteGames.map((game) => (
              <GameCard
                key={game.id}
                game={game}
                isFavorite
                onToggleFavorite={onToggleFavoriteGame}
                onPlay={onPlayGame}
              />
            ))}
          </div>
        ) : (
          <div className="bg-[#F3ECE1]/60 border border-[#E6DDD0] rounded-2xl p-8 text-center">
            <p className="text-sm text-[#6B6258] mb-3">
              Tap the heart icon on any game to save it here for later.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('games')}
              className="px-4 py-2 rounded-xl bg-[#B84A27] hover:bg-[#9A3B1D] text-white text-sm font-semibold cursor-pointer"
            >
              Explore Kwasi Games
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
