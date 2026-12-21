/**
 * Akwasi Unblocked Games - School District Network Filter Resilience & In-Portal Arcade
 * 
 * Provides:
 * - Diagnostic detection for school district firewalls (GoGuardian, Securly, Lightspeed, etc.)
 * - Graceful fallback when external gaming links are blocked
 * - Built-in offline mini-game: "Akwasi Neon City Dash" (100% self-contained, 0 external network calls)
 * - Safe iframe/direct launch options
 */

import { toggleVpn, scanAndConnectBestWifi } from "./vpnManager.js";
import { showToast } from "./network.js";

let arcadeAnimationId = null;
let arcadeGameState = null;

/**
 * Shows the School Filter Assistance Dialog when a domain is blocked or unreachable
 */
export function showSchoolFilterModal(resourceName, originalUrl) {
  const modal = document.getElementById('school-filter-modal');
  const backdrop = document.getElementById('school-filter-backdrop');
  if (!modal) return;

  const titleEl = document.getElementById('filter-modal-title');
  const descEl = document.getElementById('filter-modal-desc');
  const directLinkBtn = document.getElementById('filter-modal-direct-btn');

  if (titleEl) titleEl.textContent = `School Network Notice: ${resourceName || 'Resource'}`;
  if (descEl) {
    descEl.textContent = `If your county school district firewall (GoGuardian, Securly, Fortinet, or Lightspeed) restricts "${resourceName}", use our built-in Stealth VPN route or play our offline in-portal arcade.`;
  }
  if (directLinkBtn && originalUrl) {
    directLinkBtn.onclick = () => {
      window.open(originalUrl, '_blank', 'noopener,noreferrer');
      closeSchoolFilterModal();
    };
  }

  modal.style.display = 'block';
  if (backdrop) backdrop.style.display = 'block';
  document.body.style.overflow = 'hidden';
}

export function closeSchoolFilterModal() {
  const modal = document.getElementById('school-filter-modal');
  const backdrop = document.getElementById('school-filter-backdrop');
  if (modal) modal.style.display = 'none';
  if (backdrop) backdrop.style.display = 'none';
  document.body.style.overflow = '';
}

/**
 * Initializes and starts the In-Portal Offline Arcade Game: "Neon City Dash"
 */
export function openOfflineArcadeModal() {
  closeSchoolFilterModal();
  const modal = document.getElementById('arcade-game-modal');
  const backdrop = document.getElementById('arcade-game-backdrop');
  if (!modal) return;

  modal.style.display = 'block';
  if (backdrop) backdrop.style.display = 'block';
  document.body.style.overflow = 'hidden';

  startNeonCityDash();
}

export function closeOfflineArcadeModal() {
  const modal = document.getElementById('arcade-game-modal');
  const backdrop = document.getElementById('arcade-game-backdrop');
  if (modal) modal.style.display = 'none';
  if (backdrop) backdrop.style.display = 'none';
  document.body.style.overflow = '';

  if (arcadeAnimationId) {
    cancelAnimationFrame(arcadeAnimationId);
    arcadeAnimationId = null;
  }
}

/**
 * Canvas Game Engine: Akwasi Neon City Dash
 * Built for 60fps performance on low-spec school Chromebooks
 */
