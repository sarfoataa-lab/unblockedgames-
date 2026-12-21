/**
 * Akwasi Unblocked Games - Modern Futuristic Luxury Galaxy Background Engine
 * 
 * Aesthetic:
 * - Deep dark background with strong contrast and pristine sharpness
 * - Subtle glowing gradients in soft blue (#38bdf8, #60a5fa) & purple (#a855f7, #c084fc)
 * - Cinematic anamorphic light streaks with smooth floating atmospheric sweep
 * - Soft edge luminescence / vignette framing the composition
 * - Faint, elegant multi-depth crystalline stars with gentle twinkling
 * - Floating cosmic dust motes with soft halos
 * - Fully configurable via Settings Panel (presets, animation, particles, brightness, blur)
 */

let bgConfig = {
  preset: 'galaxy',
  animationEnabled: true,
  particlesEnabled: true,
  brightness: 100,
  blur: 0,
  customUrl: ''
};

let ctx = null;
let canvas = null;
let width = 0;
let height = 0;
let animationFrameId = null;
let customImageObj = null;
let customImageLoaded = false;

// Smooth parallax tracking
let mouseX = 0;
let mouseY = 0;
let targetParallaxX = 0;
let targetParallaxY = 0;
let currentParallaxX = 0;
let currentParallaxY = 0;

// Celestial and atmospheric collections
const stars = [];
const particles = [];
const lightStreaks = [];

const STAR_COUNT = 160;       // Carefully tuned for high-end elegance without clutter
const PARTICLE_COUNT = 28;   // Soft luminous ambient motes
const STREAK_COUNT = 3;      // Cinematic subtle light streaks

// Elegant star palette: diamond white, ice blue, faint violet, soft cyan
const STAR_PALETTE = [
  '#ffffff',
  '#f0f9ff',
  '#e0f2fe',
  '#ede9fe',
  '#f5d0fe',
  '#cffafe'
];

let clock = 0;

/**
 * Initializes the stars, particles, and cinematic light streaks
 */
function createAtmosphere() {
  stars.length = 0;
  for (let i = 0; i < STAR_COUNT; i++) {
    // 3 distinct depth planes: far (0), mid (1), near (2)
    const depthTier = Math.random() < 0.65 ? 0 : (Math.random() < 0.88 ? 1 : 2);
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      baseRadius: depthTier === 0 ? (Math.random() * 0.7 + 0.35) : (depthTier === 1 ? (Math.random() * 1.1 + 0.6) : (Math.random() * 1.6 + 0.9)),
      depth: depthTier + 1,
      alpha: Math.random() * 0.55 + 0.2,
      twinkleSpeed: Math.random() * 0.02 + 0.008,
      twinkleOffset: Math.random() * Math.PI * 2,
      color: STAR_PALETTE[Math.floor(Math.random() * STAR_PALETTE.length)],
      hasGlint: depthTier === 2 && Math.random() < 0.35
    });
  }

  particles.length = 0;
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.8 + 0.8,
      haloRadius: Math.random() * 18 + 10,
      alpha: Math.random() * 0.35 + 0.12,
      vx: (Math.random() - 0.5) * 0.18,
      vy: -Math.random() * 0.22 - 0.05, // Slow upward atmospheric drift
      isPurple: Math.random() > 0.52
    });
  }

  lightStreaks.length = 0;
  for (let i = 0; i < STREAK_COUNT; i++) {
    lightStreaks.push({
      yFactor: 0.18 + i * 0.32,
      angle: (-14 + i * 8) * (Math.PI / 180),
      speed: 0.0003 + i * 0.0002,
      thickness: Math.random() * 120 + 80,
      phase: i * (Math.PI / 1.5),
      intensity: 0.055 + i * 0.015,
      isCyan: i % 2 === 0
    });
  }
}

function handleResize() {
  if (!canvas) return;
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
  createAtmosphere();
  if (!bgConfig.animationEnabled) {
    renderFrame();
  }
}

/**
 * Draws cinematic atmospheric nebulae with subtle blue and purple lighting
 */
