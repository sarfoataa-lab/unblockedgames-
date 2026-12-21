import React, { useState } from 'react';
import { ModalType, NavView } from '../types';
import { KwasiLogo } from './KwasiLogo';
import { useNetwork } from '../context/NetworkContext';
import {
  X,
  Send,
  ShieldCheck,
  FileText,
  Mail,
  Info,
} from 'lucide-react';
import { sound } from '../utils/audio';

interface FooterProps {
  onNavigate: (view: NavView) => void;
  onOpenModal: (type: ModalType) => void;
  activeModal: ModalType;
  onCloseModal: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onOpenModal,
  activeModal,
  onCloseModal,
}) => {
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const { openDashboard } = useNetwork();

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sound.playPoint();
    setContactSubmitted(true);
    setTimeout(() => {
      setContactName('');
      setContactEmail('');
      setContactMessage('');
      setContactSubmitted(false);
      onCloseModal();
    }, 1800);
  };

  return (
    <footer className="mt-auto border-t border-[#E6DDD0] bg-[#F3ECE1] text-[#6B6258]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-[#E6DDD0]">
          <div className="md:col-span-5 space-y-2.5">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onNavigate('home');
              }}
              aria-label="Kwasi home"
              className="inline-flex cursor-pointer"
            >
              <KwasiLogo size="sm" />
            </button>
            <p className="text-sm text-[#6B6258] max-w-sm leading-relaxed">
              A warm, fast browser-based entertainment platform with universal search, customizable shortcuts, and instant-play HTML5 games.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h3 className="font-display text-sm font-bold text-[#141210]">
              Navigate
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="hover:text-[#B84A27] transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('apps')}
                  className="hover:text-[#B84A27] transition-colors cursor-pointer"
                >
                  Apps &amp; Shortcuts
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('games')}
                  className="hover:text-[#B84A27] transition-colors cursor-pointer"
                >
                  Games
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('history')}
                  className="hover:text-[#B84A27] transition-colors cursor-pointer"
                >
                  History
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('favorites')}
                  className="hover:text-[#B84A27] transition-colors cursor-pointer"
                >
                  Favorites
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <h3 className="font-display text-sm font-bold text-[#141210]">
              Information
            </h3>
            <ul className="grid grid-cols-2 gap-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onOpenModal('about');
                  }}
                  className="hover:text-[#B84A27] transition-colors cursor-pointer"
                >
                  About
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onOpenModal('contact');
                  }}
                  className="hover:text-[#B84A27] transition-colors cursor-pointer"
                >
                  Contact
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onOpenModal('privacy');
                  }}
                  className="hover:text-[#B84A27] transition-colors cursor-pointer"
                >
                  Privacy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onOpenModal('terms');
                  }}
                  className="hover:text-[#B84A27] transition-colors cursor-pointer"
                >
                  Terms
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    openDashboard();
                  }}
                  className="hover:text-[#B84A27] transition-colors cursor-pointer"
                >
                  Network Dashboard
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#6B6258]">
          <p>© {new Date().getFullYear()} Kwasi. All rights reserved.</p>
          <p>Shortcuts, history, and favorites are stored locally in your browser.</p>
        </div>
      </div>

      {/* Modals */}
      {activeModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141210]/45 backdrop-blur-xs"
          onClick={onCloseModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="relative w-full max-w-lg bg-[#FFFDF9] border border-[#E6DDD0] rounded-2xl p-6 shadow-2xl overflow-y-auto max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onCloseModal}
              aria-label="Close modal"
              className="absolute top-4 right-4 p-1.5 rounded-lg text-[#6B6258] hover:text-[#141210] hover:bg-[#F3ECE1] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {activeModal === 'about' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2.5 text-[#B84A27]">
                  <Info className="w-5 h-5" />
                  <h3 className="font-display text-xl font-bold text-[#141210]">
                    About Kwasi
                  </h3>
                </div>
                <p className="text-sm text-[#6B6258] leading-relaxed">
                  <strong>Kwasi</strong> is a browser-based entertainment platform designed to feel calm, fast, and personal. Search across your preferred engines, organize custom website shortcuts, revisit recent sites, and jump into instant-play HTML5 games from one place.
                </p>
                <div className="bg-[#FBF7F0] border border-[#E6DDD0] rounded-xl p-4 space-y-2 text-sm text-[#2D2926]">
                  <h4 className="font-display font-bold text-[#141210]">
                    Honest Browser Navigation
                  </h4>
                  <p className="text-xs text-[#6B6258] leading-relaxed">
                    Kwasi uses standard HTTPS links and direct browser navigation. It optimizes loading speed on networks you are authorized to access and never bypasses GCPS/school firewall controls or simulates a proxy.
                  </p>
                </div>
              </div>
            )}

            {activeModal === 'contact' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2.5 text-[#B84A27]">
                  <Mail className="w-5 h-5" />
                  <h3 className="font-display text-xl font-bold text-[#141210]">
                    Contact &amp; Feedback
                  </h3>
                </div>
                <p className="text-sm text-[#6B6258]">
                  Share a shortcut suggestion, game idea, or feedback note.
                </p>

                {contactSubmitted ? (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-center text-sm font-semibold">
                    Thanks for your feedback! Your note has been recorded locally.
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#2D2926] mb-1">
                        Your Name
                      </label>
                      <input
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Your name"
                        className="w-full px-3.5 py-2.5 bg-[#FBF7F0] border border-[#D4C7B4] rounded-xl text-sm text-[#141210] placeholder-[#8E8479] focus:outline-hidden focus:border-[#B84A27]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#2D2926] mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="w-full px-3.5 py-2.5 bg-[#FBF7F0] border border-[#D4C7B4] rounded-xl text-sm text-[#141210] placeholder-[#8E8479] focus:outline-hidden focus:border-[#B84A27]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#2D2926] mb-1">
                        Message
                      </label>
                      <textarea
                        required
                        rows={3}
                        value={contactMessage}
                        onChange={(e) => setContactMessage(e.target.value)}
                        placeholder="What should we improve or add next?"
                        className="w-full px-3.5 py-2.5 bg-[#FBF7F0] border border-[#D4C7B4] rounded-xl text-sm text-[#141210] placeholder-[#8E8479] focus:outline-hidden focus:border-[#B84A27] resize-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-[#B84A27] hover:bg-[#9A3B1D] text-white font-semibold text-sm rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>Send Message</span>
                    </button>
                  </form>
                )}
              </div>
            )}

            {activeModal === 'privacy' && (
              <div className="space-y-3 text-sm text-[#6B6258] leading-relaxed">
                <div className="flex items-center gap-2.5 text-emerald-700 mb-1">
                  <ShieldCheck className="w-5 h-5" />
                  <h3 className="font-display text-xl font-bold text-[#141210]">
                    Privacy Policy
                  </h3>
                </div>
                <p>
                  Kwasi saves custom shortcuts, favorites, recently visited websites, Low-Data Mode preferences, and sound settings strictly inside your browser using standard <code>localStorage</code>.
                </p>
                <p>
                  Built-in games run directly on your device without sending personal data to remote servers. External links open third-party websites governed by their own privacy policies.
                </p>
              </div>
            )}

            {activeModal === 'terms' && (
              <div className="space-y-3 text-sm text-[#6B6258] leading-relaxed">
                <div className="flex items-center gap-2.5 text-amber-700 mb-1">
                  <FileText className="w-5 h-5" />
                  <h3 className="font-display text-xl font-bold text-[#141210]">
                    Terms of Service
                  </h3>
                </div>
                <p>
                  Kwasi is provided free of charge for personal entertainment and everyday browsing convenience. Built-in games are original HTML5 implementations and classic-style tributes.
                </p>
                <p>
                  Third-party websites linked from shortcuts belong to their respective owners and may be unavailable on filtered networks.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </footer>
  );
};
