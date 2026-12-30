import {
  TEMPLATE_SIZE,
  BIRD_SPECIES_LIST,
  BIRD_SPECIES,
  BIRD_ICONS_SVG,
  clipToBirdMask,
  drawBirdOutline,
  buildRegionMap,
  fillRegionOnCanvas,
  extractBirdTextures,
} from './birdTemplates.js';

const PALETTE = [
  { hex: '#ff595e', name: '빨강' },
  { hex: '#ff924c', name: '주황' },
  { hex: '#ffd166', name: '노랑' },
  { hex: '#8ac926', name: '연두' },
  { hex: '#2ec4b6', name: '민트' },
  { hex: '#1982c4', name: '파랑' },
  { hex: '#6a4c93', name: '보라' },
  { hex: '#ff7eb6', name: '분홍' },
  { hex: '#a0e7e5', name: '하늘' },
  { hex: '#ffe5b4', name: '살구' },
  { hex: '#8d5524', name: '갈색' },
  { hex: '#3d342e', name: '까망' },
];

const BRUSH_SIZES = [
  { id: 'sm', px: 18, dot: 12 },
  { id: 'md', px: 36, dot: 20 },
  { id: 'lg', px: 64, dot: 28 },
];

const MAX_UNDO = 20;

/**
 * Fullscreen iPad Apple Pencil coloring-book modal supporting all 4 bird species.
 */
export class ColoringModal {
  constructor(root, soundEngine, onComplete) {
    this.root = root;
    this.sound = soundEngine;
    this.onComplete = onComplete;

    this.species = 'peacock';
    this.regionMaps = {};
    this.tool = 'crayon'; // 'crayon' | 'brush' | 'bucket' | 'eraser'
    this.color = PALETTE[4].hex;
    this.sizeIdx = 1;
    this.palmRejection = false;
    this.penDetected = false;
    this.activePointerId = null;
    this.lastPt = null;
    this.undoStack = [];
    this.isOpen = false;
    this.grainPattern = null;

    this._buildDom();
    this._bindEvents();
  }

