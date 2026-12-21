import React, { useRef } from 'react';
import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  resultCount?: number;
  placeholder?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  resultCount,
  placeholder = 'Search games by title, category, or tag...',
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);

  return (
    <div className="relative w-full">
      <div className="relative flex items-center">
        <Search className="w-4 h-4 text-[#8E8479] absolute left-3.5 pointer-events-none" />
        <input
          ref={inputRef}
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-10 pr-24 py-2.5 bg-[#FFFDF9] border border-[#D4C7B4] focus:border-[#B84A27] rounded-xl text-sm text-[#141210] placeholder-[#8E8479] transition-colors focus:outline-hidden shadow-2xs"
        />
        <div className="absolute right-2.5 flex items-center gap-1.5">
          {value && (
            <button
              type="button"
              onClick={() => {
                onChange('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="p-1 rounded-lg text-[#6B6258] hover:text-[#141210] hover:bg-[#F3ECE1] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          {typeof resultCount === 'number' && (
            <span className="hidden sm:inline text-xs font-medium text-[#6B6258] tabular-nums pr-1">
              {resultCount} {resultCount === 1 ? 'game' : 'games'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
