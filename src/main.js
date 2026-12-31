import { gsap } from './motion.js';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const screens = {
  welcome: $('#welcome'),
  year: $('#year-screen'),
  countdown: $('#countdown-screen'),
  final: $('#final-screen'),
};

let activeScreen = 'welcome';
let storyTimer = null;
let countTimer = null;
let toastTimer = null;
let experienceStarted = false;
let fireworksStarted = false;

function showScreen(name, options = {}) {
  const previous = screens[activeScreen];
  const next = screens[name];
  if (!next || activeScreen === name) return;

  if (storyTimer) clearTimeout(storyTimer);
  storyTimer = null;
  if (countTimer) clearTimeout(countTimer);
  countTimer = null;

  const onDone = options.onDone;
  next.classList.add('is-active');
  next.setAttribute('aria-hidden', 'false');
  gsap.set(next, { autoAlpha: 0, y: reducedMotion ? 0 : 22, scale: reducedMotion ? 1 : 0.99 });

  const tl = gsap.timeline({
    defaults: { ease: 'power3.out' },
    onComplete: () => {
      if (previous) {
        previous.classList.remove('is-active');
        previous.setAttribute('aria-hidden', 'true');
        gsap.set(previous, { clearProps: 'all' });
      }
      onDone?.();
    },
  });
  tl.to(next, { autoAlpha: 1, y: 0, scale: 1, duration: reducedMotion ? 0 : 0.85 }, 0);
  if (previous) tl.to(previous, { autoAlpha: 0, y: reducedMotion ? 0 : -14, duration: reducedMotion ? 0 : 0.56, ease: 'power2.in' }, 0);
  activeScreen = name;
}

function animateWelcome() {
  gsap.set(screens.welcome, { autoAlpha: 1, y: 0, scale: 1 });
  const items = $$('.reveal-item', screens.welcome);
  gsap.set(items, { y: 18, autoAlpha: 0, filter: reducedMotion || document.documentElement.classList.contains('low-power') ? 'none' : 'blur(5px)' });
  gsap.to(items, {
    y: 0,
    autoAlpha: 1,
    filter: 'none',
    duration: reducedMotion ? 0 : 1,
    ease: 'power3.out',
    stagger: reducedMotion ? 0 : 0.12,
    delay: 0.18,
  });
}

function startStory() {
  if (experienceStarted) return;
  experienceStarted = true;
  showScreen('year', {
    onDone: () => {
      const title = $('.year-title');
      const card = $('.year-message');
      gsap.fromTo(title, { y: 45, rotateX: 18, autoAlpha: 0, filter: document.documentElement.classList.contains('low-power') ? 'none' : 'blur(8px)' }, {
        y: 0, rotateX: 8, autoAlpha: 1, filter: 'none', duration: reducedMotion ? 0 : 1.35, ease: 'power4.out',
      });
      gsap.fromTo(card, { y: 28, autoAlpha: 0, filter: document.documentElement.classList.contains('low-power') ? 'none' : 'blur(6px)' }, {
        y: 0, autoAlpha: 1, filter: 'none', duration: reducedMotion ? 0 : 1.1, delay: reducedMotion ? 0 : 0.35, ease: 'power3.out',
      });
      gsap.fromTo('.year-side-art', { autoAlpha: 0, scale: 0.86, rotateY: -15 }, {
        autoAlpha: 1, scale: 1, rotateY: 0, duration: reducedMotion ? 0 : 1.5, delay: reducedMotion ? 0 : 0.15, ease: 'power3.out',
      });
      storyTimer = setTimeout(beginCountdown, 6900);
    },
  });
}

function beginCountdown() {
  if (activeScreen === 'countdown' || activeScreen === 'final') return;
  if (storyTimer) clearTimeout(storyTimer);
  storyTimer = null;
  showScreen('countdown', {
    onDone: () => runCountdown(),
  });
}

