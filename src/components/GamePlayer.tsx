import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Game } from '../types';
import { GAMES_LIST } from '../data/games';
import { GameCard } from './GameCard';
import {
  ArrowLeft,
  Heart,
  Maximize2,
  Minimize2,
  Share2,
  Check,
  Star,
  Volume2,
  VolumeX,
  Keyboard,
  Info,
  ExternalLink,
  AlertCircle,
  Loader2,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { sound } from '../utils/audio';

// Lazy-load every game engine on demand so the main Kwasi bundle stays fast on slower networks
const GalaxyDefender = React.lazy(() =>
  import('../games/GalaxyDefender').then((m) => ({ default: m.GalaxyDefender }))
);
const RetroSnake = React.lazy(() =>
  import('../games/RetroSnake').then((m) => ({ default: m.RetroSnake }))
);
const CyberFlappy = React.lazy(() =>
  import('../games/CyberFlappy').then((m) => ({ default: m.CyberFlappy }))
);
const BrickBreaker = React.lazy(() =>
  import('../games/BrickBreaker').then((m) => ({ default: m.BrickBreaker }))
);
const Game2048 = React.lazy(() =>
  import('../games/Game2048').then((m) => ({ default: m.Game2048 }))
);
const HighwayRacer = React.lazy(() =>
  import('../games/HighwayRacer').then((m) => ({ default: m.HighwayRacer }))
);
const RetroPong = React.lazy(() =>
  import('../games/RetroPong').then((m) => ({ default: m.RetroPong }))
);
const BlockFall = React.lazy(() =>
  import('../games/BlockFall').then((m) => ({ default: m.BlockFall }))
);
const Minesweeper = React.lazy(() =>
  import('../games/Minesweeper').then((m) => ({ default: m.Minesweeper }))
);
const SpeedReflex = React.lazy(() =>
  import('../games/SpeedReflex').then((m) => ({ default: m.SpeedReflex }))
);
const CosmicAsteroids = React.lazy(() =>
  import('../games/CosmicAsteroids').then((m) => ({ default: m.CosmicAsteroids }))
);
const MemoryMatrix = React.lazy(() =>
  import('../games/MemoryMatrix').then((m) => ({ default: m.MemoryMatrix }))
);

class GameChunkBoundary extends React.Component<
  { children: React.ReactNode; onRetry: () => void },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="py-16 px-6 text-center text-[#F5F0E8] space-y-4">
          <AlertCircle className="w-8 h-8 mx-auto text-amber-400" />
          <div className="space-y-1 max-w-md mx-auto">
            <p className="font-display text-lg font-bold">Could not load this game</p>
            <p className="text-sm text-[#D4C7B4]">
              Your connection may have dropped or the file was blocked while loading.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              this.setState({ failed: false });
              this.props.onRetry();
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#B84A27] hover:bg-[#9A3B1D] text-white text-sm font-semibold cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Try Again</span>
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const GameLoadingFallback: React.FC<{ onRetry: () => void }> = ({ onRetry }) => {
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setTimedOut(true), 8000);
    return () => window.clearTimeout(id);
  }, []);

  if (timedOut) {
    return (
      <div className="py-16 px-6 text-center text-[#F5F0E8] space-y-4">
        <AlertCircle className="w-8 h-8 mx-auto text-amber-400" />
        <div className="max-w-md mx-auto space-y-1">
          <p className="font-display text-lg font-bold">Loading is taking longer than expected</p>
          <p className="text-sm text-[#D4C7B4]">
            The network may be slow right now. You can retry loading or choose another game below.
          </p>
        </div>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#B84A27] hover:bg-[#9A3B1D] text-white text-sm font-semibold cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  return (
    <div className="py-20 text-center text-[#D4C7B4] flex flex-col items-center gap-3">
      <Loader2 className="w-7 h-7 animate-spin text-[#B84A27]" />
      <p className="text-sm font-medium">Loading game...</p>
    </div>
  );
};

