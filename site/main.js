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
