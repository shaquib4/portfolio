import { steps } from './steps.js';

const view = document.querySelector('#lab-view');
const plot = view.querySelector('svg');
const controls = document.querySelector('.lab-controls');
const caption = document.querySelector('#step-copy');
const label = document.querySelector('#view-label');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let stage = 0;
let player;
let pending;
let visible = false;

function select(i) {
  if (!Number.isInteger(i) || i < 0 || i >= steps.length) return;
  stage = i;
  plot.dataset.step = String(i);
  for (const button of controls.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(Number(button.dataset.step) === stage));
  }
  caption.textContent = steps[stage];
  player?.select(stage);
}

controls.addEventListener('click', event => {
  const button = event.target.closest('button[data-step]');
  if (button) select(Number(button.dataset.step));
});
controls.hidden = false;
select(0);

function staticView() {
  player?.dispose();
  player = undefined;
  view.classList.remove('is-3d');
  label.textContent = 'Static diagram';
}

async function enable() {
  if (motion.matches || navigator.connection?.saveData || player || pending || !visible) return;
  pending = true;
  try {
    const { createScene } = await import('./scene.js');
    if (motion.matches || !visible) return;
    player = createScene(view, stage, staticView);
    if (player) {
      view.classList.add('is-3d');
      label.textContent = 'Interactive 3D';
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
  if (visible) enable();
}, { rootMargin: '64px' });
observer.observe(view);
motion.addEventListener('change', () => motion.matches ? staticView() : enable());
