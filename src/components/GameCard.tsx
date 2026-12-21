import React from 'react';
import { Game } from '../types';
import { GameThumbnail } from './GameThumbnail';
import { Heart, Play, Star } from 'lucide-react';
import { sound } from '../utils/audio';

interface GameCardProps {
  game: Game;
  isFavorite: boolean;
  onToggleFavorite: (gameId: string) => void;
  onPlay: (game: Game) => void;
  priority?: boolean;
}

export const GameCard: React.FC<GameCardProps> = ({
  game,
  isFavorite,
  onToggleFavorite,
  onPlay,
  priority = false,
}) => {
  const formattedPlays =
    game.plays >= 1000
      ? `${(game.plays / 1000).toFixed(1)}k`
      : `${game.plays}`;

  const categoryLabel =
    game.category.charAt(0).toUpperCase() + game.category.slice(1);

  return (
    <article
      className="group kw-card rounded-2xl overflow-hidden flex flex-col cursor-pointer"
      onClick={() => {
        sound.playClick();
        onPlay(game);
      }}
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EDE5D9]">
        <GameThumbnail
          thumbnailUrl={game.thumbnailUrl}
          iconType={game.iconType}
          accentColor={game.accentColor}
          title={game.title}
          priority={priority}
        />

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            sound.playClick();
            onToggleFavorite(game.id);
          }}
          aria-label={
            isFavorite
              ? `Remove ${game.title} from favorites`
              : `Add ${game.title} to favorites`
          }
          className={`absolute top-2.5 right-2.5 w-9 h-9 rounded-full flex items-center justify-center transition-colors duration-150 shadow-sm cursor-pointer ${
            isFavorite
              ? 'bg-[#B84A27] text-white hover:bg-[#9A3B1D]'
              : 'bg-[#FFFDF9]/92 text-[#2D2926] hover:bg-[#FFFDF9] hover:text-[#B84A27] backdrop-blur-xs'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center gap-1.5 text-xs font-medium text-[#6B6258] mb-1.5 tabular-nums">
          <span className="text-[#9A3B1D] font-semibold">{categoryLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-0.5 text-[#2D2926] font-semibold">
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            {game.rating.toFixed(1)}
          </span>
          <span aria-hidden="true">·</span>
          <span>{formattedPlays} plays</span>
        </div>

        <h3 className="font-display text-lg font-bold text-[#141210] leading-snug group-hover:text-[#B84A27] transition-colors line-clamp-1">
          {game.title}
        </h3>

        <p className="text-sm text-[#6B6258] leading-relaxed mt-1 line-clamp-2 flex-1">
          {game.shortDesc}
        </p>

        <div className="mt-4 pt-3 border-t border-[#E6DDD0]/80 flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-[#6B6258]">
            {game.sourceType === 'builtin'
              ? 'Instant play'
              : game.sourceType === 'iframe'
              ? 'Embedded'
              : 'External link'}
          </span>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              sound.playClick();
              onPlay(game);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#B84A27] hover:bg-[#9A3B1D] text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Play</span>
          </button>
        </div>
      </div>
    </article>
  );
};
