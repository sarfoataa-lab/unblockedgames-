/**
 * Akwasi Unblocked Games - Settings Panel Module
 * 
 * Manages user preferences with localStorage persistence:
 * - Appearance: Galaxy, Dark, AMOLED
 * - Background Effects: Particles ON/OFF, Animated Stars ON/OFF, Glow Effects ON/OFF
 * - Interface: Compact Mode ON/OFF, Animations ON/OFF
 * - Personalization: Display Name, Accent Intensity (Soft, Vivid, Intense)
 * - RESET SETTINGS button
 */

import { updateBackgroundConfig } from "./background.js";

const SETTINGS_STORAGE_KEY = 'akwasi_user_settings_v2';

export const DEFAULT_SETTINGS = {
  // Appearance: 'purple_city' | 'dark_violet' | 'amoled'
  appearance: 'purple_city',

  // Background Effects (Realistic Rain & Wet Night City)
  rainAnimation: true,
  waterDroplets: true,
  purpleReflections: true,
  particles: true,
  animatedStars: true,
  glowEffects: true,

  // Interface
  compactMode: false,
  animations: true,
  lowPowerMode: false,

  // Personalization
  displayName: 'Player',
  accentIntensity: 'vivid', // 'soft' | 'vivid' | 'intense'
  accentColor: '#c084fc' // Electric Purple
};

let currentSettings = { ...DEFAULT_SETTINGS };

export function loadSavedSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      // Migrate legacy 'galaxy' to 'purple_city'
      if (parsed.appearance === 'galaxy') parsed.appearance = 'purple_city';
      if (parsed.accentColor === '#38bdf8') parsed.accentColor = '#c084fc';
      currentSettings = { ...DEFAULT_SETTINGS, ...parsed };
    }
  } catch (err) {
    console.warn('Unable to read settings from localStorage:', err);
    currentSettings = { ...DEFAULT_SETTINGS };
  }
  return currentSettings;
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch (err) {
    console.warn('Unable to write settings to localStorage:', err);
  }
}

/**
 * Applies currentSettings to document, root CSS variables, container classes, and canvas
 */
export function applySettings(settings) {
  const root = document.documentElement;
  const body = document.body;
  const appContainer = document.querySelector('.app-container');

  // 1. Appearance theme class
  body.classList.remove('theme-purple_city', 'theme-galaxy', 'theme-dark', 'theme-amoled', 'theme-dark_violet');
  body.classList.add(`theme-${settings.appearance}`);

  if (settings.appearance === 'amoled') {
    root.style.setProperty('--bg-void', '#000000');
    root.style.setProperty('--bg-surface', '#050208');
    root.style.setProperty('--panel-bg', 'rgba(10, 4, 18, 0.95)');
  } else if (settings.appearance === 'dark_violet') {
    root.style.setProperty('--bg-void', '#040108');
    root.style.setProperty('--bg-surface', '#090312');
    root.style.setProperty('--panel-bg', 'rgba(14, 5, 26, 0.88)');
  } else {
    // Purple City (Default)
    root.style.setProperty('--bg-void', '#050208');
    root.style.setProperty('--bg-surface', '#0c0618');
    root.style.setProperty('--panel-bg', 'rgba(14, 6, 26, 0.82)');
  }

  // 2. Accent Color & Intensity (Deep Purple, Electric Purple, Violet, Soft Magenta)
  const accent = settings.accentColor || '#c084fc';
  root.style.setProperty('--electric-purple', accent);
  root.style.setProperty('--primary-purple', accent);
  root.style.setProperty('--electric-blue', accent);
  root.style.setProperty('--cyan-bright', '#e879f9');

  let borderAlpha = '55';
  let glowAlpha = '25';
  let blurSpread = '20px';

  if (settings.accentIntensity === 'soft') {
    borderAlpha = '33';
    glowAlpha = '15';
    blurSpread = '12px';
  } else if (settings.accentIntensity === 'intense') {
    borderAlpha = '88';
    glowAlpha = '45';
    blurSpread = '28px';
  }

  root.style.setProperty('--panel-border-hover', `${accent}${borderAlpha}`);
  root.style.setProperty('--panel-glow', `${accent}${glowAlpha}`);
  root.style.setProperty('--electric-glow', `0 0 ${blurSpread} ${accent}${glowAlpha}`);

  // 3. Low Power / Chromebook Mode & Glow effects toggle
  if (appContainer) {
    appContainer.classList.toggle('no-glow-effects', !settings.glowEffects && !settings.purpleReflections);
    appContainer.classList.toggle('compact-mode', settings.compactMode);
  }
  body.classList.toggle('no-animations', !settings.animations);

  // 4. Personalization: Display Name
  const nameEl = document.getElementById('user-display-name-tag');
  if (nameEl) {
    nameEl.textContent = settings.displayName || 'Player';
  }

  // 5. Background Engine Configuration (Realistic Night City & Rain)
  const rainCanvas = document.getElementById('city-rain-canvas');
  if (rainCanvas) {
    rainCanvas.style.display = (settings.animations && settings.rainAnimation && !settings.lowPowerMode) ? 'block' : 'none';
  }

  updateBackgroundConfig({
    preset: settings.appearance,
    animationEnabled: settings.animations && settings.rainAnimation && !settings.lowPowerMode,
    particlesEnabled: settings.waterDroplets,
    glowEffectsEnabled: settings.purpleReflections,
    brightness: settings.appearance === 'amoled' ? 60 : 100
  });
}

