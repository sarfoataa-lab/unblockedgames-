export type GameCategory =
  | 'all'
  | 'action'
  | 'arcade'
  | 'puzzle'
  | 'retro'
  | 'racing'
  | 'sports'
  | 'strategy';

export type NavView =
  | 'home'
  | 'apps'
  | 'games'
  | 'history'
  | 'favorites'
  | 'player';

export type GamesSubTab = 'all' | 'categories' | 'popular' | 'recent' | 'favorites';

export type GameSourceType = 'builtin' | 'iframe' | 'external';

export type SearchEngineId =
  | 'google'
  | 'duckduckgo'
  | 'youtube'
  | 'wikipedia'
  | 'kwasi-games';

export interface SearchEngineOption {
  id: SearchEngineId;
  name: string;
  shortName: string;
  placeholder: string;
  urlTemplate?: string;
  accentHex: string;
}

export type ShortcutCategory =
  | 'social'
  | 'media'
  | 'gaming'
  | 'knowledge'
  | 'productivity'
  | 'custom';

export interface Shortcut {
  id: string;
  name: string;
  url: string;
  domain: string;
  category: ShortcutCategory;
  description?: string;
  iconKey?: string;
  color: string;
  isPreset: boolean;
  isFavorite?: boolean;
}

export interface VisitEntry {
  id: string;
  name: string;
  url: string;
  domain: string;
  iconKey?: string;
  color: string;
  lastVisited: string; // ISO string
  visitCount: number;
}

export interface Game {
  id: string;
  title: string;
  slug: string;
  category: Exclude<GameCategory, 'all'>;
  rating: number;
  plays: number;
  shortDesc: string;
  description: string;
  instructions: string[];
  controls: {
    key: string;
    action: string;
  }[];
  tags: string[];
  accentColor: string;
  iconType: string;
  thumbnailUrl?: string;
  sourceType: GameSourceType;
  embedUrl?: string;
  externalUrl?: string;
  domain?: string;
  addedAt: string;
  featured?: boolean;
  trending?: boolean;
  popular?: boolean;
  isNew?: boolean;
}

export type ModalType = 'about' | 'contact' | 'privacy' | 'terms' | null;

export type ConnectionQuality = 'excellent' | 'good' | 'weak' | 'offline';

export type OptimizationProfile = 'standard' | 'balanced' | 'low-data';

export interface DiagnosticEntry {
  id: string;
  timestamp: string;
  ok: boolean;
  latencyMs: number | null;
  quality: ConnectionQuality;
  note: string;
}

export interface CategoryInfo {
  id: GameCategory;
  name: string;
  description: string;
  accentBg: string;
  accentText: string;
  iconName: string;
}

export interface WebTab {
  id: string;
  title: string;
  url: string;
  isHome?: boolean;
}

export interface QuickAccessSite {
  id: string;
  name: string;
  url: string;
  category: 'search' | 'social' | 'media' | 'knowledge' | 'gaming';
  description: string;
  accentColor: string;
  iconKey: string;
  domain: string;
}
