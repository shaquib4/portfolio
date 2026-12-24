import { steps } from './steps.js';

const view = document.querySelector('#lab-view');
const plot = view.querySelector('svg');
const controls = document.querySelector('.lab-controls');
const caption = document.querySelector('#step-copy');
const label = document.querySelector('#view-label');
const motionButton = document.querySelector('#motion');
const orbitHint = document.querySelector('#orbit-hint');
const runButton = document.querySelector('#run-sequence');
const activeLabel = view.querySelector('.view-caption');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
document.documentElement.classList.add('motion-ready');
const stageNames = ['Retrieve', 'Act', 'Verify'];
let stage = 0;
let player;
let pending;
let visible = false;
let paused = motion.matches;
let sequenceTimer = null;
let sequenceRunning = false;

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

function stopSequence() {
  if (!sequenceRunning) return;
  clearTimeout(sequenceTimer);
  sequenceTimer = null;
  sequenceRunning = false;
  runButton.classList.remove('running');
  runButton.innerHTML = 'Run sequence <span aria-hidden="true">▶</span>';
}
function runSequence() {
  if (sequenceRunning) { stopSequence(); return; }
  sequenceRunning = true;
  runButton.classList.add('running');
  runButton.innerHTML = 'Stop sequence <span aria-hidden="true">■</span>';
  select(0);
  let next = 1;
  const advance = () => {
    if (!sequenceRunning) return;
    if (next >= steps.length) { stopSequence(); return; }
    select(next++);
    sequenceTimer = setTimeout(advance, 2200);
  };
  sequenceTimer = setTimeout(advance, 2200);
}
function selectManually(i) {
  stopSequence();
  select(i);
}
runButton.addEventListener('click', runSequence);
runButton.hidden = false;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopSequence();
});
function updateMotion() {
  motionButton.hidden = motion.matches;
  motionButton.textContent = paused ? 'Resume motion' : 'Pause motion';
  view.classList.toggle('stop-motion', paused || !visible);
  player?.setPaused(paused);
}

controls.addEventListener('click', event => {
  const button = event.target.closest('button[data-step]');
  if (button) selectManually(Number(button.dataset.step));
});
motionButton.addEventListener('click', () => {
  paused = !paused;
  if (paused) stopSequence();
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
    player = createScene(view, stage, staticView, selectManually, paused);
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
  if (!visible) stopSequence();
  player?.setVisible(visible);
  updateMotion();
  if (visible) enable();
}, { rootMargin: '32px' });
observer.observe(view);
motion.addEventListener('change', () => {
  paused = motion.matches;
  if (paused) { stopSequence(); staticView(); }
  updateMotion();
  if (!paused) enable();
});

// The motion layer is progressive: content is never concealed while waiting for JS.
const revealTargets = document.querySelectorAll('.section-head, .work-card, .job-card, .stack-card, .direction, .foot > div:not(.copyright)');
if ('IntersectionObserver' in window && !motion.matches) {
  const reveals = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('arrived');
      reveals.unobserve(entry.target);
    }
  }, { threshold: .17, rootMargin: '0px 0px -12px 0px' });
  for (const target of revealTargets) reveals.observe(target);
}
// Update progress and active navigation at most once per animation frame.
const progress = document.querySelector('.reading-progress');
const navLinks = [...document.querySelectorAll('.top nav a[href^="#"]')];
const destinations = navLinks.map(link => document.querySelector(link.getAttribute('href')));
let scrollDirty = false;
function updateScroll() {
  scrollDirty = false;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0;
  progress.style.transform = 'scaleX(' + ratio + ')';
  const line = Math.min(160, window.innerHeight * .27);
  let active = -1;
  destinations.forEach((destination, i) => {
    if (destination && destination.getBoundingClientRect().top <= line) active = i;
  });
  if (ratio >= .985) active = navLinks.length - 1;
  navLinks.forEach((link, i) => {
    if (i === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
function scheduleScroll() {
  if (!scrollDirty) { scrollDirty = true; requestAnimationFrame(updateScroll); }
}
window.addEventListener('scroll', scheduleScroll, { passive: true });
window.addEventListener('resize', scheduleScroll, { passive: true });
updateScroll();
