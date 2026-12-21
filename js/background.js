/**
 * Akwasi Unblocked Games - Realistic Nighttime City & Rain Simulation Engine
 * 
 * Visual Architecture:
 * - Photorealistic rainy nighttime metropolis atmosphere
 * - Dynamic realistic rain streaks falling at a gentle wind angle
 * - Realistic water droplets and condensation on a foreground glass window pane
 * - Stick-slip trickling water streams trailing down the glass
 * - Wet asphalt street puddle reflections with deep purple, violet, and soft magenta city lighting
 * - Occasional architectural water drips from high edges
 * - Soft distant bokeh light shimmer and atmospheric fog drift
 * - Designed for optimal 60fps performance and Chromebook efficiency
 * - Fully respects prefers-reduced-motion
 */

let cityConfig = {
  preset: 'city_purple', // 'city_purple' | 'dark_violet' | 'amoled_black'
  animationEnabled: true,
  rainIntensity: 'medium', // 'light' | 'medium' | 'heavy'
  dropletsEnabled: true,
  lightingGlowEnabled: true,
  brightness: 100
};

let canvas = null;
let ctx = null;
let width = 0;
let height = 0;
let animationFrameId = null;
let clock = 0;
let lastTime = 0;
let prefersReducedMotion = false;

// Collections for multi-layered physics simulation
const rainStreaks = [];
const glassDroplets = [];
const waterTrails = [];
const puddles = [];
const distantLights = [];

const MAX_STREAKS = 120;
const MAX_DROPLETS = 48;
const MAX_TRAILS = 4;

/**
 * Checks for reduced motion system preference
 */
function checkReducedMotion() {
  try {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    prefersReducedMotion = mq.matches;
    mq.addEventListener('change', (e) => {
      prefersReducedMotion = e.matches;
      if (prefersReducedMotion && animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
        renderStaticScene();
      } else if (!prefersReducedMotion && !animationFrameId) {
        startAnimation();
      }
    });
  } catch (e) {
    prefersReducedMotion = false;
  }
}

/**
 * Initializes rain streaks with varying depth, velocity, and slight wind inclination
 */
function initRain() {
  rainStreaks.length = 0;
  for (let i = 0; i < MAX_STREAKS; i++) {
    // 3 depth tiers: 0=distant fine rain, 1=midground, 2=foreground faster streaks
    const depthTier = Math.random() < 0.6 ? 0 : (Math.random() < 0.88 ? 1 : 2);
    const speed = depthTier === 0 ? (12 + Math.random() * 8) : (depthTier === 1 ? (20 + Math.random() * 10) : (28 + Math.random() * 14));
    const length = depthTier === 0 ? (14 + Math.random() * 10) : (depthTier === 1 ? (24 + Math.random() * 16) : (38 + Math.random() * 24));
    const thickness = depthTier === 0 ? 0.75 : (depthTier === 1 ? 1.2 : 1.8);
    const alpha = depthTier === 0 ? (0.12 + Math.random() * 0.12) : (depthTier === 1 ? (0.2 + Math.random() * 0.18) : (0.35 + Math.random() * 0.25));

    rainStreaks.push({
      x: Math.random() * (width + 200) - 100,
      y: Math.random() * height,
      speed: speed,
      length: length,
      thickness: thickness,
      depth: depthTier,
      alpha: alpha,
      // Slight slant to the left (wind effect)
      angle: 0.14 + (Math.random() - 0.5) * 0.04
    });
  }
}

/**
 * Initializes water droplets on the glass pane.
 * We bias droplet distribution toward the left, right, and top/bottom perimeters
 * so the center where games, search, and cards sit remains crisp and readable.
 */
function initGlassDroplets() {
  glassDroplets.length = 0;
  
  for (let i = 0; i < MAX_DROPLETS; i++) {
    let x, y;
    
    // 80% of droplets stay within the 22% edges of screen for readability
    if (Math.random() < 0.82) {
      if (Math.random() < 0.5) {
        // Left or right perimeter
        x = Math.random() < 0.5 ? Math.random() * (width * 0.22) : width - Math.random() * (width * 0.22);
        y = Math.random() * height;
      } else {
        // Top or bottom perimeter
        x = Math.random() * width;
        y = Math.random() < 0.4 ? Math.random() * (height * 0.18) : height - Math.random() * (height * 0.2);
      }
    } else {
      // Sparsely distributed in the middle, very small
      x = width * 0.2 + Math.random() * (width * 0.6);
      y = height * 0.2 + Math.random() * (height * 0.6);
    }

    const radius = Math.random() < 0.7 ? (Math.random() * 2.5 + 1.2) : (Math.random() * 4.5 + 2.8);

    glassDroplets.push({
      x: x,
      y: y,
      radius: radius,
      aspect: 0.85 + Math.random() * 0.3, // Slightly teardrop or oval shape
      alpha: 0.5 + Math.random() * 0.4,
      shimmerOffset: Math.random() * Math.PI * 2
    });
  }
}

