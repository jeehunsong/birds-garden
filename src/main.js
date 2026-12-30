import './style.css';
import {
  BIRD_SPECIES_LIST,
  createSampleBirdCanvas,
  extractBirdTextures,
} from './birdTemplates.js';
import { SoundEngine } from './soundEngine.js';
import { GardenScene } from './gardenScene.js';
import { ColoringModal } from './coloringModal.js';
import { ScannerModal } from './scannerModal.js';
import { PrintModal } from './printTemplate.js';

const sound = new SoundEngine();

// DOM references
const gardenContainer = document.getElementById('garden-container');
const countText = document.getElementById('bird-count-text');
const hatchToast = document.getElementById('hatch-toast');
const hatchToastText = document.getElementById('hatch-toast-text');
const chooserModal = document.getElementById('chooser-modal');
const btnAdd = document.getElementById('btn-add-bird');
const btnCloseChooser = document.getElementById('btn-close-chooser');
const btnOpenDraw = document.getElementById('btn-open-draw');
const btnOpenScan = document.getElementById('btn-open-scan');
const btnOpenPrint = document.getElementById('btn-open-print');
const btnReset = document.getElementById('btn-reset-garden');
const btnSound = document.getElementById('btn-sound-toggle');
const iconSoundOn = document.getElementById('icon-sound-on');
const iconSoundOff = document.getElementById('icon-sound-off');
const speciesCards = document.querySelectorAll('#chooser-species-grid .species-card');

let selectedSpecies = 'peacock';

function setSelectedSpecies(species) {
  selectedSpecies = species;
  speciesCards.forEach((card) => {
    const active = card.dataset.species === species;
    card.classList.toggle('active', active);
    card.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
}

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

// Callback when a child finishes drawing OR scanning any bird
function handleNewBird(textures) {
  chooserModal.classList.add('hidden');
  garden.spawnBirdWithHatch(textures);
}

// Mount studio modals
const coloringModal = new ColoringModal(
  document.getElementById('coloring-root'),
  sound,
  handleNewBird
);
const scannerModal = new ScannerModal(
  document.getElementById('scanner-root'),
  sound,
  handleNewBird
);
const printModal = new PrintModal(
  document.getElementById('print-root'),
  sound
);

// Species selection inside unified Chooser modal
speciesCards.forEach((card) => {
  card.addEventListener('click', () => {
    sound.unlock();
    sound.playPop(1.12);
    setSelectedSpecies(card.dataset.species);
  });
});

// HUD Interactions
btnAdd.addEventListener('click', () => {
  sound.unlock();
  sound.playPop(1.1);
  chooserModal.classList.remove('hidden');
});

btnCloseChooser.addEventListener('click', () => {
  sound.playPop(0.85);
  chooserModal.classList.add('hidden');
});

chooserModal.addEventListener('click', (e) => {
  if (e.target === chooserModal) {
    sound.playPop(0.85);
    chooserModal.classList.add('hidden');
  }
});

btnOpenDraw.addEventListener('click', () => {
  sound.playPop(1.15);
  chooserModal.classList.add('hidden');
  coloringModal.open(selectedSpecies);
});

btnOpenScan.addEventListener('click', () => {
  sound.playPop(1.15);
  chooserModal.classList.add('hidden');
  scannerModal.open(selectedSpecies);
});

btnOpenPrint.addEventListener('click', () => {
  sound.playPop(1.15);
  chooserModal.classList.add('hidden');
  printModal.open(selectedSpecies);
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
  openDraw: (sp = 'peacock') => coloringModal.open(sp),
  openScan: (sp = 'peacock') => scannerModal.open(sp),
  openPrint: (sp = 'peacock') => printModal.open(sp),
  spawnSampleHatch: (species = 'duck', variant = 0) => {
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
