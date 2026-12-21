import React from 'react';
import {
  YouTubeLogo,
  TikTokLogo,
  SnapchatLogo,
  DiscordLogo,
  RobloxLogo,
  GoogleLogo,
  RedditLogo,
  TwitchLogo,
  GitHubLogo,
  PokiLogo,
  SoccerBrosLogo,
  FootballBrosLogo,
  WrestleBrosLogo,
  TwoVTwoLogo,
  OzGamesLogo,
} from './BrandLogos';
import { BookOpen } from 'lucide-react';

interface ShortcutIconProps {
  iconKey?: string;
  name: string;
  color: string;
  size?: 'sm' | 'md' | 'lg';
}

export const ShortcutIcon: React.FC<ShortcutIconProps> = ({
  iconKey,
  name,
  color,
  size = 'md',
}) => {
  const boxClass =
    size === 'sm'
      ? 'w-9 h-9 rounded-xl text-sm'
      : size === 'lg'
      ? 'w-14 h-14 rounded-2xl text-lg'
      : 'w-11 h-11 rounded-xl text-base';

  const glyphClass =
    size === 'sm' ? 'w-5 h-5' : size === 'lg' ? 'w-7 h-7' : 'w-6 h-6';

  const fullTileClass =
    size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-14 h-14' : 'w-11 h-11';

  switch (iconKey) {
    case 'youtube':
      return (
        <div className={`${boxClass} bg-[#FDECEB] flex items-center justify-center shrink-0`}>
          <YouTubeLogo className={glyphClass} />
        </div>
      );
    case 'tiktok':
      return (
        <div className={`${boxClass} bg-[#181614] flex items-center justify-center shrink-0`}>
          <TikTokLogo className={glyphClass} />
        </div>
      );
    case 'snapchat':
      return (
        <div className={`${boxClass} bg-[#FEF5C3] flex items-center justify-center shrink-0`}>
          <SnapchatLogo className={glyphClass} />
        </div>
      );
    case 'discord':
      return (
        <div className={`${boxClass} bg-[#ECEEFE] flex items-center justify-center shrink-0`}>
          <DiscordLogo className={glyphClass} />
        </div>
      );
    case 'roblox':
      return (
        <div className={`${boxClass} bg-[#FDECEB] flex items-center justify-center shrink-0`}>
          <RobloxLogo className={glyphClass} fill="#C81E1E" />
        </div>
      );
    case 'google':
      return (
        <div className={`${boxClass} bg-[#F3ECE1] flex items-center justify-center shrink-0`}>
          <GoogleLogo className={glyphClass} />
        </div>
      );
    case 'reddit':
      return (
        <div className={`${boxClass} bg-[#FCEEE6] flex items-center justify-center shrink-0`}>
          <RedditLogo className={glyphClass} />
        </div>
      );
    case 'twitch':
      return (
        <div className={`${boxClass} bg-[#F3EEFE] flex items-center justify-center shrink-0`}>
          <TwitchLogo className={glyphClass} />
        </div>
      );
    case 'github':
      return (
        <div className={`${boxClass} bg-[#181614] flex items-center justify-center shrink-0`}>
          <GitHubLogo className={glyphClass} />
        </div>
      );
    case 'wikipedia':
      return (
        <div className={`${boxClass} bg-[#EDE8DF] text-[#2D2926] flex items-center justify-center shrink-0`}>
          <BookOpen className={glyphClass} />
        </div>
      );
    case 'poki':
      return (
        <div className="shrink-0">
          <PokiLogo className={fullTileClass} />
        </div>
      );
    case 'soccerbros':
      return (
        <div className="shrink-0">
          <SoccerBrosLogo className={fullTileClass} />
        </div>
      );
    case 'footballbros':
      return (
        <div className="shrink-0">
          <FootballBrosLogo className={fullTileClass} />
        </div>
      );
    case 'wrestlebros':
      return (
        <div className="shrink-0">
          <WrestleBrosLogo className={fullTileClass} />
        </div>
      );
    case '2v2io':
      return (
        <div className="shrink-0">
          <TwoVTwoLogo className={fullTileClass} />
        </div>
      );
    case 'ozgames':
      return (
        <div className="shrink-0">
          <OzGamesLogo className={fullTileClass} />
        </div>
      );
    default: {
      const letters = name
        .trim()
        .split(/\s+/)
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase() || 'W';
      return (
        <div
          className={`${boxClass} text-white font-display font-bold flex items-center justify-center shrink-0 shadow-xs`}
          style={{ backgroundColor: color || '#B84A27' }}
          aria-hidden="true"
        >
          {letters}
        </div>
      );
    }
  }
};