function runCountdown() {
  const number = $('#count-number');
  const intro = $('#countdown-intro');
  const footer = $('#countdown-footer');
  const beats = [
    { value: '3', line: 'Let the worries fade.' },
    { value: '2', line: 'Keep the memories close.' },
    { value: '1', line: 'Make room for something wonderful.' },
  ];
  let index = 0;

  const playBeat = () => {
    if (activeScreen !== 'countdown') return;
    if (index >= beats.length) {
      showFinal();
      return;
    }
    const beat = beats[index];
    intro.textContent = index === 0 ? 'Take a breath, Janvi.' : 'And now…';
    footer.textContent = beat.line;
    number.textContent = beat.value;
    gsap.fromTo(number, { autoAlpha: 0, scale: 1.55, rotateX: -35, filter: document.documentElement.classList.contains('low-power') ? 'none' : 'blur(8px)' }, {
      autoAlpha: 1, scale: 1, rotateX: 0, filter: 'none', duration: reducedMotion ? 0 : 0.58, ease: 'back.out(1.7)',
    });
    gsap.fromTo(footer, { autoAlpha: 0, y: 9 }, { autoAlpha: 1, y: 0, duration: reducedMotion ? 0 : 0.42, delay: reducedMotion ? 0 : 0.12 });
    index += 1;
    countTimer = setTimeout(playBeat, reducedMotion ? 300 : 820);
  };
  playBeat();
}

function showFinal() {
  showScreen('final', {
    onDone: () => {
      if (!fireworksStarted) {
        fireworksStarted = true;
        launchFireworks();
      }
      gsap.fromTo('.final-year', { y: 56, scale: 0.72, rotateX: 24, autoAlpha: 0, filter: document.documentElement.classList.contains('low-power') ? 'none' : 'blur(9px)' }, {
        y: 0, scale: 1, rotateX: 8, autoAlpha: 1, filter: 'none', duration: reducedMotion ? 0 : 1.25, ease: 'expo.out',
      });
      gsap.fromTo('.final-card', { y: 34, autoAlpha: 0, filter: document.documentElement.classList.contains('low-power') ? 'none' : 'blur(6px)' }, {
        y: 0, autoAlpha: 1, filter: 'none', duration: reducedMotion ? 0 : 1.05, delay: reducedMotion ? 0 : 0.26, ease: 'power3.out',
      });
      gsap.fromTo('.final-actions, .replay-link', { y: 13, autoAlpha: 0 }, {
        y: 0, autoAlpha: 1, duration: reducedMotion ? 0 : 0.7, delay: reducedMotion ? 0 : 0.7, stagger: 0.1,
      });
    },
  });
}

function replayExperience() {
  if (storyTimer) clearTimeout(storyTimer);
  if (countTimer) clearTimeout(countTimer);
  storyTimer = null;
  countTimer = null;
  experienceStarted = false;
  fireworksStarted = false;
  fireworks = [];
  confetti = [];
  $('#reply-panel').hidden = true;
  $('#reply-message').value = '';
  $('#reply-count').textContent = '0 / 240';
  $('#heart-reaction').classList.remove('is-liked');
  $('#heart-reaction').setAttribute('aria-pressed', 'false');
  $('.reaction-heart').textContent = '♡';
  showScreen('welcome');
  activeScreen = 'welcome';
  animateWelcome();
}

// Ambient sky and blossom motes: one small canvas, deliberately capped for laptops and phones.
const canvas = $('#sky-canvas');
const ctx = canvas.getContext('2d', { alpha: true });
let canvasWidth = 0;
let canvasHeight = 0;
let dpr = 1;
let stars = [];
let petals = [];
let fireworks = [];
let butterflies = [];
let floatingHearts = [];
let sparkles = [];
let confetti = [];
let frameId = 0;
let frameTimer = 0;
let lastFrame = 0;
const isSmall = window.matchMedia('(max-width: 760px)').matches;
// The older laptop / phone path intentionally uses fewer pixels and fewer particles.
const isLowPower = isSmall
  || (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4)
  || (navigator.deviceMemory > 0 && navigator.deviceMemory <= 4);