/**
 * Initializes trickling water trails that slide down slowly on the glass pane
 */
function initWaterTrails() {
  waterTrails.length = 0;
  for (let i = 0; i < MAX_TRAILS; i++) {
    // Trails positioned along the sides so they don't obscure the center
    const x = i % 2 === 0 
      ? Math.random() * (width * 0.2) + 20 
      : width - (Math.random() * (width * 0.2) + 20);
    
    waterTrails.push({
      x: x,
      y: Math.random() * (height * 0.5),
      speed: 0.8 + Math.random() * 1.6,
      currentLength: 0,
      maxLength: 120 + Math.random() * 180,
      radius: 2.2 + Math.random() * 1.8,
      wiggle: Math.random() * 20,
      points: [],
      stickTimer: Math.random() * 60
    });
  }
}

/**
 * Initializes puddles on the ground reflecting purple and warm city lights
 */
function initPuddles() {
  puddles.length = 0;
  const puddleCount = 6;
  const groundY = height * 0.84;

  for (let i = 0; i < puddleCount; i++) {
    puddles.push({
      x: (width / puddleCount) * (i + 0.5) + (Math.random() - 0.5) * (width / puddleCount * 0.6),
      y: groundY + Math.random() * (height - groundY - 20),
      radiusX: 40 + Math.random() * 90,
      radiusY: 5 + Math.random() * 12,
      color: i % 2 === 0 ? 'rgba(168, 85, 247, 0.18)' : (i % 3 === 0 ? 'rgba(232, 121, 249, 0.15)' : 'rgba(251, 191, 36, 0.1)'),
      rippleProgress: Math.random(),
      rippleSpeed: 0.008 + Math.random() * 0.012
    });
  }
}

/**
 * Initializes subtle distant city light blooms that breathe gently
 */
function initDistantLights() {
  distantLights.length = 0;
  const count = 12;
  for (let i = 0; i < count; i++) {
    distantLights.push({
      x: Math.random() * width,
      y: height * 0.35 + Math.random() * (height * 0.35),
      radius: 18 + Math.random() * 32,
      color: Math.random() < 0.7 ? '168, 85, 247' : (Math.random() < 0.85 ? '217, 70, 239' : '254, 240, 138'), // mostly purple/magenta with tiny warm white
      baseAlpha: 0.06 + Math.random() * 0.08,
      pulseSpeed: 0.6 + Math.random() * 1.2,
      pulseOffset: Math.random() * Math.PI * 2
    });
  }
}

function handleResize() {
  if (!canvas) return;
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;

  initRain();
  initGlassDroplets();
  initWaterTrails();
  initPuddles();
  initDistantLights();

  if (prefersReducedMotion || !cityConfig.animationEnabled) {
    renderStaticScene();
  }
}

/**
 * Renders wet pavement specular highlights and purple reflections in the lower screen
 */
