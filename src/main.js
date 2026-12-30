import './style.css';
import {
  BIRD_SPECIES_LIST,
  createSampleBirdCanvas,
  extractBirdTextures,
} from './birdTemplates.js';
import { SoundEngine } from './soundEngine.js';
import { GardenScene } from './gardenScene.js';
import { ColoringModal } from './coloringModal.js';

const sound = new SoundEngine();

// DOM references
const gardenContainer = document.getElementById('garden-container');
const countText = document.getElementById('bird-count-text');
const hatchToast = document.getElementById('hatch-toast');
const hatchToastText = document.getElementById('hatch-toast-text');
const btnAdd = document.getElementById('btn-add-bird');
const btnReset = document.getElementById('btn-reset-garden');
const btnSound = document.getElementById('btn-sound-toggle');
const iconSoundOn = document.getElementById('icon-sound-on');
const iconSoundOff = document.getElementById('icon-sound-off');

// Default to male peacock, then remember whichever bird was last added!
let lastAddedSpecies = 'peacock';

function buildStarterFlock(variant = 0) {
  return BIRD_SPECIES_LIST.map((sp) =>
    extractBirdTextures(sp, createSampleBirdCanvas(sp, variant))
  );
}

// Initialize 3D Forest Garden
const garden = new GardenScene(gardenContainer, sound, {
  onCountChange(count) {
    countText.textContent = String(count);
  },
  onHatchBanner(message) {
    if (!message) {
      hatchToast.classList.add('hidden');
      return;
    }
    hatchToastText.textContent = message;
    hatchToast.classList.remove('hidden');
  },
});

// Start with 1 pre-painted bird of each of the 4 species (4 total!)
garden.resetGarden(buildStarterFlock(0));

// Callback when a child finishes drawing a bird
function handleNewBird(textures) {
  if (textures?.species) {
    lastAddedSpecies = textures.species;
  }
  garden.spawnBirdWithHatch(textures);
}

// Mount Coloring Studio modal
const coloringModal = new ColoringModal(
  document.getElementById('coloring-root'),
  sound,
  handleNewBird
);

// HUD Interactions — tap '+' to open Coloring Studio directly on last added bird (default: peacock)
btnAdd.addEventListener('click', () => {
  sound.unlock();
  sound.playPop(1.1);
  coloringModal.open(lastAddedSpecies);
});

btnSound.addEventListener('click', () => {
  sound.unlock();
  const nextMuted = !sound.isMuted();
  sound.setMuted(nextMuted);
  btnSound.setAttribute('aria-pressed', nextMuted ? 'false' : 'true');
  iconSoundOn.classList.toggle('hidden', nextMuted);
  iconSoundOff.classList.toggle('hidden', !nextMuted);
  if (!nextMuted) sound.playPop(1.0);
});

btnReset.addEventListener('click', () => {
  sound.unlock();
  sound.playPop(0.9);
  const variant = Math.floor(Math.random() * 2);
  garden.resetGarden(buildStarterFlock(variant));
});

// Expose subtle debug hook for easy verification
window.__birdsGarden = {
  getCount: () => garden.birds.length,
  getSpeciesList: () => garden.birds.map((b) => b.species),
  getLastAddedSpecies: () => lastAddedSpecies,
  openDraw: (sp = lastAddedSpecies) => coloringModal.open(sp),
  spawnSampleHatch: (species = 'duck', variant = 0) => {
    lastAddedSpecies = species;
    const tex = extractBirdTextures(species, createSampleBirdCanvas(species, variant));
    garden.spawnBirdWithHatch(tex);
  },
};

// Prevent iPadOS/iOS Safari accidental double-tap & pinch-to-zoom
for (const evt of ['gesturestart', 'gesturechange', 'gestureend']) {
  document.addEventListener(evt, (e) => e.preventDefault(), { passive: false });
}
document.addEventListener(
  'touchstart',
  (e) => {
    if (e.touches.length > 1) {
      e.preventDefault();
    }
  },
  { passive: false }
);
document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });

// Register Service Worker safely for iPad Home Screen PWA
if (
  'serviceWorker' in navigator &&
  (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')
) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