function drawCinematicGradients(totalOffsetX, totalOffsetY) {
  if (!ctx) return;

  const isGalaxy = bgConfig.preset === 'galaxy';
  const isAurora = bgConfig.preset === 'aurora';

  if (!isGalaxy && !isAurora) return;

  // 1. Primary Soft Blue Luminous Aura (Top-Left quadrant drifting gently)
  const blueDriftX = totalOffsetX * 0.3 + (bgConfig.animationEnabled ? Math.sin(clock * 0.35) * 45 : 0);
  const blueDriftY = totalOffsetY * 0.3 + (bgConfig.animationEnabled ? Math.cos(clock * 0.28) * 35 : 0);
  const blueX = width * 0.24 + blueDriftX;
  const blueY = height * 0.28 + blueDriftY;
  const blueRadius = Math.max(width, height) * 0.55;

  const blueGlow = ctx.createRadialGradient(blueX, blueY, 20, blueX, blueY, blueRadius);
  blueGlow.addColorStop(0, 'rgba(56, 189, 248, 0.09)');
  blueGlow.addColorStop(0.35, 'rgba(14, 165, 233, 0.05)');
  blueGlow.addColorStop(0.7, 'rgba(99, 102, 241, 0.02)');
  blueGlow.addColorStop(1, 'rgba(2, 4, 10, 0)');
  ctx.fillStyle = blueGlow;
  ctx.fillRect(0, 0, width, height);

  // 2. Secondary Soft Purple Luminous Aura (Bottom-Right quadrant drifting gracefully)
  const purpleDriftX = totalOffsetX * 0.25 + (bgConfig.animationEnabled ? Math.cos(clock * 0.32) * 40 : 0);
  const purpleDriftY = totalOffsetY * 0.25 + (bgConfig.animationEnabled ? Math.sin(clock * 0.38) * 30 : 0);
  const purpleX = width * 0.78 + purpleDriftX;
  const purpleY = height * 0.68 + purpleDriftY;
  const purpleRadius = Math.max(width, height) * 0.6;

  const purpleGlow = ctx.createRadialGradient(purpleX, purpleY, 30, purpleX, purpleY, purpleRadius);
  purpleGlow.addColorStop(0, 'rgba(168, 85, 247, 0.085)');
  purpleGlow.addColorStop(0.4, 'rgba(139, 92, 246, 0.045)');
  purpleGlow.addColorStop(0.75, 'rgba(217, 70, 239, 0.015)');
  purpleGlow.addColorStop(1, 'rgba(2, 4, 10, 0)');
  ctx.fillStyle = purpleGlow;
  ctx.fillRect(0, 0, width, height);

  // 3. Central Ambient Deep Space Atmosphere (Soft indigo connection)
  const midX = width * 0.5 + totalOffsetX * 0.15;
  const midY = height * 0.45 + totalOffsetY * 0.15;
  const midRadius = Math.max(width, height) * 0.45;

  const midGlow = ctx.createRadialGradient(midX, midY, 10, midX, midY, midRadius);
  midGlow.addColorStop(0, 'rgba(79, 70, 229, 0.04)');
  midGlow.addColorStop(0.5, 'rgba(6, 182, 212, 0.02)');
  midGlow.addColorStop(1, 'rgba(2, 4, 10, 0)');
  ctx.fillStyle = midGlow;
  ctx.fillRect(0, 0, width, height);
}

/**
 * Draws subtle cinematic light streaks (anamorphic flares)
 * Gives a high-end futuristic studio / gaming creator aesthetic
 */
