import React, { useState } from 'react';
import { Game, Shortcut, VisitEntry } from '../types';
import { formatRelativeTime } from '../data/kwasiData';
import { ShortcutIcon } from './ShortcutIcon';
import { GameCard } from './GameCard';
import {
  Clock,
  ExternalLink,
  Trash2,
  Bookmark,
  Globe,
} from 'lucide-react';
import { sound } from '../utils/audio';

interface HistoryViewProps {
  visitHistory: VisitEntry[];
  shortcuts: Shortcut[];
  recentlyPlayedGames: Game[];
  favoriteGameIds: string[];
  onOpenVisit: (entry: VisitEntry) => void;
  onRemoveVisit: (id: string) => void;
  onClearHistory: () => void;
  onSaveAsShortcut: (entry: VisitEntry) => void;
  onToggleFavoriteGame: (id: string) => void;
  onPlayGame: (game: Game) => void;
  onGoHome: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  visitHistory,
  shortcuts,
  recentlyPlayedGames,
  favoriteGameIds,
  onOpenVisit,
  onRemoveVisit,
  onClearHistory,
  onSaveAsShortcut,
  onToggleFavoriteGame,
  onPlayGame,
  onGoHome,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);

  const shortcutUrls = new Set(shortcuts.map((s) => s.url.replace(/\/$/, '').toLowerCase()));

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-12">
      {/* Website History */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#141210]">
              Recently Visited Websites
            </h1>
            <p className="text-sm sm:text-base text-[#6B6258] mt-1.5">
              Track sites opened from Kwasi search or shortcuts. Stored privately in this browser.
            </p>
          </div>

          {visitHistory.length > 0 && (
            <div className="shrink-0">
              {confirmClear ? (
                <div className="inline-flex items-center gap-2 bg-[#F7E8E1] border border-[#B84A27]/30 px-3 py-2 rounded-xl">
                  <span className="text-xs font-semibold text-[#9A3B1D]">
                    Clear all history?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onClearHistory();
                      setConfirmClear(false);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#B84A27] text-white text-xs font-semibold cursor-pointer"
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="px-2.5 py-1 rounded-lg bg-[#FFFDF9] text-[#2D2926] text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setConfirmClear(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F3ECE1] hover:bg-[#E6DDD0] text-[#2D2926] text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Clear History</span>
                </button>
              )}
            </div>
          )}
        </div>

        {visitHistory.length > 0 ? (
          <div className="bg-[#FFFDF9] border border-[#E6DDD0] rounded-2xl divide-y divide-[#E6DDD0]">
            {visitHistory.map((entry) => {
              const alreadySaved = shortcutUrls.has(
                entry.url.replace(/\/$/, '').toLowerCase()
              );
              return (
                <div
                  key={entry.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FBF7F0]/70 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onOpenVisit(entry)}
                    className="flex items-center gap-3.5 min-w-0 text-left flex-1 cursor-pointer group"
                  >
                    <ShortcutIcon
                      iconKey={entry.iconKey}
                      name={entry.name}
                      color={entry.color}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="font-display text-base font-bold text-[#141210] group-hover:text-[#B84A27] transition-colors truncate">
                        {entry.name}
                      </div>
                      <div className="text-xs text-[#6B6258] flex flex-wrap items-center gap-1.5 tabular-nums">
                        <span className="truncate max-w-[240px]">{entry.domain}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatRelativeTime(entry.lastVisited)}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {entry.visitCount} {entry.visitCount === 1 ? 'visit' : 'visits'}
                        </span>
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0 pl-12 sm:pl-0">
                    {!alreadySaved && (
                      <button
                        type="button"
                        onClick={() => {
                          sound.playPoint();
                          onSaveAsShortcut(entry);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F3ECE1] hover:bg-[#F7E8E1] text-[#2D2926] hover:text-[#9A3B1D] text-xs font-semibold transition-colors cursor-pointer"
                        title="Save to Shortcuts"
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                        <span>Save</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onOpenVisit(entry)}
                      aria-label={`Open ${entry.name}`}
                      className="p-2 rounded-lg text-[#6B6258] hover:text-[#B84A27] hover:bg-[#F3ECE1] transition-colors cursor-pointer"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        onRemoveVisit(entry.id);
                      }}
                      aria-label={`Remove ${entry.name} from history`}
                      className="p-2 rounded-lg text-[#8E8479] hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-[#F3ECE1]/60 border border-[#E6DDD0] rounded-2xl p-12 text-center max-w-lg mx-auto space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#FFFDF9] border border-[#E6DDD0] text-[#6B6258] flex items-center justify-center mx-auto">
              <Globe className="w-6 h-6" />
            </div>
            <h2 className="font-display text-xl font-bold text-[#141210]">
              No websites visited yet
            </h2>
            <p className="text-sm text-[#6B6258]">
              Search the web or open any shortcut from the Kwasi homepage and it will appear here automatically.
            </p>
            <button
              type="button"
              onClick={onGoHome}
              className="px-5 py-2.5 rounded-xl bg-[#B84A27] hover:bg-[#9A3B1D] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Go to Search Hub
            </button>
          </div>
        )}
      </section>

      {/* Recently Played Games */}
      {recentlyPlayedGames.length > 0 && (
        <section className="space-y-5 pt-6 border-t border-[#E6DDD0]">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#B84A27]" />
            <h2 className="font-display text-2xl font-bold text-[#141210]">
              Recently Played Games
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {recentlyPlayedGames.slice(0, 4).map((game) => (
              <GameCard
                key={game.id}
                game={game}
                isFavorite={favoriteGameIds.includes(game.id)}
                onToggleFavorite={onToggleFavoriteGame}
                onPlay={onPlayGame}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
