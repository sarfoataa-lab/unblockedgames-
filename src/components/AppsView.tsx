import React, { useMemo, useState } from 'react';
import { Shortcut, ShortcutCategory } from '../types';
import { SHORTCUT_CATEGORIES } from '../data/kwasiData';
import { ShortcutIcon } from './ShortcutIcon';
import {
  Plus,
  Search,
  X,
  Heart,
  Pencil,
  ExternalLink,
  RotateCcw,
} from 'lucide-react';
import { sound } from '../utils/audio';

interface AppsViewProps {
  shortcuts: Shortcut[];
  hasRemovedPresets: boolean;
  onLaunchShortcut: (shortcut: Shortcut) => void;
  onToggleFavoriteShortcut: (id: string) => void;
  onOpenAdd: () => void;
  onOpenEdit: (shortcut: Shortcut) => void;
  onRestoreDefaults: () => void;
}

export const AppsView: React.FC<AppsViewProps> = ({
  shortcuts,
  hasRemovedPresets,
  onLaunchShortcut,
  onToggleFavoriteShortcut,
  onOpenAdd,
  onOpenEdit,
  onRestoreDefaults,
}) => {
  const [activeCategory, setActiveCategory] = useState<'all' | ShortcutCategory>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return shortcuts.filter((sc) => {
      if (activeCategory !== 'all' && sc.category !== activeCategory) return false;
      if (!q) return true;
      return (
        sc.name.toLowerCase().includes(q) ||
        sc.domain.toLowerCase().includes(q) ||
        (sc.description?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [shortcuts, activeCategory, query]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: shortcuts.length };
    shortcuts.forEach((sc) => {
      map[sc.category] = (map[sc.category] || 0) + 1;
    });
    return map;
  }, [shortcuts]);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#141210]">
            App Launcher &amp; Shortcuts
          </h1>
          <p className="text-sm sm:text-base text-[#6B6258] mt-1.5 max-w-2xl">
            Organize your favorite web apps, streaming hubs, and custom shortcuts. All links open cleanly in a new tab over standard HTTPS.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {hasRemovedPresets && (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onRestoreDefaults();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#F3ECE1] hover:bg-[#E6DDD0] text-[#2D2926] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Restore Defaults</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onOpenAdd();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#B84A27] hover:bg-[#9A3B1D] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add Shortcut</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-[#F3ECE1]/80 border border-[#E6DDD0] rounded-2xl p-4 space-y-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[#8E8479] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter apps and shortcuts..."
            className="w-full pl-10 pr-9 py-2.5 bg-[#FFFDF9] border border-[#D4C7B4] focus:border-[#B84A27] rounded-xl text-sm text-[#141210] placeholder-[#8E8479] focus:outline-hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear filter"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#6B6258] hover:text-[#141210] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5" role="tablist">
          {SHORTCUT_CATEGORIES.map((cat) => {
            const isSelected = activeCategory === cat.id;
            const count = counts[cat.id] || 0;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  sound.playClick();
                  setActiveCategory(cat.id);
                }}
                className={`px-3.5 py-2 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-[#141210] text-[#FBF7F0]'
                    : 'bg-[#FFFDF9] text-[#2D2926] border border-[#E6DDD0] hover:bg-[#F7E8E1]/60'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`text-xs tabular-nums ${
                    isSelected ? 'text-[#D4C7B4]' : 'text-[#8E8479]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Shortcuts Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((sc) => (
            <article
              key={sc.id}
              className="group kw-card rounded-2xl p-4 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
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
                  <div className="min-w-0 flex-1">
                    <h2 className="font-display text-base font-bold text-[#141210] group-hover:text-[#B84A27] transition-colors truncate">
                      {sc.name}
                    </h2>
                    <p className="text-xs text-[#6B6258] truncate">
                      {sc.domain}
                    </p>
                  </div>
                </button>

                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onToggleFavoriteShortcut(sc.id);
                    }}
                    aria-label={sc.isFavorite ? `Unpin ${sc.name}` : `Pin ${sc.name} to favorites`}
                    className={`p-2 rounded-lg transition-colors cursor-pointer ${
                      sc.isFavorite
                        ? 'text-[#B84A27] bg-[#F7E8E1]'
                        : 'text-[#8E8479] hover:text-[#141210] hover:bg-[#F3ECE1]'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${sc.isFavorite ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onOpenEdit(sc);
                    }}
                    aria-label={`Edit ${sc.name}`}
                    className="p-2 rounded-lg text-[#8E8479] hover:text-[#141210] hover:bg-[#F3ECE1] transition-colors cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {sc.description && (
                <p className="text-xs text-[#6B6258] leading-relaxed line-clamp-2">
                  {sc.description}
                </p>
              )}

              <div className="pt-3 border-t border-[#E6DDD0]/80 flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#8E8479] capitalize">
                  {sc.isPreset ? sc.category : 'Custom'}
                </span>
                <button
                  type="button"
                  onClick={() => onLaunchShortcut(sc)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#B84A27] hover:text-[#9A3B1D] cursor-pointer"
                >
                  <span>Open</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="bg-[#F3ECE1]/60 border border-[#E6DDD0] rounded-2xl p-12 text-center max-w-lg mx-auto space-y-3">
          <h2 className="font-display text-xl font-bold text-[#141210]">
            No apps matched your filter
          </h2>
          <p className="text-sm text-[#6B6258]">
            Try clearing the filter or add your own custom website shortcut.
          </p>
          <div className="flex items-center justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveCategory('all');
              }}
              className="px-4 py-2 rounded-xl bg-[#FFFDF9] border border-[#D4C7B4] text-sm font-semibold text-[#2D2926] cursor-pointer"
            >
              Reset Filter
            </button>
            <button
              type="button"
              onClick={onOpenAdd}
              className="px-4 py-2 rounded-xl bg-[#B84A27] text-white text-sm font-semibold cursor-pointer"
            >
              Add Shortcut
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