document.documentElement.classList.toggle('low-power', isLowPower);
const STAR_COUNT = isLowPower ? (isSmall ? 24 : 30) : 64;
const PETAL_COUNT = isLowPower ? (isSmall ? 4 : 6) : 12;
const BUTTERFLY_COUNT = isLowPower ? (isSmall ? 2 : 3) : 6;
const HEART_COUNT = isLowPower ? (isSmall ? 4 : 5) : 9;
const SPARKLE_COUNT = isLowPower ? (isSmall ? 4 : 5) : 12;
const FRAME_INTERVAL = isLowPower ? (isSmall ? 58 : 50) : 40;

const random = (min, max) => min + Math.random() * (max - min);

function resizeCanvas() {
  canvasWidth = window.innerWidth;
  canvasHeight = window.innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, isLowPower ? 0.78 : 1.05);
  canvas.width = Math.round(canvasWidth * dpr);
  canvas.height = Math.round(canvasHeight * dpr);
  canvas.style.width = `${canvasWidth}px`;
  canvas.style.height = `${canvasHeight}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  stars = Array.from({ length: STAR_COUNT }, () => ({
    x: Math.random() * canvasWidth,
    y: Math.random() * canvasHeight,
    r: random(0.35, 1.25),
    phase: random(0, Math.PI * 2),
    speed: random(0.3, 1.05),
    alpha: random(0.22, 0.72),
  }));
  petals = Array.from({ length: PETAL_COUNT }, () => makePetal(true));
  butterflies = Array.from({ length: BUTTERFLY_COUNT }, () => makeButterfly(true));
  floatingHearts = Array.from({ length: HEART_COUNT }, () => makeFloatingHeart(true));
  sparkles = Array.from({ length: SPARKLE_COUNT }, () => makeSparkle(true));
}

function makePetal(initial = false) {
  const size = random(2.4, 6.2);
  return {
    x: random(-20, canvasWidth + 20),
    y: initial ? random(0, canvasHeight) : random(-55, -12),
    size,
    speed: random(6, 17),
    drift: random(5, 19),
    angle: random(0, Math.PI * 2),
    spin: random(-0.7, 0.7),
    phase: random(0, 8),
    alpha: random(0.18, 0.55),
  };
}

function makeButterfly(initial = false) {
  return {
    x: random(-30, canvasWidth + 30),
    y: initial ? random(0, canvasHeight) : canvasHeight + random(20, 90),
    size: random(6.6, isSmall ? 9.2 : 13.2),
    speed: random(8, 18),
    drift: random(12, 29),
    phase: random(0, Math.PI * 2),
    flap: random(7, 11),
    rotation: random(-0.35, 0.35),
    turn: random(-0.22, 0.22),
    alpha: random(0.38, 0.78),
    hue: Math.random() > 0.55 ? '#eab7d1' : '#c9b4ec',
  };
}

function makeFloatingHeart(initial = false) {
  return {
    x: random(8, canvasWidth - 8),
    y: initial ? random(0, canvasHeight) : canvasHeight + random(12, 70),
    size: random(5.8, isSmall ? 8.4 : 11.5),
    speed: random(9, 20),
    drift: random(6, 18),
    phase: random(0, Math.PI * 2),
    rotation: random(-0.3, 0.3),
    spin: random(-0.18, 0.18),
    alpha: random(0.3, 0.62),
  };
}

function drawButterfly(b, time, delta) {
  b.y -= b.speed * delta;
  b.x += Math.sin(time * 0.00055 + b.phase) * b.drift * delta;
  b.rotation += Math.sin(time * 0.00032 + b.phase) * b.turn * delta;
  if (b.y < -35 || b.x < -55 || b.x > canvasWidth + 55) Object.assign(b, makeButterfly());

  const wing = 0.22 + Math.abs(Math.sin(time * 0.0065 * b.flap + b.phase)) * 0.78;
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.rotate(b.rotation + Math.sin(time * 0.0006 + b.phase) * 0.16);
  ctx.scale(b.size / 9, b.size / 9);
  ctx.globalAlpha = b.alpha;
  ctx.shadowBlur = isLowPower ? 0 : 3;
  ctx.shadowColor = b.hue;
  ctx.fillStyle = b.hue;

  // Four soft, hand-drawn wings. Their X scale creates a natural flutter.
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side * wing, 1);
    ctx.beginPath();
    ctx.moveTo(0, -1);
    ctx.bezierCurveTo(-3, -9, -12, -17, -18, -10);
    ctx.bezierCurveTo(-23, -4, -14, 3, -3, 4);
    ctx.bezierCurveTo(-12, 9, -10, 17, -3, 14);
    ctx.bezierCurveTo(1, 10, 2, 5, 0, -1);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = b.alpha * 0.56;
    ctx.fillStyle = '#fff7f4';
    ctx.beginPath();
    ctx.ellipse(-11, -7, 2.2, 3.1, -0.5, 0, Math.PI * 2);
    ctx.ellipse(-7, 9, 1.5, 2.1, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = b.alpha;
  ctx.shadowBlur = isLowPower ? 0 : 1.5;
  ctx.strokeStyle = '#f9e6ed';
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.moveTo(0, -4); ctx.lineTo(0, 10);
  ctx.moveTo(-0.5, -3); ctx.quadraticCurveTo(-5, -12, -8, -12);
  ctx.moveTo(0.5, -3); ctx.quadraticCurveTo(5, -12, 8, -12);
  ctx.stroke();
  ctx.restore();
}

function makeSparkle(initial = false) {
  return {
    x: random(0, canvasWidth),
    y: initial ? random(0, canvasHeight) : canvasHeight + random(8, 40),
    size: random(1.2, 3.2),
    speed: random(5, 12),
    drift: random(4, 12),
    phase: random(0, Math.PI * 2),
    alpha: random(0.2, 0.55),
    color: Math.random() > 0.5 ? '#f5d8a8' : '#f5c6dc',
  };
}

function drawSparkle(s, time, delta) {
  s.y -= s.speed * delta;
  s.x += Math.sin(time * 0.0005 + s.phase) * s.drift * delta;
  if (s.y < -14) Object.assign(s, makeSparkle());
  const pulse = 0.35 + Math.abs(Math.sin(time * 0.0022 + s.phase)) * 0.65;
  const arm = s.size * (0.9 + pulse * 1.5);
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.globalAlpha = s.alpha * pulse;
  ctx.strokeStyle = s.color;
  ctx.fillStyle = s.color;
  ctx.lineWidth = 0.8;
  ctx.shadowBlur = isLowPower ? 0 : 3;
  ctx.shadowColor = s.color;
  ctx.beginPath();
  ctx.moveTo(0, -arm * 1.7); ctx.lineTo(arm * 0.42, 0);
  ctx.lineTo(0, arm * 1.7); ctx.lineTo(-arm * 0.42, 0);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha *= 0.7;
  ctx.beginPath();
  ctx.moveTo(-arm * 1.2, 0); ctx.lineTo(arm * 1.2, 0);
  ctx.moveTo(0, -arm * 1.2); ctx.lineTo(0, arm * 1.2);
  ctx.stroke();
  ctx.restore();
}

function drawFloatingHeart(h, time, delta) {
  h.y -= h.speed * delta;
  h.x += Math.sin(time * 0.00048 + h.phase) * h.drift * delta;
  h.rotation += h.spin * delta;
  if (h.y < -28) Object.assign(h, makeFloatingHeart());
  const pulse = 0.86 + Math.sin(time * 0.002 + h.phase) * 0.14;
  ctx.save();
  ctx.translate(h.x, h.y);
  ctx.rotate(h.rotation);
  ctx.scale(h.size * pulse / 12, h.size * pulse / 12);

  // A faint oversized silhouette creates a soft glow without costly canvas blur.
  ctx.save();
  ctx.scale(1.55, 1.55);
  ctx.globalAlpha = h.alpha * 0.16;
  ctx.fillStyle = '#ffb6d0';
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.bezierCurveTo(-19, -2, -12, -15, -3, -12);
  ctx.bezierCurveTo(0, -11, 1, -8, 1, -7);
  ctx.bezierCurveTo(5, -17, 19, -13, 15, -2);
  ctx.bezierCurveTo(13, 3, 7, 7, 0, 10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.globalAlpha = h.alpha;
  ctx.fillStyle = '#f29fbd';
  ctx.shadowBlur = isLowPower ? 0 : 5;
  ctx.shadowColor = '#e989b1';
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.bezierCurveTo(-19, -2, -12, -15, -3, -12);
  ctx.bezierCurveTo(0, -11, 1, -8, 1, -7);
  ctx.bezierCurveTo(5, -17, 19, -13, 15, -2);
  ctx.bezierCurveTo(13, 3, 7, 7, 0, 10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function launchConfetti() {
  const amount = isSmall ? 26 : 52;
  const colors = ['#f2c6d5', '#e8c994', '#c9a9d7', '#fff0df', '#dc9ebd', '#a9c8d8'];
  for (let i = 0; i < amount; i += 1) {
    confetti.push({
      x: random(0, canvasWidth), y: random(-canvasHeight * 0.45, -8),
      vx: random(-22, 22), vy: random(16, 56),
      width: random(2, 4.5), height: random(5, 10),
      angle: random(0, Math.PI * 2), spin: random(-4, 4),
      wave: random(7, 22), phase: random(0, 8),
      life: 0, maxLife: random(3.2, 5.3), color: colors[(Math.random() * colors.length) | 0],
    });
  }
  const confettiLimit = isLowPower ? 42 : 72;
  if (confetti.length > confettiLimit) confetti.splice(0, confetti.length - confettiLimit);
}

function drawConfetti(time, delta) {
  if (!confetti.length) return;
  for (let i = confetti.length - 1; i >= 0; i -= 1) {
    const c = confetti[i];
    c.life += delta;
    if (c.life > c.maxLife || c.y > canvasHeight + 20) {
      confetti.splice(i, 1);
      continue;
    }
    c.vy += 8 * delta;
    c.x += (c.vx + Math.sin(time * 0.001 + c.phase) * c.wave) * delta;
    c.y += c.vy * delta;
    c.angle += c.spin * delta;
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.angle);
    ctx.globalAlpha = Math.min(0.88, (1 - c.life / c.maxLife) * 1.2);
    ctx.fillStyle = c.color;
    ctx.shadowBlur = isLowPower ? 0 : 2;
    ctx.shadowColor = c.color;
    ctx.fillRect(-c.width / 2, -c.height / 2, c.width, c.height);
    ctx.restore();
  }
}

function drawPetal(p, time, delta) {
  p.y += p.speed * delta;
  p.x += Math.sin(time * 0.00045 + p.phase) * p.drift * delta;
  p.angle += p.spin * delta;
  if (p.y > canvasHeight + 24) Object.assign(p, makePetal());
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);
  ctx.globalAlpha = p.alpha;
  ctx.fillStyle = Math.sin(time * 0.0007 + p.phase) > 0 ? '#e7a6bd' : '#e8c994';
  ctx.beginPath();
  ctx.ellipse(0, 0, p.size * 0.72, p.size * 1.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSky(time, delta) {
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);
  for (const star of stars) {
    const flicker = 0.6 + Math.sin(time * 0.001 * star.speed + star.phase) * 0.4;
    ctx.globalAlpha = star.alpha * flicker;
    ctx.fillStyle = '#f7e8e5';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r * (0.82 + flicker * 0.18), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const petal of petals) drawPetal(petal, time, delta);
  for (const butterfly of butterflies) drawButterfly(butterfly, time, delta);
  for (const heart of floatingHearts) drawFloatingHeart(heart, time, delta);
  for (const sparkle of sparkles) drawSparkle(sparkle, time, delta);
  drawConfetti(time, delta);
  drawFireworks(delta);
}

function animateCanvas(time) {
  frameId = 0;
  if (!canvasRunning || document.hidden) return;

  const delta = lastFrame ? Math.min((time - lastFrame) / 1000, 0.075) : 0;
  lastFrame = time;
  drawSky(time, delta);

  // Only request a paint when the next low-power frame is due. This avoids
  // waking the main thread 60 times per second just to skip most frames.
  frameTimer = window.setTimeout(() => {
    if (canvasRunning && !document.hidden) frameId = requestAnimationFrame(animateCanvas);
  }, FRAME_INTERVAL);
}

function launchHeartDrift(x, y) {
  for (let i = 0; i < (isSmall ? 5 : 9); i += 1) {
    floatingHearts.push({
      x: x + random(-30, 30), y: y + random(-10, 10), size: random(5, 9),
      speed: random(19, 34), drift: random(10, 23), phase: random(0, 6.28),
      rotation: random(-0.3, 0.3), spin: random(-0.2, 0.2), alpha: random(0.45, 0.78),
    });
  }
  if (floatingHearts.length > HEART_COUNT + 18) floatingHearts.splice(0, floatingHearts.length - (HEART_COUNT + 18));
}

function launchBurst(x, y, power = 1) {
  const amount = Math.round((isSmall ? 14 : 24) * power);
  const palette = ['#f2c6d5', '#e8c994', '#c9a9d7', '#fff0df', '#dc9ebd'];
  for (let i = 0; i < amount; i += 1) {
    const angle = (Math.PI * 2 * i) / amount + random(-0.12, 0.12);
    const velocity = random(42, 125) * power;
    fireworks.push({
      x, y,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity,
      life: 0,
      maxLife: random(0.75, 1.2),
      size: random(1, 2.2),
      color: palette[(Math.random() * palette.length) | 0],
    });
  }
  const particleLimit = isLowPower ? 88 : 160;
  if (fireworks.length > particleLimit) fireworks.splice(0, fireworks.length - particleLimit);
}

function drawFireworks(delta) {
  if (!fireworks.length) return;
  for (let i = fireworks.length - 1; i >= 0; i -= 1) {
    const p = fireworks[i];
    p.life += delta;
    if (p.life >= p.maxLife) {
      fireworks.splice(i, 1);
      continue;
    }
    p.vy += 27 * delta;
    p.x += p.vx * delta;
    p.y += p.vy * delta;
    const fade = 1 - p.life / p.maxLife;
    ctx.globalAlpha = fade;
    ctx.fillStyle = p.color;
    ctx.shadowBlur = isLowPower ? 0 : 4;
    ctx.shadowColor = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * fade, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
}

function launchFireworks() {
  launchConfetti();
  const positions = [
    [canvasWidth * 0.2, canvasHeight * 0.25],
    [canvasWidth * 0.78, canvasHeight * 0.21],
    [canvasWidth * 0.84, canvasHeight * 0.54],
    [canvasWidth * 0.14, canvasHeight * 0.58],
    [canvasWidth * 0.51, canvasHeight * 0.16],
  ];
  positions.forEach(([x, y], index) => {
    setTimeout(() => launchBurst(x + random(-20, 20), y + random(-18, 18), index === 4 ? 1.2 : 0.9), index * 360);
  });
  // A second, softer wave makes the reveal feel like a celebration rather than one flash.
  setTimeout(() => {
    if (activeScreen !== 'final') return;
    launchBurst(canvasWidth * 0.31, canvasHeight * 0.34, 0.7);
    launchBurst(canvasWidth * 0.72, canvasHeight * 0.42, 0.7);
  }, 1850);
}

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  gsap.killTweensOf(toast);
  gsap.to(toast, { autoAlpha: 1, x: '-50%', y: 0, duration: reducedMotion ? 0 : 0.25, ease: 'power2.out' });
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => gsap.to(toast, { autoAlpha: 0, x: '-50%', y: 12, duration: reducedMotion ? 0 : 0.25 }), 2600);
}

// Gentle pointer depth on larger screens only; touch users keep the full layout clean.
if (window.matchMedia('(pointer: fine)').matches && !reducedMotion && !isLowPower) {
  let pointerFrame = 0;
  window.addEventListener('pointermove', (event) => {
    if (pointerFrame) return;
    pointerFrame = requestAnimationFrame(() => {
      pointerFrame = 0;
      const x = (event.clientX / window.innerWidth - 0.5) * 2;
      const y = (event.clientY / window.innerHeight - 0.5) * 2;
      gsap.to('.welcome-title', { x: x * 2.5, y: y * 1.5, duration: 1.1, overwrite: 'auto' });
      gsap.to('.year-side-art', { x: x * -8, y: y * -5, duration: 1.3, overwrite: 'auto' });
      gsap.to('.final-card', { rotateY: x * 2.2, rotateX: y * -1.7, transformPerspective: 900, duration: 1.2, overwrite: 'auto' });
    });
  }, { passive: true });
}

$('#begin-button').addEventListener('click', startStory);
$('#skip-button').addEventListener('click', beginCountdown);
$('#reply-open').addEventListener('click', () => {
  const panel = $('#reply-panel');
  panel.hidden = false;
  gsap.fromTo(panel, { autoAlpha: 0, y: 13, height: 0 }, { autoAlpha: 1, y: 0, height: 'auto', duration: reducedMotion ? 0 : 0.38, ease: 'power3.out' });
  setTimeout(() => $('#reply-message').focus({ preventScroll: true }), 80);
});
$('#close-reply').addEventListener('click', () => {
  gsap.to('#reply-panel', { autoAlpha: 0, y: 8, duration: reducedMotion ? 0 : 0.22, onComplete: () => { $('#reply-panel').hidden = true; gsap.set('#reply-panel', { clearProps: 'all' }); } });
});
$('#reply-message').addEventListener('input', (event) => {
  $('#reply-count').textContent = `${event.target.value.length} / 240`;
});
$('#send-reply').addEventListener('click', async () => {
  const reply = $('#reply-message').value.trim();
  if (!reply) {
    showToast('Write a little message first.');
    $('#reply-message').focus();
    return;
  }
  const shareText = `A little reply to Sudhanshu's New Year wish:\n\n${reply}`;
  if (navigator.share) {
    try {
      await navigator.share({ title: 'A reply to Sudhanshu', text: shareText });
      showToast('Your reply is ready to share.');
      return;
    } catch (error) {
      if (error?.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(shareText);
    showToast('Reply copied. Paste it into your chat.');
  } catch {
    $('#reply-message').focus();
    $('#reply-message').select();
    showToast('Select your reply and copy it to share.');
  }
});
$('#heart-reaction').addEventListener('click', (event) => {
  const button = event.currentTarget;
  const isLiked = button.getAttribute('aria-pressed') !== 'true';
  button.setAttribute('aria-pressed', String(isLiked));
  button.classList.toggle('is-liked', isLiked);
  $('.reaction-heart', button).textContent = isLiked ? '♥' : '♡';
  if (isLiked) {
    gsap.fromTo($('.reaction-heart', button), { scale: 1.6, rotate: -16 }, { scale: 1, rotate: 0, duration: reducedMotion ? 0 : 0.55, ease: 'elastic.out(1, 0.35)' });
    launchBurst(window.innerWidth * 0.5, window.innerHeight * 0.72, 0.45);
    launchHeartDrift(window.innerWidth * 0.5, window.innerHeight * 0.72);
    showToast('A little smile sent.');
  }
});
$('#replay-button').addEventListener('click', replayExperience);
let resizeTimer = 0;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(resizeCanvas, 140);
}, { passive: true });
window.addEventListener('orientationchange', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(resizeCanvas, 180);
}, { passive: true });

let canvasRunning = false;
function startCanvasLoop() {
  if (canvasRunning || document.hidden) return;
  canvasRunning = true;
  lastFrame = 0;
  frameId = requestAnimationFrame(animateCanvas);
}
function stopCanvasLoop() {
  canvasRunning = false;
  if (frameId) cancelAnimationFrame(frameId);
  if (frameTimer) clearTimeout(frameTimer);
  frameId = 0;
  frameTimer = 0;
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopCanvasLoop();
  else startCanvasLoop();
});
window.addEventListener('pagehide', stopCanvasLoop);
window.addEventListener('pageshow', startCanvasLoop);

resizeCanvas();
startCanvasLoop();
animateWelcome();