function drawCinematicLightStreaks(totalOffsetX, totalOffsetY) {
  if (!ctx || bgConfig.preset === 'deep-space') return;

  for (let i = 0; i < lightStreaks.length; i++) {
    const s = lightStreaks[i];
    const wave = Math.sin(clock * 0.4 + s.phase);
    const currentIntensity = s.intensity * (1 + wave * 0.35);

    ctx.save();
    const streakY = height * s.yFactor + totalOffsetY * 0.2 + (bgConfig.animationEnabled ? Math.sin(clock * 0.2 + i) * 20 : 0);
    ctx.translate(width * 0.5 + totalOffsetX * 0.1, streakY);
    ctx.rotate(s.angle);

    const halfW = width * 0.9;
    const halfH = s.thickness;

    const streakGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, halfW);
    const colorRGB = s.isCyan ? '56, 189, 248' : '168, 85, 247';
    streakGrad.addColorStop(0, `rgba(${colorRGB}, ${currentIntensity})`);
    streakGrad.addColorStop(0.3, `rgba(${colorRGB}, ${currentIntensity * 0.5})`);
    streakGrad.addColorStop(0.7, `rgba(${colorRGB}, ${currentIntensity * 0.15})`);
    streakGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = streakGrad;
    ctx.scale(1.8, 0.18); // Anamorphic flat stretch
    ctx.beginPath();
    ctx.arc(0, 0, halfW, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

/**
 * Draws soft glow around the viewport edges (perimeter luminescence & cinematic vignette)
 * Sharpens contrast at the center while framing the screen with luxury ambient light
 */
function drawEdgeLuminescence() {
  if (!ctx) return;

  // 1. Top Edge Ambient Glow (Soft Cyan-Blue)
  const topGrad = ctx.createLinearGradient(0, 0, 0, Math.min(height * 0.22, 180));
  topGrad.addColorStop(0, 'rgba(56, 189, 248, 0.075)');
  topGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.02)');
  topGrad.addColorStop(1, 'rgba(2, 4, 10, 0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, width, Math.min(height * 0.22, 180));

  // 2. Bottom Edge Ambient Glow (Soft Violet-Purple)
  const bottomH = Math.min(height * 0.25, 220);
  const bottomGrad = ctx.createLinearGradient(0, height, 0, height - bottomH);
  bottomGrad.addColorStop(0, 'rgba(168, 85, 247, 0.08)');
  bottomGrad.addColorStop(0.5, 'rgba(139, 92, 246, 0.025)');
  bottomGrad.addColorStop(1, 'rgba(2, 4, 10, 0)');
  ctx.fillStyle = bottomGrad;
  ctx.fillRect(0, height - bottomH, width, bottomH);

  // 3. Peripheral Vignette (Subtle darkening of absolute perimeter to focus center subject)
  const cornerRadius = Math.max(width, height) * 0.72;
  const vignette = ctx.createRadialGradient(width * 0.5, height * 0.5, cornerRadius * 0.45, width * 0.5, height * 0.5, cornerRadius);
  vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vignette.addColorStop(0.8, 'rgba(2, 4, 10, 0.35)');
  vignette.addColorStop(1, 'rgba(2, 4, 10, 0.75)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
}

/**
 * Main render loop
 */
function renderFrame() {
  if (!ctx) return;

  if (bgConfig.animationEnabled) {
    clock += 0.007;
    currentParallaxX += (targetParallaxX - currentParallaxX) * 0.045;
    currentParallaxY += (targetParallaxY - currentParallaxY) * 0.045;
  }

  const autoDriftX = bgConfig.animationEnabled ? Math.sin(clock * 0.35) * 8 : 0;
  const autoDriftY = bgConfig.animationEnabled ? Math.cos(clock * 0.28) * 6 : 0;
  const totalOffsetX = currentParallaxX + autoDriftX;
  const totalOffsetY = currentParallaxY + autoDriftY;

  ctx.clearRect(0, 0, width, height);

  // 1. Base Dark Gradient
  if (bgConfig.preset === 'custom' && customImageObj && customImageLoaded) {
    try {
      ctx.drawImage(customImageObj, 0, 0, width, height);
      ctx.fillStyle = 'rgba(2, 4, 10, 0.75)';
      ctx.fillRect(0, 0, width, height);
    } catch {
      // fallback
    }
  } else {
    const baseGrad = ctx.createLinearGradient(0, 0, 0, height);
    if (bgConfig.preset === 'deep-space') {
      baseGrad.addColorStop(0, '#020307');
      baseGrad.addColorStop(0.5, '#03050e');
      baseGrad.addColorStop(1, '#010205');
    } else if (bgConfig.preset === 'dark-gradient') {
      baseGrad.addColorStop(0, '#030611');
      baseGrad.addColorStop(0.5, '#070b1a');
      baseGrad.addColorStop(1, '#02040a');
    } else if (bgConfig.preset === 'aurora') {
      baseGrad.addColorStop(0, '#030510');
      baseGrad.addColorStop(0.4, '#05091c');
      baseGrad.addColorStop(0.8, '#09081e');
      baseGrad.addColorStop(1, '#03040c');
    } else {
      // Default: 'galaxy' - Deep modern futuristic cosmic canvas
      baseGrad.addColorStop(0, '#020409');
      baseGrad.addColorStop(0.4, '#040715');
      baseGrad.addColorStop(0.75, '#06091c');
      baseGrad.addColorStop(1, '#02040a');
    }
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, width, height);
  }

  // 2. Atmospheric Nebulae (Subtle soft blue & purple lighting)
  drawCinematicGradients(totalOffsetX, totalOffsetY);

  // 3. Cinematic Anamorphic Light Streaks
  drawCinematicLightStreaks(totalOffsetX, totalOffsetY);

  // 4. Crystalline Multi-Depth Faint Stars
  for (let i = 0; i < stars.length; i++) {
    const star = stars[i];
    const parallaxFactor = star.depth * 0.35;
    let sx = star.x + totalOffsetX * parallaxFactor;
    let sy = star.y + totalOffsetY * parallaxFactor;

    // Wrap-around viewport edges
    if (sx < -10) sx += width + 20;
    if (sx > width + 10) sx -= width + 20;
    if (sy < -10) sy += height + 20;
    if (sy > height + 10) sy -= height + 20;

    const twinkle = bgConfig.animationEnabled
      ? Math.sin(clock * star.twinkleSpeed * 120 + star.twinkleOffset)
      : 0;
    const alpha = Math.max(0.12, Math.min(0.85, star.alpha + twinkle * 0.28));
    const r = star.baseRadius * (1 + twinkle * 0.12);

    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fillStyle = star.color;
    ctx.globalAlpha = alpha;
    ctx.fill();

    // Delicate star glints on bright near-field stars
    if (star.hasGlint && alpha > 0.65) {
      ctx.lineWidth = 0.65;
      ctx.strokeStyle = star.color;
      ctx.globalAlpha = alpha * 0.45;
      const spike = r * 3.2;
      ctx.beginPath();
      ctx.moveTo(sx - spike, sy);
      ctx.lineTo(sx + spike, sy);
      ctx.moveTo(sx, sy - spike);
      ctx.lineTo(sx, sy + spike);
      ctx.stroke();
    }
  }

  // 5. Floating Cosmic Dust Motes (if enabled)
  if (bgConfig.particlesEnabled) {
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (bgConfig.animationEnabled) {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;
      }

      const px = p.x + totalOffsetX * 0.6;
      const py = p.y + totalOffsetY * 0.6;

      const pWave = bgConfig.animationEnabled ? Math.sin(clock * 1.8 + i) * 0.15 : 0;
      const currentAlpha = Math.max(0.08, Math.min(0.65, p.alpha + pWave));

      // Outer soft halo
      const halo = ctx.createRadialGradient(px, py, 0, px, py, p.haloRadius);
      const colorPrefix = p.isPurple ? '168, 85, 247' : '56, 189, 248';
      halo.addColorStop(0, `rgba(${colorPrefix}, ${currentAlpha * 0.45})`);
      halo.addColorStop(0.5, `rgba(${colorPrefix}, ${currentAlpha * 0.15})`);
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.globalAlpha = 1.0;
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(px, py, p.haloRadius, 0, Math.PI * 2);
      ctx.fill();

      // Sharp central particle
      ctx.beginPath();
      ctx.arc(px, py, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.isPurple ? '#e9d5ff' : '#e0f2fe';
      ctx.globalAlpha = currentAlpha;
      ctx.fill();
    }
  }

  // 6. Reset global alpha and render Edge Luminescence & Vignette
  ctx.globalAlpha = 1.0;
  drawEdgeLuminescence();

  // Next frame
  if (bgConfig.animationEnabled) {
    animationFrameId = requestAnimationFrame(renderFrame);
  }
}

/**
 * Initializes the background engine
 */
export function initBackground() {
  try {
    canvas = document.getElementById('galaxy-canvas');
    if (!canvas) {
      console.warn('Galaxy canvas element not found, using CSS cosmic fallback.');
      return;
    }

    ctx = canvas.getContext('2d');
    if (!ctx) {
      console.warn('Canvas 2D context unavailable.');
      return;
    }

    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;

    createAtmosphere();

    // Mouse movement parallax
    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      targetParallaxX = (mouseX / width - 0.5) * 32;
      targetParallaxY = (mouseY / height - 0.5) * 24;
    }, { passive: true });

    // Window resize handling
    window.addEventListener('resize', handleResize, { passive: true });

    // Start render loop
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId);
    }
    renderFrame();

  } catch (err) {
    console.error('Error initializing modern galaxy background engine:', err);
  }
}

