import React, { useEffect, useState } from 'react';
import { Shortcut, ShortcutCategory } from '../types';
import {
  SHORTCUT_CATEGORIES,
  SHORTCUT_SWATCHES,
  normalizeShortcutUrl,
} from '../data/kwasiData';
import { ShortcutIcon } from './ShortcutIcon';
import { X, Trash2, Heart } from 'lucide-react';
import { sound } from '../utils/audio';

interface ShortcutModalProps {
  isOpen: boolean;
  editingShortcut: Shortcut | null;
  onClose: () => void;
  onSave: (data: {
    id?: string;
    name: string;
    url: string;
    domain: string;
    category: ShortcutCategory;
    description?: string;
    color: string;
    isFavorite: boolean;
    iconKey?: string;
  }) => void;
  onDelete?: (id: string) => void;
}

export const ShortcutModal: React.FC<ShortcutModalProps> = ({
  isOpen,
  editingShortcut,
  onClose,
  onSave,
  onDelete,
}) => {
  const [name, setName] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [category, setCategory] = useState<ShortcutCategory>('custom');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(SHORTCUT_SWATCHES[0].hex);
  const [isFavorite, setIsFavorite] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingShortcut) {
      setName(editingShortcut.name);
      setUrlInput(editingShortcut.url);
      setCategory(editingShortcut.category);
      setDescription(editingShortcut.description || '');
      setColor(editingShortcut.color || SHORTCUT_SWATCHES[0].hex);
      setIsFavorite(Boolean(editingShortcut.isFavorite));
    } else {
      setName('');
      setUrlInput('');
      setCategory('custom');
      setDescription('');
      setColor(SHORTCUT_SWATCHES[0].hex);
      setIsFavorite(false);
    }
    setError('');
  }, [isOpen, editingShortcut]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setError('Please enter a name for this shortcut.');
      return;
    }
    const normalized = normalizeShortcutUrl(urlInput);
    if (!normalized) {
      setError('Please enter a valid website URL (for example, wikipedia.org).');
      return;
    }

    sound.playPoint();
    onSave({
      id: editingShortcut?.id,
      name: cleanName,
      url: normalized.url,
      domain: normalized.domain,
      category,
      description: description.trim() || undefined,
      color,
      isFavorite,
      iconKey: editingShortcut?.iconKey,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141210]/45 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="shortcut-modal-title"
        className="relative w-full max-w-md bg-[#FFFDF9] border border-[#E6DDD0] rounded-2xl p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 p-1.5 rounded-lg text-[#6B6258] hover:text-[#141210] hover:bg-[#F3ECE1] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3.5 mb-5">
          <ShortcutIcon
            iconKey={editingShortcut?.iconKey}
            name={name || 'New Site'}
            color={color}
            size="md"
          />
          <div>
            <h2
              id="shortcut-modal-title"
              className="font-display text-xl font-bold text-[#141210]"
            >
              {editingShortcut ? 'Edit Shortcut' : 'Add Shortcut'}
            </h2>
            <p className="text-xs text-[#6B6258]">
              Saved locally in your browser on this device.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="sc-name" className="block text-xs font-semibold text-[#2D2926] mb-1">
              Name
            </label>
            <input
              id="sc-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. Khan Academy"
              autoFocus
              className="w-full px-3.5 py-2.5 bg-[#FBF7F0] border border-[#D4C7B4] focus:border-[#B84A27] rounded-xl text-sm text-[#141210] placeholder-[#8E8479] focus:outline-hidden"
            />
          </div>

          <div>
            <label htmlFor="sc-url" className="block text-xs font-semibold text-[#2D2926] mb-1">
              Website URL
            </label>
            <input
              id="sc-url"
              type="text"
              value={urlInput}
              onChange={(e) => {
                setUrlInput(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. khanacademy.org"
              className="w-full px-3.5 py-2.5 bg-[#FBF7F0] border border-[#D4C7B4] focus:border-[#B84A27] rounded-xl text-sm text-[#141210] placeholder-[#8E8479] focus:outline-hidden"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="sc-cat" className="block text-xs font-semibold text-[#2D2926] mb-1">
                Category
              </label>
              <select
                id="sc-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as ShortcutCategory)}
                className="w-full px-3 py-2.5 bg-[#FBF7F0] border border-[#D4C7B4] focus:border-[#B84A27] rounded-xl text-sm text-[#141210] focus:outline-hidden cursor-pointer"
              >
                {SHORTCUT_CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <button
                type="button"
                onClick={() => setIsFavorite((v) => !v)}
                className={`w-full py-2.5 px-3 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  isFavorite
                    ? 'bg-[#F7E8E1] border-[#B84A27]/40 text-[#9A3B1D]'
                    : 'bg-[#FBF7F0] border-[#D4C7B4] text-[#2D2926] hover:bg-[#F3ECE1]'
                }`}
              >
                <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                <span>{isFavorite ? 'Pinned' : 'Pin Favorite'}</span>
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="sc-desc" className="block text-xs font-semibold text-[#2D2926] mb-1">
              Short note (optional)
            </label>
            <input
              id="sc-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description shown in the Apps view"
              className="w-full px-3.5 py-2.5 bg-[#FBF7F0] border border-[#D4C7B4] focus:border-[#B84A27] rounded-xl text-sm text-[#141210] placeholder-[#8E8479] focus:outline-hidden"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#2D2926] mb-2">
              Badge color
            </span>
            <div className="flex flex-wrap gap-2">
              {SHORTCUT_SWATCHES.map((swatch) => {
                const selected = color.toLowerCase() === swatch.hex.toLowerCase();
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    aria-label={swatch.name}
                    onClick={() => setColor(swatch.hex)}
                    className={`w-7 h-7 rounded-full transition-transform cursor-pointer ${
                      selected ? 'ring-2 ring-offset-2 ring-[#141210] scale-110' : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  />
                );
              })}
            </div>
          </div>

          {error && (
            <p className="text-xs font-medium text-[#9A3B1D] bg-[#F7E8E1] border border-[#B84A27]/30 rounded-xl px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#E6DDD0]">
            {editingShortcut && onDelete ? (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onDelete(editingShortcut.id);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Remove</span>
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-[#F3ECE1] hover:bg-[#E6DDD0] text-[#2D2926] text-sm font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#B84A27] hover:bg-[#9A3B1D] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {editingShortcut ? 'Save Changes' : 'Add Shortcut'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