interface GamePlayerProps {
  game: Game;
  backLabel: string;
  onBack: () => void;
  isFavorite: boolean;
  onToggleFavorite: (gameId: string) => void;
  onSelectGame: (game: Game) => void;
  favorites: string[];
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export const GamePlayer: React.FC<GamePlayerProps> = ({
  game,
  backLabel,
  onBack,
  isFavorite,
  onToggleFavorite,
  onSelectGame,
  favorites,
  soundEnabled,
  onToggleSound,
}) => {
  const gameFrameRef = useRef<HTMLDivElement | null>(null);
  const [copied, setCopied] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeTab, setActiveTab] = useState<'controls' | 'instructions'>('controls');
  const [iframeError, setIframeError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    setIframeError(false);
    setActiveTab('controls');
    setRetryKey(0);
  }, [game.id]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = () => {
    if (!gameFrameRef.current) return;
    sound.playClick();
    if (!document.fullscreenElement) {
      gameFrameRef.current.requestFullscreen?.().catch(() => {});
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  };

  const handleShare = () => {
    sound.playClick();
    const url = window.location.href;
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard
        .writeText(url)
        .then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        })
        .catch(() => {});
    }
  };

  const renderBuiltinGame = () => {
    switch (game.id) {
      case 'galaxy-defender':
        return <GalaxyDefender />;
      case 'retro-snake':
        return <RetroSnake />;
      case 'cyber-flappy':
        return <CyberFlappy />;
      case 'brick-breaker':
        return <BrickBreaker />;
      case '2048-cyber':
        return <Game2048 />;
      case 'highway-racer':
        return <HighwayRacer />;
      case 'retro-pong':
        return <RetroPong />;
      case 'block-fall':
        return <BlockFall />;
      case 'minesweeper':
        return <Minesweeper />;
      case 'speed-reflex':
        return <SpeedReflex />;
      case 'cosmic-asteroids':
        return <CosmicAsteroids />;
      case 'memory-matrix':
        return <MemoryMatrix />;
      default:
        return (
          <div className="py-16 text-center text-[#F5F0E8] space-y-2">
            <AlertCircle className="w-8 h-8 mx-auto text-amber-400" />
            <p className="font-display text-lg font-bold">Game source unavailable</p>
            <p className="text-sm text-[#D4C7B4]">
              This game could not be loaded right now. Try another title below.
            </p>
          </div>
        );
    }
  };

  const relatedGames = [
    ...GAMES_LIST.filter((g) => g.id !== game.id && g.category === game.category),
    ...GAMES_LIST.filter((g) => g.id !== game.id && g.category !== game.category),
  ].slice(0, 4);

  const formattedPlays =
    game.plays >= 1000 ? `${(game.plays / 1000).toFixed(1)}k` : `${game.plays}`;
  const categoryLabel =
    game.category.charAt(0).toUpperCase() + game.category.slice(1);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Top Toolbar */}
      <div className="bg-[#FFFDF9] border border-[#E6DDD0] rounded-2xl p-4 sm:p-5 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onBack();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#F3ECE1] hover:bg-[#E6DDD0] text-[#141210] text-sm font-semibold transition-colors shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{backLabel}</span>
          </button>

          <div className="min-w-0">
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#141210] truncate">
              {game.title}
            </h1>
            <div className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-[#6B6258] mt-0.5 tabular-nums">
              <span className="font-semibold text-[#9A3B1D]">{categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-semibold text-[#2D2926]">
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                {game.rating.toFixed(1)}
              </span>
              <span aria-hidden="true">·</span>
              <span>{formattedPlays} plays</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onToggleFavorite(game.id);
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
              isFavorite
                ? 'bg-[#F7E8E1] text-[#9A3B1D] border-[#B84A27]/35'
                : 'bg-[#FFFDF9] text-[#2D2926] border-[#D4C7B4] hover:bg-[#F3ECE1]'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
            <span>{isFavorite ? 'Saved' : 'Favorite'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#FFFDF9] border border-[#D4C7B4] hover:bg-[#F3ECE1] text-[#2D2926] text-sm font-semibold transition-colors cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-[#B84A27]" />
            ) : (
              <VolumeX className="w-4 h-4 text-[#8E8479]" />
            )}
            <span className="hidden sm:inline">{soundEnabled ? 'Sound On' : 'Muted'}</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#FFFDF9] border border-[#D4C7B4] hover:bg-[#F3ECE1] text-[#2D2926] text-sm font-semibold transition-colors cursor-pointer"
          >
            {copied ? (
              <Check className="w-4 h-4 text-emerald-700" />
            ) : (
              <Share2 className="w-4 h-4" />
            )}
            <span className="hidden sm:inline">{copied ? 'Copied' : 'Share'}</span>
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#B84A27] hover:bg-[#9A3B1D] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
            <span>{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
          </button>
        </div>
      </div>

      {/* Player Viewport */}
      <div
        ref={gameFrameRef}
        className={`w-full rounded-2xl overflow-hidden shadow-lg border border-[#D4C7B4] flex flex-col items-center justify-center ${
          game.sourceType === 'builtin'
            ? 'game-bezel-surface p-3 sm:p-6 min-h-[320px]'
            : 'bg-[#FFFDF9]'
        }`}
      >
        {game.sourceType === 'builtin' && (
          <GameChunkBoundary
            key={`${game.id}-${retryKey}`}
            onRetry={() => setRetryKey((k) => k + 1)}
          >
            <Suspense
              fallback={
                <GameLoadingFallback onRetry={() => setRetryKey((k) => k + 1)} />
              }
            >
              {renderBuiltinGame()}
            </Suspense>
          </GameChunkBoundary>
        )}

        {game.sourceType === 'iframe' &&
          (game.embedUrl && !iframeError ? (
            <div className="relative w-full aspect-video bg-[#161412]">
              <iframe
                src={game.embedUrl}
                title={game.title}
                className="w-full h-full border-0"
                allow="fullscreen; autoplay; gamepad"
                sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-forms"
                onError={() => setIframeError(true)}
              />
            </div>
          ) : (
            <div className="w-full py-16 px-6 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#F7E8E1] text-[#9A3B1D] flex items-center justify-center mx-auto">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div className="max-w-md mx-auto space-y-1.5">
                <h2 className="font-display text-xl font-bold text-[#141210]">
                  Restricted or unavailable on this network
                </h2>
                <p className="text-sm text-[#6B6258] leading-relaxed">
                  This external game could not be embedded right now. On managed school networks such as GCPS Wi-Fi, third-party domains may be restricted by network policy. Kwasi does not bypass those controls—try one of our built-in games below instead.
                </p>
              </div>
              {game.externalUrl && (
                <a
                  href={game.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#B84A27] hover:bg-[#9A3B1D] text-white text-sm font-semibold transition-colors"
                >
                  <span>Open on {game.domain || 'source site'}</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>
          ))}

        {game.sourceType === 'external' && (
          <div className="w-full py-16 px-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#F7E8E1] text-[#9A3B1D] flex items-center justify-center mx-auto">
              <ExternalLink className="w-6 h-6" />
            </div>
            <div className="max-w-md mx-auto space-y-1.5">
              <h2 className="font-display text-xl font-bold text-[#141210]">
                Hosted on {game.domain || 'an external site'}
              </h2>
              <p className="text-sm text-[#6B6258] leading-relaxed">
                This site does not allow embedding inside another page. Launch it directly in a new tab if permitted on your network.
              </p>
            </div>
            {game.externalUrl && (
              <a
                href={game.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#B84A27] hover:bg-[#9A3B1D] text-white text-sm font-semibold transition-colors"
              >
                <span>Open {game.title}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>
        )}
      </div>

      {/* Controls, Instructions & About */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#FFFDF9] border border-[#E6DDD0] rounded-2xl p-5 sm:p-6">
          <div className="flex items-center gap-2 border-b border-[#E6DDD0] pb-3 mb-4">
            <button
              type="button"
              onClick={() => setActiveTab('controls')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === 'controls'
                  ? 'bg-[#141210] text-[#FBF7F0]'
                  : 'text-[#6B6258] hover:bg-[#F3ECE1] hover:text-[#141210]'
              }`}
            >
              <Keyboard className="w-4 h-4" />
              <span>Controls</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('instructions')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === 'instructions'
                  ? 'bg-[#141210] text-[#FBF7F0]'
                  : 'text-[#6B6258] hover:bg-[#F3ECE1] hover:text-[#141210]'
              }`}
            >
              <Info className="w-4 h-4" />
              <span>How to Play</span>
            </button>
          </div>

          {activeTab === 'controls' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {game.controls.map((ctrl, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#FBF7F0] border border-[#E6DDD0]"
                >
                  <span className="text-sm text-[#2D2926] font-medium">
                    {ctrl.action}
                  </span>
                  <kbd className="px-2.5 py-1 rounded-lg bg-[#FFFDF9] border border-[#D4C7B4] text-[#141210] font-mono text-xs font-semibold shadow-2xs shrink-0">
                    {ctrl.key}
                  </kbd>
                </div>
              ))}
            </div>
          ) : (
            <ol className="space-y-3 text-sm text-[#2D2926]">
              {game.instructions.map((inst, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#F7E8E1] text-[#9A3B1D] font-display text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{inst}</span>
                </li>
              ))}
            </ol>
          )}
        </div>

        <aside className="bg-[#FFFDF9] border border-[#E6DDD0] rounded-2xl p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#141210] mb-2">
              About this game
            </h2>
            <p className="text-sm text-[#6B6258] leading-relaxed">
              {game.description}
            </p>
          </div>

          <dl className="space-y-2.5 pt-4 border-t border-[#E6DDD0] text-sm">
            <div className="flex justify-between gap-2">
              <dt className="text-[#6B6258]">Category</dt>
              <dd className="font-semibold text-[#141210]">{categoryLabel}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#6B6258]">Source</dt>
              <dd className="font-semibold text-[#141210]">
                {game.sourceType === 'builtin'
                  ? 'Built-in HTML5'
                  : game.sourceType === 'iframe'
                  ? 'Verified Embed'
                  : game.domain || 'External Site'}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#6B6258]">Loading</dt>
              <dd className="font-semibold text-[#141210]">On-demand</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#6B6258]">Rating</dt>
              <dd className="font-semibold text-[#141210] tabular-nums">
                {game.rating.toFixed(1)} / 5.0
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#6B6258]">Compatibility</dt>
              <dd className="font-semibold text-[#141210]">Desktop &amp; Mobile</dd>
            </div>
          </dl>
        </aside>
      </div>

      {/* Related Games */}
      <section className="pt-4">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#141210]">
              Related Games
            </h2>
            <p className="text-sm text-[#6B6258] mt-0.5">
              More built-in titles to try next.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onBack();
            }}
            className="text-sm font-semibold text-[#B84A27] hover:text-[#9A3B1D] cursor-pointer shrink-0"
          >
            Back to {backLabel}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {relatedGames.map((rel) => (
            <GameCard
              key={rel.id}
              game={rel}
              isFavorite={favorites.includes(rel.id)}
              onToggleFavorite={onToggleFavorite}
              onPlay={onSelectGame}
            />
          ))}
        </div>
      </section>
    </div>
  );
};