  _buildDom() {
    this.root.innerHTML = `
      <div id="coloring-modal" class="studio-overlay hidden" role="dialog" aria-modal="true" aria-label="새 친구 색칠하기">
        <div class="studio-topbar">
          <button id="col-btn-close" class="studio-pill-btn btn-soft" type="button" aria-label="정원으로 돌아가기">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            <span>돌아가기</span>
          </button>

          <div class="studio-topbar-center">
            <div class="species-chips" id="col-species-chips" role="tablist" aria-label="새 종류 선택">
              ${BIRD_SPECIES_LIST.map((id) => {
                const sp = BIRD_SPECIES[id];
                return `
                  <button
                    class="species-chip species-chip-icon-only ${id === this.species ? 'active' : ''}"
                    data-species="${id}"
                    type="button"
                    role="tab"
                    aria-label="${sp.name}"
                    title="${sp.name}"
                    aria-selected="${id === this.species ? 'true' : 'false'}"
                  >
                    ${BIRD_ICONS_SVG[id]}
                  </button>`;
              }).join('')}
            </div>

            <button id="col-btn-palm" class="studio-chip-btn" type="button" aria-pressed="false" title="손바닥 터치 무시">
              <span class="chip-icon" aria-hidden="true">✏️</span>
              <span id="col-palm-label">펜·손가락</span>
            </button>
            <button id="col-btn-undo" class="icon-btn icon-btn-sm" type="button" aria-label="되돌리기" title="되돌리기">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 14L4 9l5-5" />
                <path d="M20 20v-7a4 4 0 0 0-4-4H4" />
              </svg>
            </button>
            <button id="col-btn-clear" class="icon-btn icon-btn-sm" type="button" aria-label="모두 지우기" title="모두 지우기">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                <path d="M10 11v6M14 11v6" />
              </svg>
            </button>
          </div>

          <button id="col-btn-done" class="studio-pill-btn btn-magic" type="button">
            <span>완성!</span>
            <span aria-hidden="true">✨</span>
          </button>
        </div>

        <div class="studio-workspace">
          <!-- Left Tool Dock -->
          <aside class="tool-dock" aria-label="그리기 도구">
            <button class="tool-btn active" data-tool="crayon" type="button" aria-label="크레파스" title="크레파스">
              <svg viewBox="0 0 36 36" width="30" height="30">
                <path d="M6 30l4-10L24 6l6 6-14 14-10 4z" fill="#ff9f43" stroke="#4e3524" stroke-width="2.5" stroke-linejoin="round"/>
                <path d="M22 8l6 6" stroke="#4e3524" stroke-width="2.5"/>
                <path d="M10 20l6 6" stroke="#4e3524" stroke-width="2.5"/>
              </svg>
              <span>크레파스</span>
            </button>
            <button class="tool-btn" data-tool="brush" type="button" aria-label="붓" title="부드러운 붓">
              <svg viewBox="0 0 36 36" width="30" height="30">
                <path d="M26 5l5 5-13 13-5-5L26 5z" fill="#54a0ff" stroke="#4e3524" stroke-width="2.4" stroke-linejoin="round"/>
                <path d="M13 18c-5 0-8 5-7 12 6 1 12-2 12-7l-5-5z" fill="#ff6b6b" stroke="#4e3524" stroke-width="2.4" stroke-linejoin="round"/>
              </svg>
              <span>붓</span>
            </button>
            <button class="tool-btn" data-tool="bucket" type="button" aria-label="채우기" title="한 번에 채우기">
              <svg viewBox="0 0 36 36" width="30" height="30">
                <path d="M17 7l10 10-9 9L8 16 17 7z" fill="#ffd166" stroke="#4e3524" stroke-width="2.5" stroke-linejoin="round"/>
                <path d="M27 20c3 3 4 6 2 8s-5 1-5-2 2-5 3-6z" fill="#2ec4b6" stroke="#4e3524" stroke-width="2.2"/>
                <path d="M13 11V7a4 4 0 0 1 8 0v2" fill="none" stroke="#4e3524" stroke-width="2.4"/>
              </svg>
              <span>채우기</span>
            </button>
            <button class="tool-btn" data-tool="eraser" type="button" aria-label="지우개" title="지우개">
              <svg viewBox="0 0 36 36" width="30" height="30">
                <path d="M10 28l-4-4 14-14 10 10-10 10H10z" fill="#ffb3c6" stroke="#4e3524" stroke-width="2.5" stroke-linejoin="round"/>
                <line x1="14" y1="16" x2="24" y2="26" stroke="#4e3524" stroke-width="2.4"/>
              </svg>
              <span>지우개</span>
            </button>

            <div class="size-picker" aria-label="브러시 굵기">
              ${BRUSH_SIZES.map(
                (s, idx) => `
                <button class="size-btn ${idx === this.sizeIdx ? 'active' : ''}" data-size="${idx}" type="button" aria-label="굵기 ${idx + 1}">
                  <span style="width:${s.dot}px;height:${s.dot}px"></span>
                </button>`
              ).join('')}
            </div>
          </aside>

          <!-- Center Stacked Canvas -->
          <div class="canvas-stage">
            <div class="canvas-paper" id="col-paper">
              <canvas id="col-paint-canvas" width="${TEMPLATE_SIZE}" height="${TEMPLATE_SIZE}"></canvas>
              <canvas id="col-outline-canvas" width="${TEMPLATE_SIZE}" height="${TEMPLATE_SIZE}"></canvas>
            </div>
          </div>

          <!-- Right Rainbow Palette -->
          <aside class="palette-dock" aria-label="색상 고르기">
            ${PALETTE.map(
              (p) => `
              <button
                class="swatch-btn ${p.hex === this.color ? 'active' : ''}"
                data-color="${p.hex}"
                type="button"
                aria-label="${p.name}"
                title="${p.name}"
                style="--swatch:${p.hex}"
              ></button>`
            ).join('')}
          </aside>
        </div>
      </div>
    `;

    this.overlay = this.root.querySelector('#coloring-modal');
    this.paintCanvas = this.root.querySelector('#col-paint-canvas');
    this.outlineCanvas = this.root.querySelector('#col-outline-canvas');
    this.paintCtx = this.paintCanvas.getContext('2d', { willReadFrequently: true });
    this.outlineCtx = this.outlineCanvas.getContext('2d');
    this.btnUndo = this.root.querySelector('#col-btn-undo');
    this.btnPalm = this.root.querySelector('#col-btn-palm');
    this.palmLabel = this.root.querySelector('#col-palm-label');
    this.paperEl = this.root.querySelector('#col-paper');

    this._redrawOutline();
    this._resetPaper();
  }

