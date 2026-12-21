import React from 'react';
import { GameCategory } from '../types';
import { CATEGORIES } from '../data/games';
import {
  Gamepad2,
  Flame,
  Zap,
  Brain,
  Sparkles,
  Trophy,
  Activity,
  Shield,
} from 'lucide-react';
import { sound } from '../utils/audio';

interface CategoryBarProps {
  selectedCategory: GameCategory;
  onSelectCategory: (category: GameCategory) => void;
  gameCounts: Record<GameCategory, number>;
}

const getCategoryIcon = (iconName: string, className = 'w-4 h-4') => {
  switch (iconName) {
    case 'Flame':
      return <Flame className={className} />;
    case 'Zap':
      return <Zap className={className} />;
    case 'Brain':
      return <Brain className={className} />;
    case 'Sparkles':
      return <Sparkles className={className} />;
    case 'Trophy':
      return <Trophy className={className} />;
    case 'Activity':
      return <Activity className={className} />;
    case 'Shield':
      return <Shield className={className} />;
    default:
      return <Gamepad2 className={className} />;
  }
};

export { getCategoryIcon };

export const CategoryBar: React.FC<CategoryBarProps> = ({
  selectedCategory,
  onSelectCategory,
  gameCounts,
}) => {
  return (
    <div
      className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
      role="tablist"
      aria-label="Filter games by category"
    >
      {CATEGORIES.map((cat) => {
        const isSelected = selectedCategory === cat.id;
        const count = gameCounts[cat.id] ?? 0;

        return (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => {
              sound.playClick();
              onSelectCategory(cat.id);
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              isSelected
                ? 'bg-[#141210] text-[#FBF7F0] shadow-xs'
                : 'bg-[#FFFDF9] text-[#2D2926] border border-[#E6DDD0] hover:bg-[#F7E8E1]/60'
            }`}
          >
            {getCategoryIcon(cat.iconName, 'w-4 h-4')}
            <span>{cat.name}</span>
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
  );
};
