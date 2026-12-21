/**
 * Akwasi Unblocked Games - Settings Panel Module
 * Manages user preferences with localStorage persistence:
 * - Appearance (Background preset, animation toggle, brightness, blur, particles)
 * - Theme (Accent colors: Blue, Purple, Cyan, Pink, Green, Red, and Custom color picker)
 * - Font (Inter, Poppins, Orbitron, Space Grotesk, Rajdhani)
 * - Layout (Card spacing, card size, rounded/square corners, glass effect toggle)
 * - Apply Changes and Reset to Default
 */

import { updateBackgroundConfig } from "./background.js";

const SETTINGS_STORAGE_KEY = 'akwasi_user_settings_v1';

export const DEFAULT_SETTINGS = {
  // Appearance
  bgPreset: 'galaxy',
  bgCustomUrl: '',
  bgAnimation: true,
  bgBrightness: 100,
  bgBlur: 0,
  particles: true,

  // Theme
  accentColor: '#38bdf8',
  themePreset: 'blue',

  // Font
  fontFamily: 'Orbitron',

  // Layout
  cardSpacing: 'comfortable', // 'compact' | 'comfortable'
  cardSize: 'medium',         // 'small' | 'medium' | 'large'
  cardShape: 'rounded',       // 'rounded' | 'square'
  glassEffect: true           // true | false
};

let currentSettings = { ...DEFAULT_SETTINGS };

export function loadSavedSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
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
 * Applies currentSettings to the document, typography, card layout, and background engine
 */
export function applySettings(settings) {
  const root = document.documentElement;

  // 1. Theme: Accent Color & Glows
  const accent = settings.accentColor || '#38bdf8';
  root.style.setProperty('--electric-blue', accent);
  root.style.setProperty('--cyan-bright', accent);
  root.style.setProperty('--panel-border-hover', `${accent}88`);
  root.style.setProperty('--panel-glow', `${accent}33`);
  root.style.setProperty('--electric-glow', `0 0 20px ${accent}66`);

  // 2. Font
  const font = settings.fontFamily || 'Orbitron';
  let fontCSS = `'Orbitron', sans-serif`;
  if (font === 'Inter') {
    fontCSS = `'Inter', system-ui, -apple-system, sans-serif`;
  } else if (font === 'Poppins') {
    fontCSS = `'Poppins', system-ui, -apple-system, sans-serif`;
  } else if (font === 'Space Grotesk') {
    fontCSS = `'Space Grotesk', system-ui, sans-serif`;
  } else if (font === 'Rajdhani') {
    fontCSS = `'Rajdhani', sans-serif`;
  }
  root.style.setProperty('--font-brand', fontCSS);
  root.style.setProperty('--font-heading', fontCSS);
  root.style.setProperty('--font-ui', fontCSS);

  // 3. Layout classes on container
  const appContainer = document.querySelector('.app-container');
  if (appContainer) {
    // Spacing
    appContainer.classList.toggle('spacing-compact', settings.cardSpacing === 'compact');
    appContainer.classList.toggle('spacing-comfortable', settings.cardSpacing === 'comfortable');

    // Size
    appContainer.classList.toggle('card-size-small', settings.cardSize === 'small');
    appContainer.classList.toggle('card-size-medium', settings.cardSize === 'medium');
    appContainer.classList.toggle('card-size-large', settings.cardSize === 'large');

    // Shape
    appContainer.classList.toggle('card-shape-square', settings.cardShape === 'square');
    appContainer.classList.toggle('card-shape-rounded', settings.cardShape === 'rounded');

    // Glass effect
    appContainer.classList.toggle('no-glass', !settings.glassEffect);
  }

  // 4. Background Canvas Configuration
  updateBackgroundConfig({
    preset: settings.bgPreset,
    customUrl: settings.bgCustomUrl,
    animationEnabled: settings.bgAnimation,
    particlesEnabled: settings.particles,
    brightness: settings.bgBrightness,
    blur: settings.bgBlur
  });
}

/**
 * Initializes the Settings modal and bindings
 */