function startNeonCityDash() {
  const canvas = document.getElementById('arcade-game-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const width = canvas.width = 720;
  const height = canvas.height = 400;

  let score = 0;
  let highScore = parseInt(localStorage.getItem('akwasi_arcade_high') || '0', 10);
  let isGameOver = false;
  let gameSpeed = 4.5;
  let frameCount = 0;

  // Player state
  const player = {
    x: 70,
    y: height - 80,
    w: 32,
    h: 42,
    vy: 0,
    gravity: 0.72,
    jumpForce: -13.5,
    groundY: height - 80,
    isJumping: false,
    trail: []
  };

  // Obstacles & coins
  let obstacles = [];
  let stars = [];
  let buildings = [];

  // Seed background skyline
  for (let i = 0; i < 12; i++) {
    buildings.push({
      x: i * 70,
      w: 60 + Math.random() * 30,
      h: 90 + Math.random() * 140,
      color: `rgba(28, 12, 54, ${0.4 + Math.random() * 0.3})`,
      windows: Math.floor(Math.random() * 8) + 4
    });
  }

  function jump() {
    if (!player.isJumping && !isGameOver) {
      player.vy = player.jumpForce;
      player.isJumping = true;
    } else if (isGameOver) {
      restart();
    }
  }

  function restart() {
    isGameOver = false;
    score = 0;
    gameSpeed = 4.5;
    obstacles = [];
    player.y = player.groundY;
    player.vy = 0;
    player.isJumping = false;
    player.trail = [];
  }

  // Keyboard and touch handlers
  const handleKeyDown = (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
      e.preventDefault();
      jump();
    }
  };

  const handlePointerDown = (e) => {
    e.preventDefault();
    jump();
  };

  window.removeEventListener('keydown', handleKeyDown);
  window.addEventListener('keydown', handleKeyDown);
  canvas.onpointerdown = handlePointerDown;

  const restartBtn = document.getElementById('arcade-restart-btn');
  if (restartBtn) restartBtn.onclick = restart;

  function loop() {
    frameCount++;

    // 1. Update Physics
    if (!isGameOver) {
      player.vy += player.gravity;
      player.y += player.vy;

      if (player.y >= player.groundY) {
        player.y = player.groundY;
        player.vy = 0;
        player.isJumping = false;
      }

      // Record motion trail
      if (frameCount % 3 === 0) {
        player.trail.push({ x: player.x, y: player.y, alpha: 0.6 });
        if (player.trail.length > 5) player.trail.shift();
      }

      // Spawn obstacles
      if (frameCount % Math.max(50, 110 - Math.floor(score / 4)) === 0) {
        obstacles.push({
          x: width + 20,
          y: player.groundY + 8,
          w: 24,
          h: 34,
          passed: false
        });
      }

      // Move obstacles & collision
      for (let i = obstacles.length - 1; i >= 0; i--) {
        const obs = obstacles[i];
        obs.x -= gameSpeed;

        // Collision check
        if (
          player.x + 4 < obs.x + obs.w &&
          player.x + player.w - 4 > obs.x &&
          player.y + 4 < obs.y + obs.h &&
          player.y + player.h > obs.y
        ) {
          isGameOver = true;
          if (score > highScore) {
            highScore = score;
            localStorage.setItem('akwasi_arcade_high', highScore.toString());
          }
        }

        // Score increment
        if (!obs.passed && obs.x + obs.w < player.x) {
          obs.passed = true;
          score++;
          if (score % 8 === 0) gameSpeed += 0.25;
        }

        if (obs.x < -40) {
          obstacles.splice(i, 1);
        }
      }

      // Parallax buildings
      for (const b of buildings) {
        b.x -= gameSpeed * 0.2;
        if (b.x + b.w < 0) {
          b.x = width + Math.random() * 40;
        }
      }
    }

    // 2. Render Scene
    ctx.clearRect(0, 0, width, height);

    // Dark sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
    skyGrad.addColorStop(0, '#06020c');
    skyGrad.addColorStop(0.7, '#15062c');
    skyGrad.addColorStop(1, '#090214');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    // Background Buildings & Glowing Windows
    for (const b of buildings) {
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x, height - 70 - b.h, b.w, b.h);

      // Windows
      ctx.fillStyle = 'rgba(232, 121, 249, 0.45)';
      for (let w = 0; w < b.windows; w++) {
        const wx = b.x + 8 + (w % 3) * 14;
        const wy = height - 60 - b.h + 12 + Math.floor(w / 3) * 18;
        if (wy < height - 75) {
          ctx.fillRect(wx, wy, 6, 8);
        }
      }
    }

    // Ground Wet Road with Neon Reflections
    const roadGrad = ctx.createLinearGradient(0, height - 70, 0, height);
    roadGrad.addColorStop(0, '#1a0836');
    roadGrad.addColorStop(0.2, '#120422');
    roadGrad.addColorStop(1, '#080112');
    ctx.fillStyle = roadGrad;
    ctx.fillRect(0, height - 70, width, 70);

    // Neon purple curb line
    ctx.fillStyle = '#c084fc';
    ctx.shadowColor = '#c084fc';
    ctx.shadowBlur = 10;
    ctx.fillRect(0, height - 70, width, 2);
    ctx.shadowBlur = 0;

    // Road dashed stripes
    ctx.fillStyle = 'rgba(168, 85, 247, 0.4)';
    const stripeOffset = (frameCount * gameSpeed) % 40;
    for (let s = -stripeOffset; s < width; s += 40) {
      ctx.fillRect(s, height - 36, 20, 3);
    }

    // Player Trail
    for (const t of player.trail) {
      ctx.fillStyle = `rgba(192, 132, 252, ${t.alpha * 0.4})`;
      ctx.fillRect(t.x, t.y, player.w, player.h);
    }

    // Player (Neon Hover Cyber Runner)
    ctx.shadowColor = '#d946ef';
    ctx.shadowBlur = 14;
    const playerGrad = ctx.createLinearGradient(player.x, player.y, player.x + player.w, player.y + player.h);
    playerGrad.addColorStop(0, '#ffffff');
    playerGrad.addColorStop(0.4, '#e879f9');
    playerGrad.addColorStop(1, '#a855f7');
    ctx.fillStyle = playerGrad;
    ctx.beginPath();
    ctx.roundRect(player.x, player.y, player.w, player.h, 8);
    ctx.fill();

    // Visor eye
    ctx.fillStyle = '#fdf4ff';
    ctx.fillRect(player.x + player.w - 12, player.y + 10, 8, 6);
    ctx.shadowBlur = 0;

    // Obstacles (Spikes / Digital Firewalls)
    for (const obs of obstacles) {
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#f87171';
      ctx.beginPath();
      ctx.moveTo(obs.x + obs.w / 2, obs.y);
      ctx.lineTo(obs.x + obs.w, obs.y + obs.h);
      ctx.lineTo(obs.x, obs.y + obs.h);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // HUD: Score & High Score
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px "Orbitron", sans-serif';
    ctx.fillText(`SCORE: ${score}`, 24, 38);
    ctx.fillStyle = '#c084fc';
    ctx.fillText(`BEST: ${highScore}`, 160, 38);

    // District Safe Tag
    ctx.fillStyle = 'rgba(168, 85, 247, 0.25)';
    ctx.fillRect(width - 230, 18, 206, 28);
    ctx.strokeStyle = 'rgba(192, 132, 252, 0.5)';
    ctx.strokeRect(width - 230, 18, 206, 28);
    ctx.fillStyle = '#f5d0fe';
    ctx.font = '11px sans-serif';
    ctx.fillText('🛡️ 100% DISTRICT UNBLOCKED', width - 218, 36);

    // Game Over Overlay
    if (isGameOver) {
      ctx.fillStyle = 'rgba(8, 2, 18, 0.85)';
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px "Orbitron", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('FIREWALL COLLISION!', width / 2, height / 2 - 20);

      ctx.fillStyle = '#c084fc';
      ctx.font = '16px sans-serif';
      ctx.fillText(`Final Score: ${score}  •  Best: ${highScore}`, width / 2, height / 2 + 15);

      ctx.fillStyle = '#e879f9';
      ctx.font = '14px sans-serif';
      ctx.fillText('Press SPACE, UP ARROW, or Tap to Restart', width / 2, height / 2 + 48);
      ctx.textAlign = 'left';
    }

    arcadeAnimationId = requestAnimationFrame(loop);
  }

  arcadeAnimationId = requestAnimationFrame(loop);
}

