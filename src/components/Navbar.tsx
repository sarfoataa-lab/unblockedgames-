import React, { useEffect, useRef, useState } from 'react';
import { NavView, Shortcut } from '../types';
import { KwasiLogo } from './KwasiLogo';
import { ShortcutIcon } from './ShortcutIcon';
import {
  LayoutGrid,
  Plus,
  Menu,
  X,
  ArrowRight,
  Gamepad2,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useNetwork } from '../context/NetworkContext';
import { sound } from '../utils/audio';

interface NavbarProps {
  activeView: NavView;
  onNavigate: (view: NavView) => void;
  onOpenAddShortcut: () => void;
  shortcuts: Shortcut[];
  onLaunchShortcut: (shortcut: Shortcut) => void;
  favoritesCount: number;
}

const NAV_ITEMS: { id: Exclude<NavView, 'player'>; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'apps', label: 'Apps' },
  { id: 'games', label: 'Games' },
  { id: 'history', label: 'History' },
  { id: 'favorites', label: 'Favorites' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  onNavigate,
  onOpenAddShortcut,
  shortcuts,
  onLaunchShortcut,
  favoritesCount,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [launcherOpen, setLauncherOpen] = useState(false);
  const launcherRef = useRef<HTMLDivElement | null>(null);
  const { online, quality, openDashboard } = useNetwork();

  const statusDotClass =
    quality === 'excellent'
      ? 'bg-emerald-600'
      : quality === 'good'
      ? 'bg-[#B84A27]'
      : quality === 'weak'
      ? 'bg-amber-600'
      : 'bg-rose-600';

  const statusLabel =
    quality === 'excellent'
      ? 'Excellent'
      : quality === 'good'
      ? 'Good'
      : quality === 'weak'
      ? 'Weak'
      : 'Offline';

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (launcherRef.current && !launcherRef.current.contains(e.target as Node)) {
        setLauncherOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLauncherOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, []);

  const launcherItems = [
    ...shortcuts.filter((s) => s.isFavorite),
    ...shortcuts.filter((s) => !s.isFavorite),
  ].slice(0, 9);

  const handleNav = (view: Exclude<NavView, 'player'>) => {
    sound.playClick();
    setMobileOpen(false);
    setLauncherOpen(false);
    onNavigate(view);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FBF7F0]/92 backdrop-blur-md border-b border-[#E6DDD0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between gap-6">
        {/* Zone 1: Custom brush-lettered Kwasi wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          aria-label="Kwasi home"
          className="flex items-center shrink-0 cursor-pointer transition-transform duration-150 hover:scale-[1.02] active:scale-[0.99]"
        >
          <KwasiLogo size="md" className="hidden sm:inline-flex" />
          <KwasiLogo size="sm" className="inline-flex sm:hidden" />
        </button>

        {/* Zone 2: Clean single-line text links */}
        <nav
          className="hidden md:flex items-center gap-6 lg:gap-8"
          aria-label="Primary navigation"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              activeView === item.id ||
              (item.id === 'games' && activeView === 'player');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#141210]'
                    : 'text-[#6B6258] hover:text-[#141210]'
                }`}
              >
                <span>{item.label}</span>
                {item.id === 'favorites' && favoritesCount > 0 && (
                  <span className="ml-1 text-xs font-medium text-[#8E8479] tabular-nums">
                    {favoritesCount}
                  </span>
                )}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-[1px] h-[2px] rounded-full bg-[#B84A27] transition-opacity duration-150 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Network status + Quick App Launcher + Primary Action */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              openDashboard();
            }}
            aria-label={`Network status: ${statusLabel}. Open network dashboard`}
            title={`Network: ${statusLabel}`}
            className="h-10 px-2.5 rounded-xl bg-[#F3ECE1] hover:bg-[#E6DDD0] border border-[#E6DDD0] text-[#141210] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            {online ? (
              <Wifi className="w-3.5 h-3.5 text-[#2D2926]" />
            ) : (
              <WifiOff className="w-3.5 h-3.5 text-rose-700" />
            )}
            <span className={`w-2 h-2 rounded-full shrink-0 ${statusDotClass}`} />
            <span className="hidden lg:inline">{statusLabel}</span>
          </button>

          <div ref={launcherRef} className="relative">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setLauncherOpen((v) => !v);
              }}
              aria-label="Open app launcher"
              aria-expanded={launcherOpen}
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                launcherOpen
                  ? 'bg-[#F3ECE1] text-[#141210]'
                  : 'text-[#2D2926] hover:bg-[#F3ECE1]'
              }`}
              title="App Launcher"
            >
              <LayoutGrid className="w-5 h-5" />
            </button>

            {launcherOpen && (
              <div className="absolute right-0 mt-2.5 w-80 bg-[#FFFDF9] border border-[#E6DDD0] rounded-2xl shadow-xl overflow-hidden z-50">
                <div className="px-4 py-3 border-b border-[#E6DDD0] flex items-center justify-between">
                  <span className="font-display text-sm font-bold text-[#141210]">
                    App Launcher
                  </span>
                  <button
                    type="button"
                    onClick={() => handleNav('apps')}
                    className="text-xs font-semibold text-[#B84A27] hover:text-[#9A3B1D] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>All apps</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

                <div className="p-3 grid grid-cols-3 gap-1.5">
                  {launcherItems.map((shortcut) => (
                    <button
                      key={shortcut.id}
                      type="button"
                      onClick={() => {
                        setLauncherOpen(false);
                        onLaunchShortcut(shortcut);
                      }}
                      className="p-2.5 rounded-xl hover:bg-[#F3ECE1] transition-colors flex flex-col items-center gap-1.5 text-center cursor-pointer"
                    >
                      <ShortcutIcon
                        iconKey={shortcut.iconKey}
                        name={shortcut.name}
                        color={shortcut.color}
                        size="sm"
                      />
                      <span className="text-xs font-medium text-[#2D2926] truncate w-full">
                        {shortcut.name}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="px-3 py-2.5 bg-[#F3ECE1]/70 border-t border-[#E6DDD0] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleNav('games')}
                    className="flex-1 py-2 px-3 rounded-lg bg-[#FFFDF9] hover:bg-white border border-[#E6DDD0] text-xs font-semibold text-[#141210] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Gamepad2 className="w-3.5 h-3.5 text-[#B84A27]" />
                    <span>Kwasi Games</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setLauncherOpen(false);
                      onOpenAddShortcut();
                    }}
                    className="py-2 px-3 rounded-lg bg-[#B84A27] hover:bg-[#9A3B1D] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onOpenAddShortcut();
            }}
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#B84A27] hover:bg-[#9A3B1D] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Shortcut</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="md:hidden w-10 h-10 rounded-xl flex items-center justify-center text-[#141210] hover:bg-[#F3ECE1] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E6DDD0] bg-[#FFFDF9] shadow-lg">
          <div className="px-4 py-4 space-y-3">
            <nav className="grid grid-cols-2 gap-2" aria-label="Mobile navigation">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  activeView === item.id ||
                  (item.id === 'games' && activeView === 'player');
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-semibold text-left transition-colors flex items-center justify-between cursor-pointer ${
                      isActive
                        ? 'bg-[#B84A27] text-white'
                        : 'bg-[#F3ECE1] text-[#2D2926] hover:bg-[#E6DDD0]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.id === 'favorites' && favoritesCount > 0 && (
                      <span
                        className={`text-xs font-bold tabular-nums ${
                          isActive ? 'text-[#F7E8E1]' : 'text-[#6B6258]'
                        }`}
                      >
                        {favoritesCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setMobileOpen(false);
                onOpenAddShortcut();
              }}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#141210] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Custom Shortcut</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