  _redrawOutline() {
    this.outlineCtx.clearRect(0, 0, TEMPLATE_SIZE, TEMPLATE_SIZE);
    drawBirdOutline(this.outlineCtx, this.species, TEMPLATE_SIZE, {
      fillWhite: false,
      eraseUnderlay: true,
      includeFaceGuides: true,
      lineWidth: 9.5,
    });
  }

  _ensureRegionMap() {
    if (!this.regionMaps[this.species]) {
      this.regionMaps[this.species] = buildRegionMap(this.species, TEMPLATE_SIZE);
    }
    return this.regionMaps[this.species];
  }

  setSpecies(species, resetCanvas = true) {
    if (!BIRD_SPECIES[species]) return;
    this.species = species;
    this.root.querySelectorAll('#col-species-chips .species-chip').forEach((btn) => {
      const active = btn.dataset.species === species;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    this._redrawOutline();
    if (resetCanvas) {
      this._resetPaper();
    }
    if (!this.regionMaps[species]) {
      requestAnimationFrame(() => this._ensureRegionMap());
    }
  }

  _buildGrainPattern() {
    if (this.grainPattern) return this.grainPattern;
    const g = document.createElement('canvas');
    g.width = 96;
    g.height = 96;
    const ctx = g.getContext('2d');
    ctx.fillStyle = 'rgba(0,0,0,0)';
    ctx.fillRect(0, 0, 96, 96);
    for (let i = 0; i < 650; i++) {
      const x = Math.random() * 96;
      const y = Math.random() * 96;
      const r = 0.8 + Math.random() * 2.1;
      ctx.fillStyle = `rgba(255,255,255,${0.08 + Math.random() * 0.25})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    this.grainPattern = this.paintCtx.createPattern(g, 'repeat');
    return this.grainPattern;
  }

  _resetPaper() {
    this.paintCtx.save();
    this.paintCtx.setTransform(1, 0, 0, 1, 0, 0);
    this.paintCtx.fillStyle = '#fffdf8';
    this.paintCtx.fillRect(0, 0, TEMPLATE_SIZE, TEMPLATE_SIZE);

    clipToBirdMask(this.paintCtx, this.species, TEMPLATE_SIZE);
    this.paintCtx.fillStyle = '#ffffff';
    this.paintCtx.fillRect(0, 0, TEMPLATE_SIZE, TEMPLATE_SIZE);
    this.paintCtx.restore();

    this.undoStack = [];
    this._updateUndoBtn();
  }

  _pushUndo() {
    if (this.undoStack.length >= MAX_UNDO) {
      this.undoStack.shift();
    }
    this.undoStack.push(this.paintCtx.getImageData(0, 0, TEMPLATE_SIZE, TEMPLATE_SIZE));
    this._updateUndoBtn();
  }

  _updateUndoBtn() {
    if (this.btnUndo) {
      this.btnUndo.disabled = this.undoStack.length === 0;
    }
  }

  _updatePalmUI() {
    this.btnPalm.setAttribute('aria-pressed', this.palmRejection ? 'true' : 'false');
    this.btnPalm.classList.toggle('active', this.palmRejection);
    this.palmLabel.textContent = this.palmRejection ? '펜슬 전용' : '펜·손가락';
  }

  _canvasPoint(e) {
    const rect = this.paintCanvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * TEMPLATE_SIZE,
      y: ((e.clientY - rect.top) / rect.height) * TEMPLATE_SIZE,
    };
  }

  _drawCrayonSegment(from, to, radius, color) {
    const ctx = this.paintCtx;
    const dist = Math.hypot(to.x - from.x, to.y - from.y);
    const step = Math.max(2.5, radius * 0.24);
    const steps = Math.max(1, Math.ceil(dist / step));

    ctx.save();
    clipToBirdMask(ctx, this.species, TEMPLATE_SIZE);
    ctx.fillStyle = color;

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = from.x + (to.x - from.x) * t;
      const cy = from.y + (to.y - from.y) * t;

      ctx.globalAlpha = 0.58;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.85, 0, Math.PI * 2);
      ctx.fill();

      const dots = Math.max(5, Math.floor(radius * 0.48));
      for (let d = 0; d < dots; d++) {
        const a = Math.random() * Math.PI * 2;
        const rr = Math.sqrt(Math.random()) * radius * 1.06;
        const sx = cx + Math.cos(a) * rr;
        const sy = cy + Math.sin(a) * rr;
        ctx.globalAlpha = 0.28 + Math.random() * 0.55;
        ctx.beginPath();
        ctx.arc(sx, sy, 1.4 + Math.random() * 3.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const grain = this._buildGrainPattern();
    if (grain) {
      ctx.globalAlpha = 0.2;
      ctx.fillStyle = grain;
      ctx.beginPath();
      ctx.arc(to.x, to.y, radius * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawBrushSegment(from, to, width, color) {
    const ctx = this.paintCtx;
    ctx.save();
    clipToBirdMask(ctx, this.species, TEMPLATE_SIZE);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.restore();
  }

  _bindEvents() {
    this.root.querySelector('#col-btn-close').addEventListener('click', () => {
      this.sound.playPop(0.8);
      this.close();
    });

    this.root.querySelector('#col-btn-done').addEventListener('click', () => {
      this.sound.playPop(1.25);
      const textures = extractBirdTextures(this.species, this.paintCanvas);
      this.close();
      if (this.onComplete) this.onComplete(textures);
    });

    this.root.querySelectorAll('#col-species-chips .species-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sp = btn.dataset.species;
        if (sp === this.species) return;
        this.sound.playPop(1.1);
        this.setSpecies(sp, true);
      });
    });

    this.btnUndo.addEventListener('click', () => {
      if (this.undoStack.length === 0) return;
      this.sound.playPop(0.85);
      const prev = this.undoStack.pop();
      this.paintCtx.putImageData(prev, 0, 0);
      this._updateUndoBtn();
    });

    this.root.querySelector('#col-btn-clear').addEventListener('click', () => {
      this.sound.playPop(0.75);
      this._pushUndo();
      this.paintCtx.save();
      this.paintCtx.fillStyle = '#fffdf8';
      this.paintCtx.fillRect(0, 0, TEMPLATE_SIZE, TEMPLATE_SIZE);
      clipToBirdMask(this.paintCtx, this.species, TEMPLATE_SIZE);
      this.paintCtx.fillStyle = '#ffffff';
      this.paintCtx.fillRect(0, 0, TEMPLATE_SIZE, TEMPLATE_SIZE);
      this.paintCtx.restore();
    });

    this.btnPalm.addEventListener('click', () => {
      this.palmRejection = !this.palmRejection;
      this.sound.playPop(this.palmRejection ? 1.15 : 0.9);
      this._updatePalmUI();
    });

    this.root.querySelectorAll('.tool-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.tool = btn.dataset.tool;
        this.sound.playPop(1.05);
        this.root.querySelectorAll('.tool-btn').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    this.root.querySelectorAll('.size-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.sizeIdx = parseInt(btn.dataset.size, 10);
        this.sound.playPop(1.0 + this.sizeIdx * 0.1);
        this.root.querySelectorAll('.size-btn').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    this.root.querySelectorAll('.swatch-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.color = btn.dataset.color;
        if (this.tool === 'eraser') {
          this.tool = 'crayon';
          this.root.querySelectorAll('.tool-btn').forEach((b) => b.classList.toggle('active', b.dataset.tool === 'crayon'));
        }
        this.sound.playPop(1.1);
        this.root.querySelectorAll('.swatch-btn').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    const surface = this.paperEl;
    surface.addEventListener('pointerdown', (e) => {
      this.sound.unlock();
      if (!this.isOpen) return;

      if (e.pointerType === 'pen' && !this.penDetected) {
        this.penDetected = true;
        this.palmRejection = true;
        this._updatePalmUI();
      }
      if (this.palmRejection && e.pointerType === 'touch') {
        return;
      }
      if (this.activePointerId !== null) return;

      e.preventDefault();
      surface.setPointerCapture?.(e.pointerId);
      this.activePointerId = e.pointerId;

      const pt = this._canvasPoint(e);
      if (this.tool === 'bucket') {
        this._pushUndo();
        const regionMap = this._ensureRegionMap();
        const ix = Math.max(0, Math.min(TEMPLATE_SIZE - 1, Math.floor(pt.x)));
        const iy = Math.max(0, Math.min(TEMPLATE_SIZE - 1, Math.floor(pt.y)));
        const regionId = regionMap[iy * TEMPLATE_SIZE + ix];
        if (regionId) {
          fillRegionOnCanvas(this.paintCtx, regionMap, TEMPLATE_SIZE, regionId, this.color);
          this.sound.playBucketFill();
        }
        this.activePointerId = null;
        return;
      }

      this._pushUndo();
      this.lastPt = pt;
      this._applyStroke(pt, pt, e);
    });

    surface.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this.activePointerId || !this.lastPt) return;
      e.preventDefault();
      const events = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [e];
      for (const ce of events) {
        const pt = this._canvasPoint(ce);
        this._applyStroke(this.lastPt, pt, ce);
        this.lastPt = pt;
      }
    });

    const endStroke = (e) => {
      if (e.pointerId !== this.activePointerId) return;
      this.activePointerId = null;
      this.lastPt = null;
    };
    surface.addEventListener('pointerup', endStroke);
    surface.addEventListener('pointercancel', endStroke);
    surface.addEventListener('pointerleave', endStroke);
  }

  _applyStroke(from, to, e) {
    const basePx = BRUSH_SIZES[this.sizeIdx].px;
    const rawPressure = e.pointerType === 'pen' ? (e.pressure || 0.5) : 0.72;
    const pressureScale = 0.45 + rawPressure * 0.95;

    if (this.tool === 'crayon') {
      this._drawCrayonSegment(from, to, basePx * 0.52 * pressureScale, this.color);
    } else if (this.tool === 'brush') {
      this._drawBrushSegment(from, to, basePx * 1.05 * pressureScale, this.color);
    } else if (this.tool === 'eraser') {
      this._drawBrushSegment(from, to, basePx * 1.35, '#ffffff');
    }
  }

  open(species = this.species) {
    this.activePointerId = null;
    this.lastPt = null;
    this.isOpen = true;
    this.setSpecies(species, true);
    this.overlay.classList.remove('hidden');
  }

  close() {
    this.isOpen = false;
    this.activePointerId = null;
    this.lastPt = null;
    this.overlay.classList.add('hidden');
  }
}