/**
 * Initializes the Settings modal and connects event listeners
 */
export function initSettings() {
  try {
    loadSavedSettings();
    applySettings(currentSettings);

    const setupListeners = () => {
      const settingsButton = document.getElementById('settings-button');
      const settingsPanel = document.getElementById('settings-panel');
      const settingsClose = document.getElementById('settings-close');
      const settingsBackdrop = document.getElementById('settings-backdrop');
      const resetBtn = document.getElementById('settings-reset-btn');
      const closeTabBtn = document.getElementById('close-tab-btn');

      if (!settingsPanel) return;

      const openModal = () => {
        syncControlsWithSettings();
        settingsPanel.style.display = 'block';
        if (settingsBackdrop) settingsBackdrop.style.display = 'block';
        settingsPanel.setAttribute('aria-hidden', 'false');
        settingsClose?.focus();
        document.body.style.overflow = 'hidden';
      };

      const closeModal = () => {
        settingsPanel.style.display = 'none';
        if (settingsBackdrop) settingsBackdrop.style.display = 'none';
        settingsPanel.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      };

      // Open buttons
      document.querySelectorAll('[data-action="open-settings"]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          openModal();
        });
      });

      if (settingsClose) settingsClose.addEventListener('click', closeModal);
      if (settingsBackdrop) settingsBackdrop.addEventListener('click', closeModal);

      // Close modal on Escape key
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && settingsPanel.style.display === 'block') {
          closeModal();
        }
      });

      // SECTION 12: Close Tab Button Handler
      if (closeTabBtn) {
        closeTabBtn.addEventListener('click', () => {
          try {
            window.close();
            // If window.close() didn't close (common in modern browsers for top-level tabs not opened by script):
            setTimeout(() => {
              showToastNotice("Your browser prevented this tab from being closed. Use the browser's close-tab control.");
            }, 300);
          } catch (e) {
            showToastNotice("Your browser prevented this tab from being closed. Use the browser's close-tab control.");
          }
        });
      }

      // Sync form controls
      function syncControlsWithSettings() {
        // Appearance radio buttons
        document.querySelectorAll('input[name="appearance-preset"]').forEach(radio => {
          radio.checked = radio.value === currentSettings.appearance;
        });

        // Background Effects switches
        const rainSwitch = document.getElementById('set-rain-switch') || document.getElementById('set-stars-switch');
        if (rainSwitch) rainSwitch.checked = currentSettings.rainAnimation;

        const dropletsSwitch = document.getElementById('set-droplets-switch') || document.getElementById('set-particles-switch');
        if (dropletsSwitch) dropletsSwitch.checked = currentSettings.waterDroplets;

        const glowSwitch = document.getElementById('set-glow-switch');
        if (glowSwitch) glowSwitch.checked = currentSettings.purpleReflections;

        // Interface switches
        const compactSwitch = document.getElementById('set-compact-switch');
        if (compactSwitch) compactSwitch.checked = currentSettings.compactMode;

        const animSwitch = document.getElementById('set-anim-switch');
        if (animSwitch) animSwitch.checked = currentSettings.animations;

        const lowPowerSwitch = document.getElementById('set-lowpower-switch');
        if (lowPowerSwitch) lowPowerSwitch.checked = currentSettings.lowPowerMode;

        // Personalization
        const nameInput = document.getElementById('set-display-name');
        if (nameInput) nameInput.value = currentSettings.displayName || '';

        const intensitySelect = document.getElementById('set-accent-intensity');
        if (intensitySelect) intensitySelect.value = currentSettings.accentIntensity || 'vivid';

        // Accent swatches
        document.querySelectorAll('.theme-swatch').forEach(swatch => {
          const color = swatch.getAttribute('data-color');
          swatch.classList.toggle('active', color === currentSettings.accentColor);
        });
      }

      // Event listeners on settings controls
      // 1. Appearance preset
      document.querySelectorAll('input[name="appearance-preset"]').forEach(radio => {
        radio.addEventListener('change', () => {
          if (radio.checked) {
            currentSettings.appearance = radio.value;
            saveSettings(currentSettings);
            applySettings(currentSettings);
          }
        });
      });

      // 2. Background effects
      const rainSwitch = document.getElementById('set-rain-switch') || document.getElementById('set-stars-switch');
      if (rainSwitch) {
        rainSwitch.addEventListener('change', () => {
          currentSettings.rainAnimation = rainSwitch.checked;
          currentSettings.animatedStars = rainSwitch.checked;
          saveSettings(currentSettings);
          applySettings(currentSettings);
        });
      }

      const dropletsSwitch = document.getElementById('set-droplets-switch') || document.getElementById('set-particles-switch');
      if (dropletsSwitch) {
        dropletsSwitch.addEventListener('change', () => {
          currentSettings.waterDroplets = dropletsSwitch.checked;
          currentSettings.particles = dropletsSwitch.checked;
          saveSettings(currentSettings);
          applySettings(currentSettings);
        });
      }

      const glowSwitch = document.getElementById('set-glow-switch');
      if (glowSwitch) {
        glowSwitch.addEventListener('change', () => {
          currentSettings.purpleReflections = glowSwitch.checked;
          currentSettings.glowEffects = glowSwitch.checked;
          saveSettings(currentSettings);
          applySettings(currentSettings);
        });
      }

      // 3. Interface switches
      const compactSwitch = document.getElementById('set-compact-switch');
      if (compactSwitch) {
        compactSwitch.addEventListener('change', () => {
          currentSettings.compactMode = compactSwitch.checked;
          saveSettings(currentSettings);
          applySettings(currentSettings);
        });
      }

      const animSwitch = document.getElementById('set-anim-switch');
      if (animSwitch) {
        animSwitch.addEventListener('change', () => {
          currentSettings.animations = animSwitch.checked;
          saveSettings(currentSettings);
          applySettings(currentSettings);
        });
      }

      const lowPowerSwitch = document.getElementById('set-lowpower-switch');
      if (lowPowerSwitch) {
        lowPowerSwitch.addEventListener('change', () => {
          currentSettings.lowPowerMode = lowPowerSwitch.checked;
          saveSettings(currentSettings);
          applySettings(currentSettings);
        });
      }

      // 4. Personalization
      const nameInput = document.getElementById('set-display-name');
      if (nameInput) {
        nameInput.addEventListener('input', () => {
          currentSettings.displayName = nameInput.value.trim() || 'Player';
          saveSettings(currentSettings);
          applySettings(currentSettings);
        });
      }

      const intensitySelect = document.getElementById('set-accent-intensity');
      if (intensitySelect) {
        intensitySelect.addEventListener('change', () => {
          currentSettings.accentIntensity = intensitySelect.value;
          saveSettings(currentSettings);
          applySettings(currentSettings);
        });
      }

      // Theme accent swatches
      document.querySelectorAll('.theme-swatch').forEach(swatch => {
        swatch.addEventListener('click', () => {
          const color = swatch.getAttribute('data-color');
          if (color) {
            currentSettings.accentColor = color;
            document.querySelectorAll('.theme-swatch').forEach(s => s.classList.remove('active'));
            swatch.classList.add('active');
            saveSettings(currentSettings);
            applySettings(currentSettings);
          }
        });
      });

      // 5. RESET SETTINGS BUTTON
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          currentSettings = { ...DEFAULT_SETTINGS };
          saveSettings(currentSettings);
          applySettings(currentSettings);
          syncControlsWithSettings();
          showToastNotice('Settings reset to default values.');
        });
      }
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', setupListeners);
    } else {
      setupListeners();
    }

  } catch (err) {
    console.error('Error initializing settings:', err);
  }
}

/**
 * Sleek toast notification helper
 */
export function showToastNotice(message) {
  let toast = document.getElementById('akwasi-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'akwasi-toast';
    toast.className = 'akwasi-toast-notice';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('toast-show');

  setTimeout(() => {
    toast.classList.remove('toast-show');
  }, 3800);
}
