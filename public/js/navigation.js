/**
 * Akwasi Unblocked Games - Floating Navigation Bar Module
 * Dark glass floating bar with official brand logos, active blue glow,
 * smooth scrolling, settings trigger, and responsive mobile drawer.
 */

export const NAV_LINKS = [
  { id: 'home', label: 'Home', type: 'scroll', target: '#top' },
  { id: 'youtube', label: 'YouTube', type: 'external', url: 'https://www.youtube.com', logo: './assets/logos/youtube.svg' },
  { id: 'tiktok', label: 'TikTok', type: 'external', url: 'https://www.tiktok.com', logo: './assets/logos/tiktok.svg' },
  { id: 'snapchat', label: 'Snapchat', type: 'external', url: 'https://web.snapchat.com', logo: './assets/logos/snapchat.svg' },
  { id: 'discord', label: 'Discord', type: 'external', url: 'https://discord.com', logo: './assets/logos/discord.svg' },
  { id: 'roblox', label: 'Roblox', type: 'external', url: 'https://www.roblox.com', logo: './assets/logos/roblox.svg' },
  { id: 'google', label: 'Google', type: 'external', url: 'https://www.google.com', logo: './assets/logos/google.svg' },
  { id: 'gaming', label: 'Gaming', type: 'scroll', target: '#gaming-section', logo: './assets/logos/gaming.svg' },
  { id: 'unblocker', label: 'UNBLOCKER', type: 'portal', target: '#hero-search', logo: './assets/logos/unblocker.svg' },
  { id: 'network', label: 'Network', type: 'network', icon: '📶' },
  { id: 'settings', label: 'Settings', type: 'settings', icon: '⚙️' }
];

export function initNavigation() {
  try {
    const navButtons = document.querySelectorAll('[data-nav-id]');
    
    function setActiveButton(activeId) {
      navButtons.forEach(btn => {
        if (btn.getAttribute('data-nav-id') === activeId) {
          btn.classList.add('nav-active');
        } else {
          btn.classList.remove('nav-active');
        }
      });
    }

    // Default active item: Home
    setActiveButton('home');

    navButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const navId = btn.getAttribute('data-nav-id');
        const item = NAV_LINKS.find(l => l.id === navId);
        if (!item) return;

        if (item.type === 'settings') {
          e.preventDefault();
          const panel = document.querySelector('#settings-panel');
          const backdrop = document.querySelector('#settings-backdrop');
          if (panel) {
            panel.style.display = 'flex';
            void panel.offsetWidth;
            panel.classList.add('active');
            panel.setAttribute('aria-hidden', 'false');
          }
          if (backdrop) {
            backdrop.style.display = 'block';
            void backdrop.offsetWidth;
            backdrop.classList.add('active');
          }
          document.body.style.overflow = 'hidden';
          return;
        }

        if (item.type === 'network') {
          e.preventDefault();
          const panel = document.querySelector('#network-panel');
          const backdrop = document.querySelector('#network-backdrop');
          if (panel) {
            panel.style.display = 'flex';
            void panel.offsetWidth;
            panel.classList.add('active');
            panel.setAttribute('aria-hidden', 'false');
          }
          if (backdrop) {
            backdrop.style.display = 'block';
            void backdrop.offsetWidth;
            backdrop.classList.add('active');
          }
          document.body.style.overflow = 'hidden';
          return;
        }

        setActiveButton(navId);

        if (item.type === 'scroll' && item.target) {
          e.preventDefault();
          const targetEl = document.querySelector(item.target);
          if (targetEl) {
            targetEl.scrollIntoView({ behavior: 'smooth' });
          }
        } else if (item.type === 'portal') {
          e.preventDefault();
          const searchInput = document.querySelector('#search-input');
          if (searchInput) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            setTimeout(() => {
              searchInput.focus();
              searchInput.classList.add('pulse-focus');
              setTimeout(() => searchInput.classList.remove('pulse-focus'), 1200);
            }, 400);
          }
        } else if (item.type === 'external' && item.url) {
          window.open(item.url, '_blank', 'noopener,noreferrer');
        }
      });
    });

    // Mobile menu toggle
    const mobileMenuBtn = document.querySelector('#mobile-menu-btn');
    const mobileMenuDrawer = document.querySelector('#mobile-menu-drawer');
    if (mobileMenuBtn && mobileMenuDrawer) {
      mobileMenuBtn.addEventListener('click', () => {
        mobileMenuDrawer.classList.toggle('open');
      });

      const drawerLinks = mobileMenuDrawer.querySelectorAll('button');
      drawerLinks.forEach(link => {
        link.addEventListener('click', () => {
          mobileMenuDrawer.classList.remove('open');
        });
      });
    }

    // Window scroll spy to dynamically update active nav button
    let scrollTimeout = null;
    window.addEventListener('scroll', () => {
      if (scrollTimeout) return;
      scrollTimeout = setTimeout(() => {
        scrollTimeout = null;
        const gamingEl = document.querySelector('#gaming-section');
        if (gamingEl) {
          const rect = gamingEl.getBoundingClientRect();
          if (rect.top <= 200 && rect.bottom >= 150) {
            setActiveButton('gaming');
            return;
          }
        }
        if (window.scrollY < 300) {
          setActiveButton('home');
        }
      }, 100);
    }, { passive: true });

  } catch (err) {
    console.error('Error initializing navigation module:', err);
  }
}