export function initSettings() {
  try {
    // Load and immediately apply saved settings from localStorage
    loadSavedSettings();
    applySettings(currentSettings);

    const setupListeners = () => {
      // Find required elements
      const settingsButton = document.getElementById('settings-button');
      const settingsPanel = document.getElementById('settings-panel');
      const settingsClose = document.getElementById('settings-close');
      const settingsBackdrop = document.getElementById('settings-backdrop');

      // Make sure the Settings panel is hidden when the page first loads
      if (settingsPanel) {
        settingsPanel.classList.remove('active');
        settingsPanel.style.display = 'none';
        settingsPanel.setAttribute('aria-hidden', 'true');
      }
      if (settingsBackdrop) {
        settingsBackdrop.classList.remove('active');
        settingsBackdrop.style.display = 'none';
      }

      function openPanel() {
        if (!settingsPanel) return;
        syncFormWithState(currentSettings);
        settingsPanel.style.display = 'flex';
        void settingsPanel.offsetWidth; // force reflow for transition
        settingsPanel.classList.add('active');
        settingsPanel.setAttribute('aria-hidden', 'false');

        if (settingsBackdrop) {
          settingsBackdrop.style.display = 'block';
          void settingsBackdrop.offsetWidth;
          settingsBackdrop.classList.add('active');
        }
        document.body.style.overflow = 'hidden';
      }

      function closePanel() {
        if (!settingsPanel) return;
        settingsPanel.classList.remove('active');
        settingsPanel.style.display = 'none';
        settingsPanel.setAttribute('aria-hidden', 'true');

        if (settingsBackdrop) {
          settingsBackdrop.classList.remove('active');
          settingsBackdrop.style.display = 'none';
        }
        document.body.style.overflow = '';
      }

      // 1. Clicking settings-button must open settings-panel
      if (settingsButton) {
        settingsButton.addEventListener('click', (e) => {
          e.preventDefault();
          openPanel();
        });
      }

      // 2. Clicking settings-close must close it
      if (settingsClose) {
        settingsClose.addEventListener('click', (e) => {
          e.preventDefault();
          closePanel();
        });
      }

      // 3. Optional extra triggers (mobile nav or footer) if present
      const extraTriggers = document.querySelectorAll('[data-action="open-settings"]:not(#settings-button)');
      extraTriggers.forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          openPanel();
        });
      });

      // 4. Clicking outside the panel should close it
      if (settingsBackdrop) {
        settingsBackdrop.addEventListener('click', (e) => {
          e.preventDefault();
          closePanel();
        });
      }

      document.addEventListener('click', (e) => {
        if (!settingsPanel) return;
        const isVisible = settingsPanel.classList.contains('active') || settingsPanel.style.display === 'flex';
        if (!isVisible) return;

        const clickedInsidePanel = settingsPanel.contains(e.target);
        const clickedButton = settingsButton && settingsButton.contains(e.target);
        let clickedExtra = false;
        extraTriggers.forEach(t => {
          if (t && t.contains(e.target)) clickedExtra = true;
        });

        if (!clickedInsidePanel && !clickedButton && !clickedExtra) {
          closePanel();
        }
      });

      // 5. Pressing Escape should close it
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          if (settingsPanel && (settingsPanel.classList.contains('active') || settingsPanel.style.display === 'flex')) {
            closePanel();
          }
        }
      });

      // Wire all 10 settings controls
      bindFormControls(closePanel);
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', setupListeners);
    } else {
      setupListeners();
    }

  } catch (err) {
    console.error('Error initializing settings module:', err);
  }
}

function syncFormWithState(st) {
  // Background Preset
  const bgPresetSelect = document.getElementById('settings-bg-preset');
  if (bgPresetSelect) bgPresetSelect.value = st.bgPreset;

  const customUrlWrap = document.getElementById('settings-custom-url-wrap');
  const customUrlInput = document.getElementById('settings-custom-url');
  if (customUrlWrap) {
    customUrlWrap.style.display = st.bgPreset === 'custom' ? 'block' : 'none';
  }
  if (customUrlInput) customUrlInput.value = st.bgCustomUrl || '';

  // Animation Toggle
  const animToggle = document.getElementById('settings-bg-anim');
  if (animToggle) animToggle.checked = st.bgAnimation;

  // Particles Toggle
  const particlesToggle = document.getElementById('settings-particles');
  if (particlesToggle) particlesToggle.checked = st.particles;

  // Brightness Slider
  const brightSlider = document.getElementById('settings-brightness');
  const brightVal = document.getElementById('settings-brightness-val');
  if (brightSlider) brightSlider.value = st.bgBrightness;
  if (brightVal) brightVal.textContent = `${st.bgBrightness}%`;

  // Blur Slider
  const blurSlider = document.getElementById('settings-blur');
  const blurVal = document.getElementById('settings-blur-val');
  if (blurSlider) blurSlider.value = st.bgBlur;
  if (blurVal) blurVal.textContent = `${st.bgBlur}px`;

  // Theme Accent Swatches
  const colorSwatches = document.querySelectorAll('.theme-swatch');
  colorSwatches.forEach(swatch => {
    const val = swatch.getAttribute('data-color');
    if (val && val.toLowerCase() === (st.accentColor || '').toLowerCase()) {
      swatch.classList.add('active');
    } else {
      swatch.classList.remove('active');
    }
  });

  const customColorInput = document.getElementById('settings-custom-color');
  if (customColorInput) customColorInput.value = st.accentColor;

  // Font
  const fontSelect = document.getElementById('settings-font');
  if (fontSelect) fontSelect.value = st.fontFamily;

  // Card Spacing
  const spacingRadios = document.querySelectorAll('input[name="card-spacing"]');
  spacingRadios.forEach(r => {
    r.checked = r.value === st.cardSpacing;
  });

  // Card Size
  const sizeRadios = document.querySelectorAll('input[name="card-size"]');
  sizeRadios.forEach(r => {
    r.checked = r.value === st.cardSize;
  });

  // Card Shape
  const shapeRadios = document.querySelectorAll('input[name="card-shape"]');
  shapeRadios.forEach(r => {
    r.checked = r.value === st.cardShape;
  });

  // Glass Effect Toggle
  const glassToggle = document.getElementById('settings-glass');
  if (glassToggle) glassToggle.checked = st.glassEffect;
}

