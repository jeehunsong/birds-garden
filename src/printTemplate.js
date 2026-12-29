import {
  BIRD_SPECIES_LIST,
  BIRD_SPECIES,
  getSpeciesConfig,
  drawBirdOutline,
} from './birdTemplates.js';

function drawCornerMarker(ctx, cx, cy, size) {
  const half = size * 0.5;
  ctx.fillStyle = '#000000';
  ctx.fillRect(cx - half, cy - half, size, size);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cx - half * 0.64, cy - half * 0.64, size * 0.64, size * 0.64);
  ctx.fillStyle = '#000000';
  ctx.fillRect(cx - half * 0.34, cy - half * 0.34, size * 0.34, size * 0.34);
}

/**
 * Render a high-resolution printable A4 coloring sheet (1485 × 2100 px)
 * for any of the 4 bird species.
 */
export function renderPrintableSheetCanvas(species = 'peacock') {
  const cfg = getSpeciesConfig(species);
  const W = 1485;
  const H = 2100;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = '#4e3524';
  ctx.textAlign = 'center';
  ctx.font = 'bold 64px "Jua", "Nunito", sans-serif';
  ctx.fillText(`나만의 3D ${cfg.name} 색칠 도안`, W / 2, 165);

  ctx.fillStyle = '#7c6250';
  ctx.font = '600 32px "Nunito", sans-serif';
  ctx.fillText('검은색 네모(모서리 마커) 4개는 칠하지 말아 주세요!', W / 2, 228);

  const frameSize = 1220;
  const frameX = (W - frameSize) / 2;
  const frameY = 360;

  ctx.save();
  ctx.strokeStyle = '#d4c3b3';
  ctx.lineWidth = 4;
  ctx.setLineDash([18, 14]);
  ctx.strokeRect(frameX, frameY, frameSize, frameSize);
  ctx.restore();

  ctx.save();
  ctx.translate(frameX + 40, frameY + 40);
  drawBirdOutline(ctx, cfg.id, frameSize - 80, {
    fillWhite: true,
    includeFaceGuides: true,
    lineWidth: 11,
    strokeColor: '#2d1e14',
  });
  ctx.restore();

  const markerSize = 96;
  drawCornerMarker(ctx, frameX, frameY, markerSize);
  drawCornerMarker(ctx, frameX + frameSize, frameY, markerSize);
  drawCornerMarker(ctx, frameX, frameY + frameSize, markerSize);
  drawCornerMarker(ctx, frameX + frameSize, frameY + frameSize, markerSize);

  ctx.fillStyle = '#6c5646';
  ctx.font = 'bold 34px "Jua", "Nunito", sans-serif';
  ctx.fillText(`다 칠한 뒤 아이패드 [사진 찍기]로 찍으면 3D ${cfg.name} 친구가 태어나요!`, W / 2, 1740);

  ctx.fillStyle = '#a48f7e';
  ctx.font = '600 26px "Nunito", sans-serif';
  ctx.fillText('• 크레파스나 색연필로 진하게 칠할수록 3D 정원에서 더 예쁘게 보여요.', W / 2, 1810);
  ctx.fillText('• 밝은 곳에서 그림자가 안 지게 정면으로 찍어 주세요.', W / 2, 1858);

  return c;
}

/**
 * Printable A4 template preview modal with species switcher, Print, and PNG Download.
 */
export class PrintModal {
  constructor(root, soundEngine) {
    this.root = root;
    this.sound = soundEngine;
    this.species = 'peacock';
    this.dataUrls = {};
    this._buildDom();
    this._bindEvents();
  }

  _buildDom() {
    this.root.innerHTML = `
      <div id="print-modal" class="studio-overlay hidden" role="dialog" aria-modal="true" aria-label="A4 도안 인쇄">
        <div class="studio-topbar">
          <button id="prt-btn-close" class="studio-pill-btn btn-soft" type="button">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            <span>돌아가기</span>
          </button>

          <div class="studio-topbar-center">
            <div class="species-chips" id="prt-species-chips" role="tablist" aria-label="인쇄할 새 도안 선택">
              ${BIRD_SPECIES_LIST.map((id) => {
                const sp = BIRD_SPECIES[id];
                return `
                  <button
                    class="species-chip ${id === this.species ? 'active' : ''}"
                    data-species="${id}"
                    type="button"
                    role="tab"
                    aria-selected="${id === this.species ? 'true' : 'false'}"
                  >
                    <span aria-hidden="true">${sp.emoji}</span>
                    <span>${sp.shortName}</span>
                  </button>`;
              }).join('')}
            </div>
          </div>

          <div class="prt-actions">
            <button id="prt-btn-download" class="studio-pill-btn btn-soft" type="button">이미지 저장</button>
            <button id="prt-btn-print" class="studio-pill-btn btn-magic" type="button">바로 인쇄</button>
          </div>
        </div>
        <div class="print-stage">
          <div class="print-card">
            <img id="prt-preview-img" alt="네 모서리 마커가 있는 A4 새 색칠 도안" />
          </div>
          <p class="print-tip">인쇄한 종이에 크레파스·색연필로 칠하고 <strong>[사진 찍기]</strong>로 스캔하면 3D 새 친구가 마법 알에서 깨어나요!</p>
        </div>
      </div>
      <div id="printable-sheet" class="printable-only">
        <img id="prt-sheet-img" alt="" />
      </div>
    `;

    this.overlay = this.root.querySelector('#print-modal');
    this.previewImg = this.root.querySelector('#prt-preview-img');
    this.sheetImg = this.root.querySelector('#prt-sheet-img');
  }

  _ensureRendered(species = this.species) {
    if (!this.dataUrls[species]) {
      const canvas = renderPrintableSheetCanvas(species);
      this.dataUrls[species] = canvas.toDataURL('image/png');
    }
    const url = this.dataUrls[species];
    this.previewImg.src = url;
    this.sheetImg.src = url;
    return url;
  }

  setSpecies(species) {
    if (!BIRD_SPECIES[species]) return;
    this.species = species;
    this.root.querySelectorAll('#prt-species-chips .species-chip').forEach((btn) => {
      const active = btn.dataset.species === species;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    this._ensureRendered(species);
  }

  _bindEvents() {
    this.root.querySelector('#prt-btn-close').addEventListener('click', () => {
      this.sound.playPop(0.85);
      this.close();
    });

    this.root.querySelectorAll('#prt-species-chips .species-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.sound.playPop(1.1);
        this.setSpecies(btn.dataset.species);
      });
    });

    this.root.querySelector('#prt-btn-download').addEventListener('click', () => {
      const url = this._ensureRendered(this.species);
      this.sound.playPop(1.1);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${this.species}-coloring-sheet-a4.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    });

    this.root.querySelector('#prt-btn-print').addEventListener('click', () => {
      this._ensureRendered(this.species);
      this.sound.playPop(1.15);
      window.print();
    });
  }

  open(species = this.species) {
    this.setSpecies(species);
    this.overlay.classList.remove('hidden');
  }

  close() {
    this.overlay.classList.add('hidden');
  }
}
