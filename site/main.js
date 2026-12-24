import { steps } from './steps.js';

const view = document.querySelector('#lab-view');
const plot = view.querySelector('svg');
const controls = document.querySelector('.lab-controls');
const caption = document.querySelector('#step-copy');
const label = document.querySelector('#view-label');
const motionButton = document.querySelector('#motion');
const orbitHint = document.querySelector('#orbit-hint');
const activeLabel = view.querySelector('.view-caption');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const stageNames = ['Retrieve', 'Act', 'Verify'];
let stage = 0;
let player;
let pending;
let visible = false;
let paused = motion.matches;

function select(i) {
  if (!Number.isInteger(i) || i < 0 || i >= steps.length) return;
  stage = i;
  plot.dataset.step = String(i);
  activeLabel.children[0].textContent = `0${i + 1} / 03`;
  activeLabel.children[1].textContent = stageNames[i];
  for (const button of controls.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(Number(button.dataset.step) === stage));
  }
  caption.textContent = steps[stage];
  player?.select(stage);
}

function updateMotion() {
  motionButton.hidden = motion.matches;
  motionButton.textContent = paused ? 'Resume motion' : 'Pause motion';
  view.classList.toggle('stop-motion', paused || !visible);
  player?.setPaused(paused);
}

controls.addEventListener('click', event => {
  const button = event.target.closest('button[data-step]');
  if (button) select(Number(button.dataset.step));
});
motionButton.addEventListener('click', () => {
  paused = !paused;
  updateMotion();
});
controls.hidden = false;
updateMotion();
select(0);

function staticView() {
  player?.dispose();
  player = undefined;
  view.classList.remove('is-3d');
  orbitHint.hidden = true;
  label.textContent = 'Diagram';
}

async function enable() {
  if (motion.matches || navigator.connection?.saveData || player || pending || !visible) return;
  pending = true;
  try {
    const { createScene } = await import('./scene.js');
    if (motion.matches || !visible) return;
    player = createScene(view, stage, staticView, select, paused);
    if (player) {
      view.classList.add('is-3d');
      orbitHint.hidden = false;
      label.textContent = 'Live 3D';
    }
  } catch {
    staticView();
  } finally {
    pending = false;
  }
}

const observer = new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  player?.setVisible(visible);
  updateMotion();
  if (visible) enable();
}, { rootMargin: '32px' });
observer.observe(view);
motion.addEventListener('change', () => {
  paused = motion.matches;
  if (paused) staticView();
  updateMotion();
  if (!paused) enable();
});

// Motion polish: scroll progress, reveal-on-scroll, pointer glow (desktop only)
const progress = document.createElement('div');
progress.className = 'scroll-progress';
progress.setAttribute('aria-hidden', 'true');
document.body.prepend(progress);
const onScroll = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.setProperty('--scroll', max > 0 ? String(scrollY / max) : '0');
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

const revealTargets = document.querySelectorAll(
  '.proof-cell, .section-head, .work-card, .job, .direction, .stack-card, .foot > *'
);
if (!motion.matches && 'IntersectionObserver' in window) {
  const revealer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        revealer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  revealTargets.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.setProperty('--d', `${(i % 4) * 0.07}s`);
    revealer.observe(el);
  });
}

if (matchMedia('(hover: hover) and (pointer: fine)').matches && !motion.matches) {
  addEventListener('pointermove', event => {
    document.body.style.setProperty('--mx', `${(event.clientX / innerWidth) * 100}%`);
    document.body.style.setProperty('--my', `${(event.clientY / innerHeight) * 100}%`);
  }, { passive: true });
  for (const card of document.querySelectorAll('.work-card')) {
    card.addEventListener('pointermove', event => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--cx', `${event.clientX - r.left}px`);
      card.style.setProperty('--cy', `${event.clientY - r.top}px`);
    }, { passive: true });
  }
}

// Auto-advance Signal Room until the visitor interacts
let autoTimer;
let userTouched = false;
controls.addEventListener('pointerdown', () => { userTouched = true; clearInterval(autoTimer); }, { once: true });
if (!motion.matches) {
  autoTimer = setInterval(() => {
    if (!userTouched && visible && !paused && !document.hidden) select((stage + 1) % steps.length);
  }, 3600);
}

// Scrollspy: highlight current section in nav
const navLinks = [...document.querySelectorAll('.top nav a[href^="#"]')];
const spy = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      navLinks.forEach(a => { if (a.hash === `#${entry.target.id}`) a.setAttribute('aria-current','true'); else a.removeAttribute('aria-current'); });
    }
  }
}, { rootMargin: '-38% 0px -55% 0px' });
for (const id of ['work', 'experience', 'stack', 'connect']) {
  const el = document.getElementById(id);
  if (el) spy.observe(el);
}

// Reveal fallback: never leave content hidden
setTimeout(() => document.querySelectorAll('.reveal:not(.in)').forEach(el => {
  const r = el.getBoundingClientRect();
  if (r.top < innerHeight) el.classList.add('in');
}), 1600);

// Magnetic primary CTA (desktop, motion-safe)
if (matchMedia('(hover: hover) and (pointer: fine)').matches && !motion.matches) {
  for (const btn of document.querySelectorAll('.primary')) {
    btn.addEventListener('pointermove', e => {
      const r = btn.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) / r.width;
      const y = (e.clientY - r.top - r.height / 2) / r.height;
      btn.style.transform = `translate(${x * 7}px, ${y * 5 - 2}px)`;
    }, { passive: true });
    btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
  }
}

// Theme toggle (persisted)
const themeBtn = document.getElementById('theme-toggle');
function syncThemeBtn() {
  const light = document.documentElement.dataset.theme === 'light';
  if (themeBtn) { themeBtn.textContent = light ? '☾' : '☀'; themeBtn.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme'); }
}
syncThemeBtn();
themeBtn?.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch {}
  syncThemeBtn();
});
