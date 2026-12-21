import { SearchEngineOption, Shortcut, ShortcutCategory } from '../types';

export const SEARCH_ENGINES: SearchEngineOption[] = [
  {
    id: 'google',
    name: 'Google',
    shortName: 'Google',
    placeholder: 'Search the web with Google or enter a URL...',
    urlTemplate: 'https://www.google.com/search?q=',
    accentHex: '#2563EB',
  },
  {
    id: 'duckduckgo',
    name: 'DuckDuckGo',
    shortName: 'DuckDuckGo',
    placeholder: 'Search privately with DuckDuckGo or enter a URL...',
    urlTemplate: 'https://duckduckgo.com/?q=',
    accentHex: '#DE5833',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    shortName: 'YouTube',
    placeholder: 'Search videos, channels, and streams on YouTube...',
    urlTemplate: 'https://www.youtube.com/results?search_query=',
    accentHex: '#DC2626',
  },
  {
    id: 'wikipedia',
    name: 'Wikipedia',
    shortName: 'Wikipedia',
    placeholder: 'Look up articles and topics on Wikipedia...',
    urlTemplate: 'https://en.wikipedia.org/wiki/Special:Search?search=',
    accentHex: '#334155',
  },
  {
    id: 'kwasi-games',
    name: 'Kwasi Games',
    shortName: 'Games',
    placeholder: 'Search built-in games by title, genre, or tag...',
    accentHex: '#B84A27',
  },
];

export const SHORTCUT_CATEGORIES: { id: 'all' | ShortcutCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'gaming', label: 'Gaming' },
  { id: 'media', label: 'Media' },
  { id: 'social', label: 'Social' },
  { id: 'knowledge', label: 'Learning' },
  { id: 'productivity', label: 'Tools' },
  { id: 'custom', label: 'Custom' },
];

export const SHORTCUT_SWATCHES = [
  { name: 'Terracotta', hex: '#B84A27' },
  { name: 'Ink Charcoal', hex: '#2D2926' },
  { name: 'Forest', hex: '#1F6A4A' },
  { name: 'Lapis Blue', hex: '#1D4ED8' },
  { name: 'Ochre', hex: '#B45309' },
  { name: 'Plum', hex: '#6D28D9' },
  { name: 'Crimson', hex: '#BE123C' },
  { name: 'Teal', hex: '#0F766E' },
];

