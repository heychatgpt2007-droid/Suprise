/* ============================================================
   FOR NETHRA SRI — script.js
   1. Loader particles (floating stars)
   2. Loading screen — letter by letter quote reveal + counter
   3. Page transition
   4. Scroll reveal
   5. Rose petal canvas
============================================================ */

/* ══ 1. LOADER BACKGROUND PARTICLES (tiny stars) ══ */
const loaderCanvas = document.getElementById('loader-particles');
const lctx = loaderCanvas.getContext('2d');
loaderCanvas.width  = window.innerWidth;
loaderCanvas.height = window.innerHeight;

const STARS = Array.from({ length: 80 }, () => ({
  x:     Math.random() * loaderCanvas.width,
  y:     Math.random() * loaderCanvas.height,
  r:     Math.random() * 1.5 + 0.3,
  alpha: Math.random(),
  speed: Math.random() * 0.008 + 0.003,
  phase: Math.random() * Math.PI * 2,
}));

function drawStars(time) {
  lctx.clearRect(0, 0, loaderCanvas.width, loaderCanvas.height);
  STARS.forEach(s => {
    s.alpha = 0.2 + 0.6 * Math.abs(Math.sin(time * s.speed + s.phase));
    lctx.beginPath();
    lctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    lctx.fillStyle = `rgba(196,120,138,${s.alpha})`;
    lctx.fill();
  });
  requestAnimationFrame(drawStars);
}
requestAnimationFrame(drawStars);

/* ══ 2. LOADING SCREEN ══ */
const QUOTE = "You came into my life and brought a warmth I didn't know existed. Every day since has felt like a beautiful dream I never want to wake up from.";
const HIGHLIGHT_WORDS = ['warmth', 'beautiful', 'dream', 'life', 'love', 'every'];

const quoteContainer = document.getElementById('quote-container');
const percentNum     = document.getElementById('percent-num');
const loader         = document.getElementById('loader');
const mainPage       = document.getElementById('main-page');

function buildQuote() {
  const words = QUOTE.split(' ');
  let globalIndex = 0;

  words.forEach((word, wordIdx) => {
    const wordSpan = document.createElement('span');
    wordSpan.classList.add('word');

    const isHighlight = HIGHLIGHT_WORDS.includes(word.replace(/[^a-zA-Z]/g, '').toLowerCase());

    [...word].forEach(char => {
      const span = document.createElement('span');
      span.classList.add('letter');
      if (isHighlight) span.classList.add('rose');
      span.textContent = char;
      span.style.animationDelay = `${globalIndex * 38}ms`;
      wordSpan.appendChild(span);
      globalIndex++;
    });

    quoteContainer.appendChild(wordSpan);

    if (wordIdx < words.length - 1) {
      const space = document.createElement('span');
      space.classList.add('space');
      space.innerHTML = '&nbsp;';
      quoteContainer.appendChild(space);
    }
  });

  return globalIndex;
}

const totalLetters = buildQuote();
const quoteDuration = totalLetters * 38 + 450;

/* Counter */
function animateCounter(duration) {
  const start = performance.now();

  function tick(now) {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased    = 1 - Math.pow(1 - progress, 3);
    percentNum.textContent = Math.floor(eased * 100);

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      percentNum.textContent = 100;
      // Hold for 3 seconds so she can read the full quote
      setTimeout(transitionToMain, 3000);
    }
  }
  requestAnimationFrame(tick);
}

/* ══ 3. PAGE TRANSITION ══ */
function transitionToMain() {
  loader.classList.add('hide');
  mainPage.classList.add('show');
  setTimeout(startPetals, 600);
}

animateCounter(quoteDuration);

/* ══ 4. SCROLL REVEAL ══ */
const revealEls = document.querySelectorAll('.reveal');
const observer  = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
revealEls.forEach(el => observer.observe(el));

/* ══ 5. ROSE PETAL CANVAS ══ */
const petalCanvas = document.getElementById('petal-canvas');
const pctx = petalCanvas.getContext('2d');

function resizePetalCanvas() {
  petalCanvas.width  = window.innerWidth;
  petalCanvas.height = window.innerHeight;
}
resizePetalCanvas();
window.addEventListener('resize', resizePetalCanvas);

// Petal shape — drawn as a soft teardrop using bezier curves
function drawPetal(ctx, x, y, size, angle, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;

  // Pick a rose-toned colour
  const colors = [
    'rgba(196,120,138,',
    'rgba(232,180,190,',
    'rgba(138,74,88,',
    'rgba(210,150,165,',
  ];
  const c = colors[Math.floor(Math.random() * colors.length)]; // picked once at reset
  ctx.fillStyle = ctx.petalColor || (ctx.petalColor = c + '0.7)');

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo( size * 0.6,  -size * 0.3,  size * 0.8,  size * 0.5, 0,  size);
  ctx.bezierCurveTo(-size * 0.8,  size * 0.5,  -size * 0.6, -size * 0.3, 0,  0);
  ctx.fill();
  ctx.restore();
}

class Petal {
  constructor() { this.reset(true); }

  reset(fromTop = false) {
    this.x      = Math.random() * petalCanvas.width;
    this.y      = fromTop ? -20 - Math.random() * 100 : Math.random() * petalCanvas.height;
    this.size   = Math.random() * 10 + 6;
    this.angle  = Math.random() * Math.PI * 2;
    this.spin   = (Math.random() - 0.5) * 0.025;
    this.vx     = (Math.random() - 0.5) * 0.6;
    this.vy     = Math.random() * 0.8 + 0.3;
    this.alpha  = Math.random() * 0.5 + 0.2;
    this.sway   = Math.random() * 0.4 + 0.2;
    this.swayOff= Math.random() * Math.PI * 2;
    this.tick   = 0;
    // Assign a colour at creation
    const colors = ['rgba(196,120,138,0.65)', 'rgba(232,180,190,0.55)', 'rgba(138,74,88,0.6)', 'rgba(210,150,165,0.6)'];
    this.color  = colors[Math.floor(Math.random() * colors.length)];
  }

  update() {
    this.tick++;
    this.x     += this.vx + Math.sin(this.tick * 0.02 + this.swayOff) * this.sway;
    this.y     += this.vy;
    this.angle += this.spin;
    if (this.y > petalCanvas.height + 30) this.reset(true);
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    const s = this.size;
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo( s * 0.6, -s * 0.3,  s * 0.8,  s * 0.5, 0,  s);
    ctx.bezierCurveTo(-s * 0.8,  s * 0.5, -s * 0.6, -s * 0.3, 0,  0);
    ctx.fill();
    ctx.restore();
  }
}

let petals = [];
let petalRunning = false;

function startPetals() {
  petals = Array.from({ length: 35 }, () => new Petal());
  petalRunning = true;
  animatePetals();
}

function animatePetals() {
  pctx.clearRect(0, 0, petalCanvas.width, petalCanvas.height);
  petals.forEach(p => { p.update(); p.draw(pctx); });
  if (petalRunning) requestAnimationFrame(animatePetals);
}