function drawPuddleReflections() {
  if (!ctx) return;
  const groundY = height * 0.82;

  // Wet asphalt sheen gradient
  const asphaltGrad = ctx.createLinearGradient(0, groundY, 0, height);
  asphaltGrad.addColorStop(0, 'rgba(12, 6, 22, 0)');
  asphaltGrad.addColorStop(0.3, 'rgba(18, 8, 34, 0.45)');
  asphaltGrad.addColorStop(0.7, 'rgba(26, 12, 46, 0.65)');
  asphaltGrad.addColorStop(1, 'rgba(8, 4, 16, 0.9)');

  ctx.fillStyle = asphaltGrad;
  ctx.fillRect(0, groundY, width, height - groundY);

  // Soft purple and magenta reflection pools
  for (let i = 0; i < puddles.length; i++) {
    const p = puddles[i];
    ctx.save();
    
    // Vertical reflection stretch
    const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radiusX);
    grad.addColorStop(0, p.color);
    grad.addColorStop(0.5, p.color.replace(/[\d\.]+\)$/, '0.08)'));
    grad.addColorStop(1, 'transparent');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.radiusX, p.radiusY, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle water ripple ring
    if (cityConfig.animationEnabled && !prefersReducedMotion) {
      p.rippleProgress += p.rippleSpeed;
      if (p.rippleProgress > 1) p.rippleProgress = 0;

      const rippleR = p.radiusX * p.rippleProgress * 0.8;
      const rippleAlpha = (1 - p.rippleProgress) * 0.22;
      ctx.strokeStyle = `rgba(232, 121, 249, ${rippleAlpha})`;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, rippleR, rippleR * (p.radiusY / p.radiusX), 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

/**
 * Draws soft distant atmospheric city lights and violet fog bloom
 */
function drawAtmosphericFogAndLights() {
  if (!ctx || !cityConfig.lightingGlowEnabled) return;

  // 1. Distant building lights / bokeh bloom
  for (let i = 0; i < distantLights.length; i++) {
    const l = distantLights[i];
    const pulse = Math.sin(clock * l.pulseSpeed + l.pulseOffset) * 0.03;
    const alpha = Math.max(0.02, l.baseAlpha + pulse);

    const glow = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.radius);
    glow.addColorStop(0, `rgba(${l.color}, ${alpha})`);
    glow.addColorStop(0.5, `rgba(${l.color}, ${alpha * 0.4})`);
    glow.addColorStop(1, 'transparent');

    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(l.x, l.y, l.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. City rooftop purple crown glow (upper center)
  const roofGlow = ctx.createRadialGradient(width * 0.5, height * 0.18, 30, width * 0.5, height * 0.18, Math.max(width, height) * 0.45);
  roofGlow.addColorStop(0, 'rgba(168, 85, 247, 0.06)');
  roofGlow.addColorStop(0.5, 'rgba(126, 34, 206, 0.025)');
  roofGlow.addColorStop(1, 'transparent');

  ctx.fillStyle = roofGlow;
  ctx.fillRect(0, 0, width, height * 0.6);
}

/**
 * Draws thin realistic rain streaks with motion blur
 */
function drawRainStreaks() {
  if (!ctx) return;
  const shouldAnimate = cityConfig.animationEnabled && !prefersReducedMotion;

  ctx.save();
  ctx.lineCap = 'round';

  for (let i = 0; i < rainStreaks.length; i++) {
    const r = rainStreaks[i];

    if (shouldAnimate) {
      r.y += r.speed;
      r.x -= r.speed * r.angle; // slight wind push to left

      // Recycle streak to top once it hits bottom
      if (r.y > height + 40) {
        r.y = -30 - Math.random() * 50;
        r.x = Math.random() * (width + 200) - 50;
      }
    }

    // Rain streak stroke
    const dx = -r.length * r.angle;
    const dy = r.length;

    // Tint rain subtly with city purple / silver
    const strokeColor = r.depth === 2 
      ? `rgba(232, 121, 249, ${r.alpha * 0.7})` 
      : `rgba(224, 231, 255, ${r.alpha})`;

    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = r.thickness;

    ctx.beginPath();
    ctx.moveTo(r.x, r.y);
    ctx.lineTo(r.x + dx, r.y + dy);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Draws water droplets on foreground glass window pane with realistic refraction & highlights
 */
function drawGlassDroplets() {
  if (!ctx || !cityConfig.dropletsEnabled) return;

  for (let i = 0; i < glassDroplets.length; i++) {
    const d = glassDroplets[i];
    const rx = d.radius;
    const ry = d.radius * d.aspect;

    ctx.save();

    // 1. Soft droplet drop shadow (depth on glass)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.beginPath();
    ctx.ellipse(d.x + 0.8, d.y + 1.2, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Translucent droplet body with subtle purple-tinted refraction
    const bodyGrad = ctx.createRadialGradient(
      d.x - rx * 0.3, d.y - ry * 0.3, rx * 0.1,
      d.x, d.y, rx
    );
    bodyGrad.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
    bodyGrad.addColorStop(0.4, 'rgba(224, 231, 255, 0.15)');
    bodyGrad.addColorStop(0.8, 'rgba(168, 85, 247, 0.28)'); // city purple refraction
    bodyGrad.addColorStop(1, 'rgba(126, 34, 206, 0.4)');

    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.ellipse(d.x, d.y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // 3. Specular highlight (top-left tiny white reflection)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.ellipse(d.x - rx * 0.35, d.y - ry * 0.35, rx * 0.32, ry * 0.25, -Math.PI / 4, 0, Math.PI * 2);
    ctx.fill();

    // 4. Subtle rim reflection on bottom right
    ctx.strokeStyle = 'rgba(232, 121, 249, 0.5)';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.arc(d.x, d.y, rx * 0.9, 0.2 * Math.PI, 0.7 * Math.PI);
    ctx.stroke();

    ctx.restore();
  }
}

/**
 * Draws water trickles running down the wet glass with trailing micro-droplets
 */
function drawWaterTrails() {
  if (!ctx || !cityConfig.dropletsEnabled) return;
  const shouldAnimate = cityConfig.animationEnabled && !prefersReducedMotion;

  ctx.save();

  for (let i = 0; i < waterTrails.length; i++) {
    const t = waterTrails[i];

    if (shouldAnimate) {
      if (t.stickTimer > 0) {
        t.stickTimer -= 1;
      } else {
        // Stick-slip trickling motion down the glass
        t.y += t.speed;
        t.points.push({ x: t.x + (Math.sin(t.y * 0.05) * 1.5), y: t.y, r: t.radius * 0.65 });

        // Cap stored trail history to prevent memory growth
        if (t.points.length > 25) {
          t.points.shift();
        }

        // Periodically pause to mimic surface tension
        if (Math.random() < 0.02) {
          t.stickTimer = 20 + Math.random() * 40;
        }

        // Reset trail once it exits bottom
        if (t.y > height + 80) {
          t.y = -20 - Math.random() * 60;
          t.x = i % 2 === 0 
            ? Math.random() * (width * 0.22) + 20 
            : width - (Math.random() * (width * 0.22) + 20);
          t.points = [];
          t.stickTimer = Math.random() * 50;
        }
      }
    }

    // Render trickling trail line
    if (t.points.length > 1) {
      ctx.strokeStyle = 'rgba(224, 231, 255, 0.22)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(t.points[0].x, t.points[0].y);
      for (let j = 1; j < t.points.length; j++) {
        ctx.lineTo(t.points[j].x, t.points[j].y);
      }
      ctx.stroke();

      // Micro residual drops along the trail
      for (let k = 0; k < t.points.length; k += 4) {
        const pt = t.points[k];
        ctx.fillStyle = 'rgba(232, 121, 249, 0.35)';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Main moving lead drop
    const leadR = t.radius;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.beginPath();
    ctx.arc(t.x, t.y, leadR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(168, 85, 247, 0.5)';
    ctx.beginPath();
    ctx.arc(t.x, t.y + 0.5, leadR * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Main animation frame
 */
function renderFrame(delta) {
  if (!ctx) return;

  // Clear canvas (background image sits behind canvas in HTML layer)
  ctx.clearRect(0, 0, width, height);

  // 1. Wet street reflections on lower viewport
  drawPuddleReflections();

  // 2. Distant bokeh and purple city blooms
  drawAtmosphericFogAndLights();

  // 3. Realistic falling rain streaks
  drawRainStreaks();

  // 4. Trickling water trails down the glass
  drawWaterTrails();

  // 5. Stationary glass water droplets
  drawGlassDroplets();
}

/**
 * Static single-frame render for prefers-reduced-motion
 */
function renderStaticScene() {
  if (!ctx) return;
  ctx.clearRect(0, 0, width, height);
  drawPuddleReflections();
  drawAtmosphericFogAndLights();
  drawRainStreaks();
  drawWaterTrails();
  drawGlassDroplets();
}

function animate(time) {
  if (!lastTime) lastTime = time;
  const delta = Math.min((time - lastTime) / 1000, 0.1);
  lastTime = time;
  clock += delta;

  renderFrame(delta);

  if (cityConfig.animationEnabled && !prefersReducedMotion) {
    animationFrameId = requestAnimationFrame(animate);
  } else {
    animationFrameId = null;
  }
}

function startAnimation() {
  if (animationFrameId) cancelAnimationFrame(animationFrameId);
  lastTime = 0;
  if (!prefersReducedMotion && cityConfig.animationEnabled) {
    animationFrameId = requestAnimationFrame(animate);
  } else {
    renderStaticScene();
  }
}

export function updateBackgroundConfig(newConfig) {
  try {
    cityConfig = { ...cityConfig, ...newConfig };
    startAnimation();
  } catch (err) {
    console.warn('Background config update warning:', err);
  }
}

export function initBackground() {
  try {
    // Support either modern city canvas or legacy canvas ID
    canvas = document.querySelector('#city-rain-canvas') || document.querySelector('#galaxy-canvas');
    if (!canvas) return;

    ctx = canvas.getContext('2d');
    if (!ctx) return;

    checkReducedMotion();
    handleResize();

    window.addEventListener('resize', handleResize, { passive: true });
    startAnimation();
  } catch (err) {
    console.error('Error initializing city rain background engine (retaining static dark-purple fallback):', err);
  }
}