export const PRESET_SHORTCUTS: Shortcut[] = [
  {
    id: 'preset-youtube',
    name: 'YouTube',
    url: 'https://www.youtube.com',
    domain: 'youtube.com',
    category: 'media',
    description: 'Videos, music, livestreams, and gaming clips.',
    iconKey: 'youtube',
    color: '#DC2626',
    isPreset: true,
    isFavorite: true,
  },
  {
    id: 'preset-poki',
    name: 'Poki',
    url: 'https://poki.com',
    domain: 'poki.com',
    category: 'gaming',
    description: 'Popular online playground for browser games.',
    iconKey: 'poki',
    color: '#0D9488',
    isPreset: true,
    isFavorite: true,
  },
  {
    id: 'preset-wikipedia',
    name: 'Wikipedia',
    url: 'https://www.wikipedia.org',
    domain: 'wikipedia.org',
    category: 'knowledge',
    description: 'Free encyclopedia with millions of articles.',
    iconKey: 'wikipedia',
    color: '#334155',
    isPreset: true,
  },
  {
    id: 'preset-discord',
    name: 'Discord',
    url: 'https://discord.com',
    domain: 'discord.com',
    category: 'social',
    description: 'Voice channels, servers, and friend chat.',
    iconKey: 'discord',
    color: '#4F46E5',
    isPreset: true,
  },
  {
    id: 'preset-roblox',
    name: 'Roblox',
    url: 'https://www.roblox.com',
    domain: 'roblox.com',
    category: 'gaming',
    description: 'Multiplayer worlds and user-created games.',
    iconKey: 'roblox',
    color: '#C81E1E',
    isPreset: true,
  },
  {
    id: 'preset-google',
    name: 'Google',
    url: 'https://www.google.com',
    domain: 'google.com',
    category: 'productivity',
    description: 'Search the web, images, and news.',
    iconKey: 'google',
    color: '#2563EB',
    isPreset: true,
  },
  {
    id: 'preset-tiktok',
    name: 'TikTok',
    url: 'https://www.tiktok.com',
    domain: 'tiktok.com',
    category: 'media',
    description: 'Short-form videos and trending clips.',
    iconKey: 'tiktok',
    color: '#18181B',
    isPreset: true,
  },
  {
    id: 'preset-twitch',
    name: 'Twitch',
    url: 'https://www.twitch.tv',
    domain: 'twitch.tv',
    category: 'gaming',
    description: 'Live streams, esports, and creator broadcasts.',
    iconKey: 'twitch',
    color: '#7C3AED',
    isPreset: true,
  },
  {
    id: 'preset-reddit',
    name: 'Reddit',
    url: 'https://www.reddit.com',
    domain: 'reddit.com',
    category: 'social',
    description: 'Communities, discussions, and game guides.',
    iconKey: 'reddit',
    color: '#EA580C',
    isPreset: true,
  },
  {
    id: 'preset-github',
    name: 'GitHub',
    url: 'https://github.com',
    domain: 'github.com',
    category: 'productivity',
    description: 'Open-source code, docs, and developer tools.',
    iconKey: 'github',
    color: '#18181B',
    isPreset: true,
  },
  {
    id: 'preset-snapchat',
    name: 'Snapchat',
    url: 'https://web.snapchat.com',
    domain: 'snapchat.com',
    category: 'social',
    description: 'Snap and message friends from your browser.',
    iconKey: 'snapchat',
    color: '#CA8A04',
    isPreset: true,
  },
  {
    id: 'preset-soccer-bros',
    name: 'Soccer Bros',
    url: 'https://soccerbros.com',
    domain: 'soccerbros.com',
    category: 'gaming',
    description: 'Fast arcade soccer matches on the web.',
    iconKey: 'soccerbros',
    color: '#059669',
    isPreset: true,
  },
  {
    id: 'preset-football-bros',
    name: 'Football Bros',
    url: 'https://footballbros.com',
    domain: 'footballbros.com',
    category: 'gaming',
    description: 'Retro-style arcade football action.',
    iconKey: 'footballbros',
    color: '#C2410C',
    isPreset: true,
  },
  {
    id: 'preset-wrestle-bros',
    name: 'Wrestle Bros',
    url: 'https://wrestlebros.com',
    domain: 'wrestlebros.com',
    category: 'gaming',
    description: 'Two-player ring brawls and championships.',
    iconKey: 'wrestlebros',
    color: '#DC2626',
    isPreset: true,
  },
  {
    id: 'preset-2v2io',
    name: '2v2.io',
    url: 'https://2v2.io',
    domain: '2v2.io',
    category: 'gaming',
    description: 'Competitive duo arena matches.',
    iconKey: '2v2io',
    color: '#4F46E5',
    isPreset: true,
  },
  {
    id: 'preset-oz-games',
    name: 'OZ Games',
    url: 'https://ozgames.io',
    domain: 'ozgames.io',
    category: 'gaming',
    description: 'Curated catalog of browser and IO games.',
    iconKey: 'ozgames',
    color: '#047857',
    isPreset: true,
  },
];

/**
 * Normalizes user input into a safe HTTPS URL when it resembles a domain or URL,
 * otherwise returns null so the query is routed to the chosen search engine.
 */
export function parseDirectUrl(input: string): { url: string; domain: string } | null {
  const trimmed = input.trim();
  if (!trimmed || /\s/.test(trimmed)) return null;

  // Explicit http(s) URL
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (!parsed.hostname.includes('.')) return null;
      return {
        url: parsed.protocol === 'http:' ? parsed.href.replace(/^http:/i, 'https:') : parsed.href,
        domain: parsed.hostname.replace(/^www\./i, ''),
      };
    } catch {
      return null;
    }
  }

  // Domain-like pattern (e.g. wikipedia.org, docs.example.com/guide)
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/.*)?$/i.test(trimmed)) {
    try {
      const parsed = new URL(`https://${trimmed}`);
      return {
        url: parsed.href,
        domain: parsed.hostname.replace(/^www\./i, ''),
      };
    } catch {
      return null;
    }
  }

  return null;
}

/**
 * Validates and normalizes an arbitrary URL entered inside the Add/Edit Shortcut form.
 */
export function normalizeShortcutUrl(raw: string): { url: string; domain: string } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    if (!parsed.hostname.includes('.')) return null;
    return {
      url: parsed.href,
      domain: parsed.hostname.replace(/^www\./i, ''),
    };
  } catch {
    return null;
  }
}

export function formatRelativeTime(iso: string): string {
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return 'Recently';
  const diffSec = Math.max(0, Math.floor((Date.now() - time) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay === 1) return 'Yesterday';
  if (diffDay < 7) return `${diffDay}d ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