/**
 * Dynamically updates configuration from the Settings modal
 */
export function updateBackgroundConfig(newConfig) {
  try {
    const prevAnimation = bgConfig.animationEnabled;
    bgConfig = { ...bgConfig, ...newConfig };

    // Update canvas CSS filter (Brightness & Blur)
    if (canvas) {
      const b = bgConfig.brightness ?? 100;
      const bl = bgConfig.blur ?? 0;
      canvas.style.filter = `brightness(${b}%) blur(${bl}px)`;
    }

    // Handle Custom Background URL
    if (bgConfig.preset === 'custom' && bgConfig.customUrl) {
      if (!customImageObj || customImageObj.src !== bgConfig.customUrl) {
        customImageObj = new Image();
        customImageObj.crossOrigin = 'anonymous';
        customImageObj.onload = () => {
          customImageLoaded = true;
          if (!bgConfig.animationEnabled) renderFrame();
        };
        customImageObj.onerror = () => {
          customImageLoaded = false;
        };
        customImageObj.src = bgConfig.customUrl;
      }
    } else {
      customImageLoaded = false;
    }

    // Toggle animation loop
    if (!prevAnimation && bgConfig.animationEnabled) {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      animationFrameId = requestAnimationFrame(renderFrame);
    } else if (prevAnimation && !bgConfig.animationEnabled) {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
      renderFrame();
    } else if (!bgConfig.animationEnabled) {
      renderFrame();
    }

  } catch (err) {
    console.warn('Error updating background config:', err);
  }
}
