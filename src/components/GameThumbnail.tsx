import React, { useState } from 'react';
import { useNetwork } from '../context/NetworkContext';

interface GameThumbnailProps {
  thumbnailUrl?: string;
  iconType: string;
  accentColor: string;
  title: string;
  className?: string;
  priority?: boolean;
}

export const GameThumbnail: React.FC<GameThumbnailProps> = ({
  thumbnailUrl,
  iconType,
  accentColor,
  title,
  className = '',
  priority = false,
}) => {
  const [imgError, setImgError] = useState(false);
  const { shouldUseCompactMedia, profile } = useNetwork();

  if (thumbnailUrl && !imgError && !shouldUseCompactMedia) {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-[#EDE5D9] ${className}`}>
        <img
          src={thumbnailUrl}
          alt={title}
          loading={priority && profile === 'standard' ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority && profile === 'standard' ? 'high' : 'low'}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
        />
      </div>
    );
  }

  const renderIllustration = () => {
    switch (iconType) {
      case 'grid':
        return (
          <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-br from-amber-300 via-orange-400 to-rose-400 p-4">
            <div className="grid grid-cols-3 gap-2 w-36 max-w-[78%] aspect-square bg-white/30 backdrop-blur-xs p-2 rounded-2xl shadow-lg border border-white/40 transition-transform duration-300 group-hover:scale-[1.05]">
              <div className="rounded-lg bg-amber-100 text-amber-900 font-display font-extrabold text-sm flex items-center justify-center shadow-xs">2</div>
              <div className="rounded-lg bg-orange-100 text-orange-800 font-display font-extrabold text-sm flex items-center justify-center shadow-xs">4</div>
              <div className="rounded-lg bg-amber-50/70" />
              <div className="rounded-lg bg-orange-500 text-white font-display font-extrabold text-sm flex items-center justify-center shadow-xs">16</div>
              <div className="rounded-lg bg-rose-500 text-white font-display font-extrabold text-sm flex items-center justify-center shadow-xs">64</div>
              <div className="rounded-lg bg-amber-200 text-amber-900 font-display font-extrabold text-sm flex items-center justify-center shadow-xs">8</div>
              <div className="rounded-lg bg-amber-50/70" />
              <div className="rounded-lg bg-yellow-400 text-slate-900 font-display font-extrabold text-xs flex items-center justify-center shadow-xs col-span-2">2048</div>
            </div>
          </div>
        );

      case 'bird':
        return (
          <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-b from-sky-400 via-sky-300 to-emerald-200 overflow-hidden">
            {/* Clouds */}
            <div className="absolute top-5 left-6 w-14 h-5 rounded-full bg-white/80" />
            <div className="absolute top-8 right-8 w-20 h-6 rounded-full bg-white/75" />
            {/* Pipes */}
            <div className="absolute left-[22%] bottom-0 w-10 h-[38%] bg-emerald-500 rounded-t-md border-2 border-emerald-700/20">
              <div className="w-12 -ml-1 h-4 bg-emerald-600 rounded-sm" />
            </div>
            <div className="absolute right-[20%] top-0 w-10 h-[36%] bg-emerald-500 rounded-b-md border-2 border-emerald-700/20 flex items-end">
              <div className="w-12 -ml-1 h-4 bg-emerald-600 rounded-sm" />
            </div>
            <div className="absolute right-[20%] bottom-0 w-10 h-[28%] bg-emerald-500 rounded-t-md border-2 border-emerald-700/20">
              <div className="w-12 -ml-1 h-4 bg-emerald-600 rounded-sm" />
            </div>
            {/* Flying Hopper */}
            <svg
              viewBox="0 0 64 64"
              className="w-16 h-16 drop-shadow-md transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:-rotate-6"
              aria-hidden="true"
            >
              <ellipse cx="32" cy="34" rx="18" ry="15" fill="#FBBF24" stroke="#B45309" strokeWidth="2.5" />
              <ellipse cx="26" cy="36" rx="8" ry="6" fill="#FEF3C7" />
              <circle cx="40" cy="28" r="5" fill="#FFFFFF" stroke="#B45309" strokeWidth="2" />
              <circle cx="41.5" cy="28" r="2.2" fill="#0F172A" />
              <path d="M48 33 L59 36 L48 40 Z" fill="#F97316" stroke="#C2410C" strokeWidth="1.5" strokeLinejoin="round" />
            </svg>
          </div>
        );

      case 'pong':
        return (
          <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-br from-teal-500 via-cyan-500 to-blue-600 overflow-hidden">
            {/* Court center dashed line */}
            <div className="absolute inset-y-4 left-1/2 -translate-x-1/2 border-l-2 border-dashed border-white/40" />
            <div className="w-24 h-24 rounded-full border-2 border-white/25" />
            {/* Score numerals */}
            <span className="absolute top-3 left-[36%] font-display font-extrabold text-2xl text-white/80 tabular-nums">5</span>
            <span className="absolute top-3 right-[36%] font-display font-extrabold text-2xl text-white/80 tabular-nums">3</span>
            {/* Left Paddle */}
            <div className="absolute left-7 top-[30%] w-3.5 h-16 rounded-full bg-white shadow-lg transition-transform duration-300 group-hover:translate-y-2" />
            {/* Right Paddle */}
            <div className="absolute right-7 bottom-[26%] w-3.5 h-16 rounded-full bg-amber-300 shadow-lg transition-transform duration-300 group-hover:-translate-y-2" />
            {/* Ball + motion trail */}
            <div className="absolute w-10 h-1.5 rounded-full bg-white/30 -translate-x-5 -translate-y-2 rotate-12" />
            <div className="w-5 h-5 rounded-full bg-white shadow-lg ring-4 ring-white/25" />
          </div>
        );

      case 'asteroid':
        return (
          <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-500 overflow-hidden">
            <svg viewBox="0 0 240 150" className="w-full h-full" aria-hidden="true">
              {/* Soft stars */}
              <circle cx="28" cy="24" r="1.8" fill="#FFFFFF" opacity="0.85" />
              <circle cx="80" cy="18" r="1.2" fill="#FFFFFF" opacity="0.6" />
              <circle cx="206" cy="30" r="2" fill="#FFFFFF" opacity="0.8" />
              <circle cx="190" cy="118" r="1.5" fill="#FFFFFF" opacity="0.7" />
              <circle cx="44" cy="120" r="1.5" fill="#FFFFFF" opacity="0.65" />
              {/* Asteroids */}
              <polygon
                points="38,52 56,36 82,42 90,64 74,82 48,78"
                fill="rgba(255,255,255,0.22)"
                stroke="#FFFFFF"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <polygon
                points="158,64 180,46 206,56 212,86 190,104 162,92"
                fill="rgba(255,255,255,0.18)"
                stroke="#E0E7FF"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <polygon
                points="126,18 140,12 150,24 142,36 124,32"
                fill="rgba(255,255,255,0.2)"
                stroke="#FFFFFF"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              {/* Laser beam */}
              <line x1="126" y1="78" x2="160" y2="68" stroke="#67E8F9" strokeWidth="4" strokeLinecap="round" />
              {/* Ship */}
              <polygon
                points="124,78 96,72 104,88 94,104"
                fill="#FFFFFF"
                stroke="#312E81"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        );

      case 'bomb':
        return (
          <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-br from-amber-200 via-yellow-300 to-lime-300 overflow-hidden p-4">
            <div className="grid grid-cols-4 gap-1.5 bg-white/60 backdrop-blur-xs p-2.5 rounded-2xl shadow-md border border-white/80 transition-transform duration-300 group-hover:scale-[1.04]">
              {[
                { label: '1', cls: 'bg-white text-blue-600' },
                { label: '2', cls: 'bg-white text-emerald-600' },
                { label: '', cls: 'bg-amber-400/90' },
                { label: '⚑', cls: 'bg-rose-500 text-white' },
                { label: '1', cls: 'bg-white text-blue-600' },
                { label: '3', cls: 'bg-white text-rose-600' },
                { label: '⚑', cls: 'bg-rose-500 text-white' },
                { label: '2', cls: 'bg-white text-emerald-600' },
                { label: '', cls: 'bg-slate-50/90' },
                { label: '2', cls: 'bg-white text-emerald-600' },
                { label: '1', cls: 'bg-white text-blue-600' },
                { label: '', cls: 'bg-amber-400/90' },
              ].map((cell, i) => (
                <div
                  key={i}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center font-display font-extrabold text-sm shadow-2xs ${cell.cls}`}
                >
                  {cell.label}
                </div>
              ))}
            </div>
          </div>
        );

      case 'target':
        return (
          <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-400 via-teal-400 to-cyan-500 overflow-hidden">
            <div className="relative flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
              <div className="w-28 h-28 rounded-full bg-white shadow-lg flex items-center justify-center">
                <div className="w-20 h-20 rounded-full bg-rose-500 flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center">
                    <div className="w-6 h-6 rounded-full bg-rose-500" />
                  </div>
                </div>
              </div>
              <div className="absolute -right-5 -bottom-3 w-12 h-2 bg-slate-900 rounded-full -rotate-45 origin-left shadow-md" />
            </div>
          </div>
        );

      case 'brain':
        return (
          <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-br from-violet-500 via-indigo-500 to-blue-500 overflow-hidden p-4">
            <div className="grid grid-cols-3 gap-2 w-36 max-w-[78%] aspect-square bg-white/20 backdrop-blur-xs p-2.5 rounded-2xl border border-white/35 shadow-lg transition-transform duration-300 group-hover:scale-[1.05]">
              {[
                'bg-rose-400',
                'bg-white/40',
                'bg-amber-300',
                'bg-white/40',
                'bg-cyan-300 ring-4 ring-white/80',
                'bg-white/40',
                'bg-emerald-300',
                'bg-white/40',
                'bg-fuchsia-300',
              ].map((bg, i) => (
                <div key={i} className={`rounded-xl shadow-xs ${bg}`} />
              ))}
            </div>
          </div>
        );

      case 'rocket':
        return (
          <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-600 via-indigo-600 to-sky-500 overflow-hidden">
            <div className="w-20 h-20 rounded-2xl bg-white/20 border border-white/35 flex items-center justify-center text-white font-display font-extrabold text-2xl shadow-lg">
              GD
            </div>
          </div>
        );

      case 'snake':
        return (
          <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-500 via-green-500 to-teal-400 overflow-hidden">
            <div className="flex items-center gap-1.5">
              <div className="w-7 h-7 rounded-lg bg-lime-200 shadow-sm" />
              <div className="w-7 h-7 rounded-lg bg-lime-300 shadow-sm" />
              <div className="w-7 h-7 rounded-lg bg-white shadow-sm" />
              <div className="w-5 h-5 rounded-full bg-rose-500 ml-3 shadow-md" />
            </div>
          </div>
        );

      case 'car':
        return (
          <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-br from-rose-500 via-orange-500 to-amber-400 overflow-hidden">
            <div className="w-16 h-24 rounded-2xl bg-white shadow-xl border-2 border-rose-200 flex flex-col items-center justify-between py-2.5">
              <div className="w-10 h-5 rounded-md bg-sky-500/80" />
              <div className="w-10 h-4 rounded-md bg-slate-800/80" />
            </div>
          </div>
        );

      case 'blocks':
        return (
          <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-500 via-blue-500 to-cyan-400 overflow-hidden">
            <div className="grid grid-cols-3 gap-1.5">
              <div className="w-7 h-7 rounded-md bg-amber-300 shadow-sm" />
              <div className="w-7 h-7 rounded-md bg-rose-400 shadow-sm" />
              <div className="w-7 h-7 rounded-md bg-transparent" />
              <div className="w-7 h-7 rounded-md bg-cyan-200 shadow-sm" />
              <div className="w-7 h-7 rounded-md bg-rose-400 shadow-sm" />
              <div className="w-7 h-7 rounded-md bg-emerald-300 shadow-sm" />
            </div>
          </div>
        );

      case 'bricks':
        return (
          <div className="relative w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-fuchsia-500 via-pink-500 to-orange-400 overflow-hidden p-4">
            <div className="grid grid-cols-4 gap-1.5 w-36">
              {['bg-amber-300', 'bg-rose-200', 'bg-cyan-300', 'bg-lime-300', 'bg-white', 'bg-amber-300', 'bg-pink-200', 'bg-sky-300'].map((c, i) => (
                <div key={i} className={`h-4 rounded-sm ${c} shadow-xs`} />
              ))}
            </div>
            <div className="w-3.5 h-3.5 rounded-full bg-white shadow-md my-1" />
            <div className="w-16 h-2.5 rounded-full bg-white shadow-md" />
          </div>
        );

      default:
        return (
          <div
            className="w-full h-full flex items-center justify-center text-white font-display font-extrabold text-3xl"
            style={{ backgroundColor: accentColor }}
          >
            {title.slice(0, 2).toUpperCase()}
          </div>
        );
    }
  };

  return (
    <div className={`relative w-full h-full overflow-hidden ${className}`}>
      {renderIllustration()}
    </div>
  );
};