/**
 * Initializes listeners for school filter modals
 */
export function initSchoolFilterHelper() {
  const filterClose = document.getElementById('school-filter-close');
  const filterBackdrop = document.getElementById('school-filter-backdrop');
  const openArcadeBtn = document.getElementById('filter-modal-arcade-btn');
  const openVpnBtn = document.getElementById('filter-modal-vpn-btn');

  if (filterClose) filterClose.addEventListener('click', closeSchoolFilterModal);
  if (filterBackdrop) filterBackdrop.addEventListener('click', closeSchoolFilterModal);

  if (openArcadeBtn) {
    openArcadeBtn.addEventListener('click', () => {
      openOfflineArcadeModal();
    });
  }

  if (openVpnBtn) {
    openVpnBtn.addEventListener('click', () => {
      closeSchoolFilterModal();
      const openVpnBtnTrigger = document.querySelector('[data-action="open-vpn"]');
      if (openVpnBtnTrigger) openVpnBtnTrigger.click();
    });
  }

  const arcadeClose = document.getElementById('arcade-game-close');
  const arcadeBackdrop = document.getElementById('arcade-game-backdrop');
  if (arcadeClose) arcadeClose.addEventListener('click', closeOfflineArcadeModal);
  if (arcadeBackdrop) arcadeBackdrop.addEventListener('click', closeOfflineArcadeModal);

  // Quick Action pill for Offline Arcade
  const quickArcadeBtn = document.getElementById('action-in-portal-arcade');
  if (quickArcadeBtn) {
    quickArcadeBtn.addEventListener('click', openOfflineArcadeModal);
  }
}