function bindFormControls(closePanelCallback) {
  function persistAndApply() {
    saveSettings(currentSettings);
    applySettings(currentSettings);
  }

  // 1. Background selection
  const bgPresetSelect = document.getElementById('settings-bg-preset');
  const customUrlWrap = document.getElementById('settings-custom-url-wrap');
  if (bgPresetSelect) {
    bgPresetSelect.addEventListener('change', (e) => {
      currentSettings.bgPreset = e.target.value;
      if (customUrlWrap) {
        customUrlWrap.style.display = e.target.value === 'custom' ? 'block' : 'none';
      }
      persistAndApply();
    });
  }

  const customUrlInput = document.getElementById('settings-custom-url');
  if (customUrlInput) {
    customUrlInput.addEventListener('input', (e) => {
      currentSettings.bgCustomUrl = e.target.value.trim();
      persistAndApply();
    });
  }

  // 2. Background animation On/Off
  const animToggle = document.getElementById('settings-bg-anim');
  if (animToggle) {
    animToggle.addEventListener('change', (e) => {
      currentSettings.bgAnimation = e.target.checked;
      persistAndApply();
    });
  }

  // 3. Background brightness
  const brightSlider = document.getElementById('settings-brightness');
  const brightVal = document.getElementById('settings-brightness-val');
  if (brightSlider) {
    brightSlider.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      if (brightVal) brightVal.textContent = `${val}%`;
      currentSettings.bgBrightness = val;
      persistAndApply();
    });
  }

  // 4. Background blur
  const blurSlider = document.getElementById('settings-blur');
  const blurVal = document.getElementById('settings-blur-val');
  if (blurSlider) {
    blurSlider.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      if (blurVal) blurVal.textContent = `${val}px`;
      currentSettings.bgBlur = val;
      persistAndApply();
    });
  }

  // 5. Particles On/Off
  const particlesToggle = document.getElementById('settings-particles');
  if (particlesToggle) {
    particlesToggle.addEventListener('change', (e) => {
      currentSettings.particles = e.target.checked;
      persistAndApply();
    });
  }

  // 6. Accent color (swatches & custom color picker)
  const colorSwatches = document.querySelectorAll('.theme-swatch');
  const customColorInput = document.getElementById('settings-custom-color');
  colorSwatches.forEach(swatch => {
    swatch.addEventListener('click', () => {
      colorSwatches.forEach(s => s.classList.remove('active'));
      swatch.classList.add('active');
      const color = swatch.getAttribute('data-color');
      if (color) {
        if (customColorInput) customColorInput.value = color;
        currentSettings.accentColor = color;
        persistAndApply();
      }
    });
  });

  if (customColorInput) {
    customColorInput.addEventListener('input', (e) => {
      colorSwatches.forEach(s => s.classList.remove('active'));
      currentSettings.accentColor = e.target.value;
      persistAndApply();
    });
  }

  // 7. Font selection
  const fontSelect = document.getElementById('settings-font');
  if (fontSelect) {
    fontSelect.addEventListener('change', (e) => {
      currentSettings.fontFamily = e.target.value;
      persistAndApply();
    });
  }

  // 8. Card size
  const sizeRadios = document.querySelectorAll('input[name="card-size"]');
  sizeRadios.forEach(r => {
    r.addEventListener('change', (e) => {
      if (e.target.checked) {
        currentSettings.cardSize = e.target.value;
        persistAndApply();
      }
    });
  });

  // 9. Card spacing
  const spacingRadios = document.querySelectorAll('input[name="card-spacing"]');
  spacingRadios.forEach(r => {
    r.addEventListener('change', (e) => {
      if (e.target.checked) {
        currentSettings.cardSpacing = e.target.value;
        persistAndApply();
      }
    });
  });

  // 10. Glass effect
  const glassToggle = document.getElementById('settings-glass');
  if (glassToggle) {
    glassToggle.addEventListener('change', (e) => {
      currentSettings.glassEffect = e.target.checked;
      persistAndApply();
    });
  }

  // Apply Changes Button
  const applyBtn = document.getElementById('settings-apply-btn');
  if (applyBtn) {
    applyBtn.addEventListener('click', () => {
      persistAndApply();
      showToast('Settings applied and saved!');
      setTimeout(() => {
        if (closePanelCallback) closePanelCallback();
      }, 300);
    });
  }

  // Reset to Default Button
  const resetBtn = document.getElementById('settings-reset-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      currentSettings = { ...DEFAULT_SETTINGS };
      persistAndApply();
      syncFormWithState(currentSettings);
      showToast('Reset to default settings!');
    });
  }
}

function showToast(msg) {
  let toast = document.getElementById('settings-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'settings-toast';
    toast.className = 'settings-toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('visible');
  setTimeout(() => {
    toast.classList.remove('visible');
  }, 2200);
}
