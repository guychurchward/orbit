import './styles/base.css';

let activeMode = null;
let modeModule = null;

// ── Splash mode-card click ────────────────────────────────────────────────────
document.querySelectorAll('.globe-node').forEach(node => {
  node.addEventListener('click', () => enterMode(node.dataset.mode));
});

document.getElementById('backBtn').addEventListener('click', goHome);
document.querySelector('.logo').addEventListener('click', goHome);

async function enterMode(mode) {
  const splash = document.getElementById('splash');
  splash.classList.add('fade-out');
  await sleep(500);
  splash.style.display = 'none';
  splash.classList.remove('fade-out');

  document.getElementById('appShell').classList.remove('hidden');
  await activateMode(mode);
}

async function activateMode(mode) {
  // Unmount current mode
  if (modeModule?.unmount) modeModule.unmount();
  modeModule = null;
  activeMode = mode;

  // Update badge
  const badge = document.getElementById('modeBadge');
  badge.textContent = mode.toUpperCase();
  badge.className = 'mode-badge ' + mode;

  // Hide all mode containers
  document.querySelectorAll('.mode-app').forEach(el => el.classList.add('hidden'));

  // Clear header slot
  const headerSlot = document.getElementById('modeHeaderSlot');
  headerSlot.innerHTML = '';

  // Lazy-load and mount the mode
  const container = document.getElementById(mode + 'App');
  container.classList.remove('hidden');

  if (mode === 'candidate') {
    const mod = await import('./modes/candidate/index.js');
    modeModule = mod;
    mod.mount(container, headerSlot);
  } else if (mode === 'recruiter') {
    const mod = await import('./modes/recruiter/index.js');
    modeModule = mod;
    mod.mount(container, headerSlot);
  } else if (mode === 'strategic') {
    const mod = await import('./modes/strategic/index.js');
    modeModule = mod;
    mod.mount(container, headerSlot);
  } else if (mode === 'profile') {
    const mod = await import('./modes/profile/index.js');
    modeModule = mod;
    mod.mount(container, headerSlot);
  }
}

async function goHome() {
  if (modeModule?.unmount) modeModule.unmount();
  modeModule = null;

  document.getElementById('appShell').classList.add('hidden');
  document.querySelectorAll('.mode-app').forEach(el => el.classList.add('hidden'));

  const splash = document.getElementById('splash');
  splash.style.display = 'flex';
  splash.style.opacity = '0';
  await sleep(10);
  splash.style.transition = 'opacity .4s';
  splash.style.opacity = '1';
  setTimeout(() => { splash.style.transition = ''; }, 500);
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
