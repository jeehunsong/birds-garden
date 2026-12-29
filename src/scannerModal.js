import {
  TEMPLATE_SIZE,
  BIRD_SPECIES_LIST,
  BIRD_SPECIES,
  drawBirdOutline,
  extractBirdTextures,
} from './birdTemplates.js';

function solveLinear8(A, b) {
  const n = 8;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > Math.abs(M[pivotRow][col])) pivotRow = r;
    }
    if (Math.abs(M[pivotRow][col]) < 1e-10) return null;
    if (pivotRow !== col) {
      [M[col], M[pivotRow]] = [M[pivotRow], M[col]];
    }
    const pv = M[col][col];
    for (let j = col; j <= n; j++) M[col][j] /= pv;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = M[r][col];
      for (let j = col; j <= n; j++) M[r][j] -= factor * M[col][j];
    }
  }
  return M.map((row) => row[n]);
}

function computeHomography(dst, src) {
  const A = [];
  const b = [];
  for (let i = 0; i < 4; i++) {
    const x = dst[i].x, y = dst[i].y;
    const u = src[i].x, v = src[i].y;
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]);
    b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]);
    b.push(v);
  }
  const h = solveLinear8(A, b);
  if (!h) return null;
  return [...h, 1];
}

function warpAndEnhancePaper(srcCanvas, corners, species = 'peacock') {
  const sw = srcCanvas.width;
  const sh = srcCanvas.height;
  const sctx = srcCanvas.getContext('2d', { willReadFrequently: true });
  const srcData = sctx.getImageData(0, 0, sw, sh).data;

  const outSize = 512;
  const dstQuad = [
    { x: 0, y: 0 },
    { x: outSize, y: 0 },
    { x: outSize, y: outSize },
    { x: 0, y: outSize },
  ];
  const H = computeHomography(dstQuad, corners);
  if (!H) return null;

  const warped = document.createElement('canvas');
  warped.width = outSize;
  warped.height = outSize;
  const wctx = warped.getContext('2d', { willReadFrequently: true });
  const outImg = wctx.createImageData(outSize, outSize);
  const od = outImg.data;

  for (let y = 0; y < outSize; y++) {
    for (let x = 0; x < outSize; x++) {
      const denom = H[6] * x + H[7] * y + H[8];
      const u = (H[0] * x + H[1] * y + H[2]) / denom;
      const v = (H[3] * x + H[4] * y + H[5]) / denom;
      const oi = (y * outSize + x) * 4;
      if (u < 0 || v < 0 || u >= sw - 1 || v >= sh - 1) {
        od[oi] = 255; od[oi + 1] = 255; od[oi + 2] = 255; od[oi + 3] = 255;
        continue;
      }
      const x0 = Math.floor(u), y0 = Math.floor(v);
      const fx = u - x0, fy = v - y0;
      const i00 = (y0 * sw + x0) * 4;
      const i10 = i00 + 4;
      const i01 = i00 + sw * 4;
      const i11 = i01 + 4;
      for (let c = 0; c < 3; c++) {
        const top = srcData[i00 + c] * (1 - fx) + srcData[i10 + c] * fx;
        const bot = srcData[i01 + c] * (1 - fx) + srcData[i11 + c] * fx;
        od[oi + c] = top * (1 - fy) + bot * fy;
      }
      od[oi + 3] = 255;
    }
  }
  wctx.putImageData(outImg, 0, 0);

  const grid = 16;
  const gCanvas = document.createElement('canvas');
  gCanvas.width = grid;
  gCanvas.height = grid;
  const gctx = gCanvas.getContext('2d', { willReadFrequently: true });
  gctx.drawImage(warped, 0, 0, grid, grid);
  const gd = gctx.getImageData(0, 0, grid, grid).data;

  const cellR = new Float32Array(grid * grid);
  const cellG = new Float32Array(grid * grid);
  const cellB = new Float32Array(grid * grid);
  const cw = outSize / grid;
  for (let gy = 0; gy < grid; gy++) {
    for (let gx = 0; gx < grid; gx++) {
      let maxL = 0, br = 220, bg = 220, bb = 220;
      for (let sy = 0; sy < 4; sy++) {
        for (let sx = 0; sx < 4; sx++) {
          const px = Math.min(outSize - 1, Math.floor((gx + (sx + 0.5) / 4) * cw));
          const py = Math.min(outSize - 1, Math.floor((gy + (sy + 0.5) / 4) * cw));
          const pi = (py * outSize + px) * 4;
          const lum = od[pi] * 0.299 + od[pi + 1] * 0.587 + od[pi + 2] * 0.114;
          if (lum > maxL) {
            maxL = lum;
            br = od[pi]; bg = od[pi + 1]; bb = od[pi + 2];
          }
        }
      }
      const idx = gy * grid + gx;
      const gi = idx * 4;
      cellR[idx] = Math.max(120, Math.max(br, gd[gi] * 1.05));
      cellG[idx] = Math.max(120, Math.max(bg, gd[gi + 1] * 1.05));
      cellB[idx] = Math.max(120, Math.max(bb, gd[gi + 2] * 1.05));
    }
  }

  const smoothGrid = (arr) => {
    const out = new Float32Array(arr.length);
    for (let y = 0; y < grid; y++) {
      for (let x = 0; x < grid; x++) {
        let sum = 0, cnt = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < grid && ny < grid) {
              sum += arr[ny * grid + nx];
              cnt++;
            }
          }
        }
        out[y * grid + x] = sum / cnt;
      }
    }
    return out;
  };
  const sR = smoothGrid(cellR);
  const sG = smoothGrid(cellG);
  const sB = smoothGrid(cellB);

  for (let y = 0; y < outSize; y++) {
    const gy = (y / outSize) * (grid - 1);
    const y0 = Math.floor(gy), y1 = Math.min(grid - 1, y0 + 1), fy = gy - y0;
    for (let x = 0; x < outSize; x++) {
      const gx = (x / outSize) * (grid - 1);
      const x0 = Math.floor(gx), x1 = Math.min(grid - 1, x0 + 1), fx = gx - x0;
      const sample = (arr) => {
        const i00 = y0 * grid + x0, i10 = y0 * grid + x1;
        const i01 = y1 * grid + x0, i11 = y1 * grid + x1;
        return (arr[i00] * (1 - fx) + arr[i10] * fx) * (1 - fy) +
               (arr[i01] * (1 - fx) + arr[i11] * fx) * fy;
      };
      const i = (y * outSize + x) * 4;
      let r = (od[i] / sample(sR)) * 255;
      let g = (od[i + 1] / sample(sG)) * 255;
      let b = (od[i + 2] / sample(sB)) * 255;

      const lum = r * 0.299 + g * 0.587 + b * 0.114;
      const satBoost = 1.38;
      r = lum + (r - lum) * satBoost;
      g = lum + (g - lum) * satBoost;
      b = lum + (b - lum) * satBoost;

      if (lum > 228 && Math.max(r, g, b) - Math.min(r, g, b) < 28) {
        r = 255; g = 255; b = 255;
      }

      od[i] = Math.max(0, Math.min(255, r));
      od[i + 1] = Math.max(0, Math.min(255, g));
      od[i + 2] = Math.max(0, Math.min(255, b));
    }
  }
  wctx.putImageData(outImg, 0, 0);

  const finalCanvas = document.createElement('canvas');
  finalCanvas.width = TEMPLATE_SIZE;
  finalCanvas.height = TEMPLATE_SIZE;
  const fctx = finalCanvas.getContext('2d');
  fctx.fillStyle = '#ffffff';
  fctx.fillRect(0, 0, TEMPLATE_SIZE, TEMPLATE_SIZE);

  const pad = Math.round(outSize * (40 / 1220));
  fctx.drawImage(warped, pad, pad, outSize - pad * 2, outSize - pad * 2, 0, 0, TEMPLATE_SIZE, TEMPLATE_SIZE);

  drawBirdOutline(fctx, species, TEMPLATE_SIZE, {
    fillWhite: false,
    includeFaceGuides: false,
    lineWidth: 6,
    strokeColor: 'rgba(78, 53, 36, 0.35)',
  });
  return finalCanvas;
}

function autoDetectCorners(canvas) {
  const dw = 240;
  const dh = Math.round((canvas.height / canvas.width) * dw);
  const tmp = document.createElement('canvas');
  tmp.width = dw;
  tmp.height = dh;
  const ctx = tmp.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(canvas, 0, 0, dw, dh);
  const d = ctx.getImageData(0, 0, dw, dh).data;

  const gray = new Uint8Array(dw * dh);
  for (let i = 0; i < dw * dh; i++) {
    gray[i] = Math.round(d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114);
  }

  let sum = 0;
  for (let i = 0; i < gray.length; i++) sum += gray[i];
  const avg = sum / gray.length;
  const darkThresh = Math.max(45, Math.min(125, avg * 0.55));

  const searchQuadrant = (qx0, qy0, qx1, qy1, fallback) => {
    const win = 9;
    let bestScore = -1;
    let best = null;
    for (let y = Math.max(win, qy0); y < Math.min(dh - win, qy1); y += 3) {
      for (let x = Math.max(win, qx0); x < Math.min(dw - win, qx1); x += 3) {
        if (gray[y * dw + x] > darkThresh + 25) continue;
        let darkRing = 0, ringCnt = 0;
        let brightInner = 0, innerCnt = 0;
        for (let dy = -win; dy <= win; dy += 2) {
          for (let dx = -win; dx <= win; dx += 2) {
            const dist = Math.max(Math.abs(dx), Math.abs(dy));
            const val = gray[(y + dy) * dw + (x + dx)];
            if (dist >= win - 2) {
              ringCnt++;
              if (val < darkThresh + 20) darkRing++;
            } else if (dist >= 3 && dist <= 5) {
              innerCnt++;
              if (val > avg * 0.9) brightInner++;
            }
          }
        }
        const score = (darkRing / Math.max(1, ringCnt)) * 0.55 + (brightInner / Math.max(1, innerCnt)) * 0.45;
        if (score > 0.62 && score > bestScore) {
          bestScore = score;
          best = { x: (x / dw) * canvas.width, y: (y / dh) * canvas.height };
        }
      }
    }
    return best || fallback;
  };

  const marginX = canvas.width * 0.14;
  const marginY = canvas.height * 0.14;
  const halfW = Math.floor(dw / 2);
  const halfH = Math.floor(dh / 2);

  return [
    searchQuadrant(0, 0, halfW, halfH, { x: marginX, y: marginY }),
    searchQuadrant(halfW, 0, dw, halfH, { x: canvas.width - marginX, y: marginY }),
    searchQuadrant(halfW, halfH, dw, dh, { x: canvas.width - marginX, y: canvas.height - marginY }),
    searchQuadrant(0, halfH, halfW, dh, { x: marginX, y: canvas.height - marginY }),
  ];
}

/**
 * Paper Photo Scanner Modal supporting all 4 bird species.
 */
export class ScannerModal {
  constructor(root, soundEngine, onComplete) {
    this.root = root;
    this.sound = soundEngine;
    this.onComplete = onComplete;
    this.species = 'peacock';
    this.stream = null;
    this.srcCanvas = null;
    this.corners = [];
    this.draggingIdx = -1;
    this.enhancedCanvas = null;
    this.step = 'capture';

    this._buildDom();
    this._bindEvents();
  }

  _buildDom() {
    this.root.innerHTML = `
      <div id="scanner-modal" class="studio-overlay hidden" role="dialog" aria-modal="true" aria-label="종이 도안 사진 찍기">
        <div class="studio-topbar">
          <button id="scn-btn-close" class="studio-pill-btn btn-soft" type="button">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            <span>돌아가기</span>
          </button>

          <div class="studio-topbar-center">
            <div class="species-chips" id="scn-species-chips" role="tablist" aria-label="스캔할 새 종류">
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

          <span class="studio-title" id="scn-title">도안 스캔</span>
        </div>

        <!-- Step 1: Capture -->
        <div id="scn-step-capture" class="scan-stage">
          <div class="camera-box">
            <video id="scn-video" autoplay playsinline muted></video>
            <div class="camera-guide-frame">
              <span class="guide-corner gc-tl"></span>
              <span class="guide-corner gc-tr"></span>
              <span class="guide-corner gc-bl"></span>
              <span class="guide-corner gc-br"></span>
              <span class="guide-text">네 모서리 마커를 네모 안에 맞춰 주세요</span>
            </div>
            <div id="scn-camera-fallback" class="camera-fallback hidden">
              <span class="cam-fallback-icon" aria-hidden="true">📷</span>
              <p>아래 버튼으로 아이패드 카메라를 열거나<br/>찍어 둔 도안 사진을 불러올 수 있어요!</p>
            </div>
          </div>

          <div class="scan-controls">
            <label class="studio-pill-btn btn-soft file-btn" for="scn-file-input">
              <span>사진 불러오기</span>
            </label>
            <input id="scn-file-input" type="file" accept="image/*" capture="environment" class="sr-only" />
            <button id="scn-btn-shutter" class="shutter-btn hidden" type="button" aria-label="사진 찍기">
              <span></span>
            </button>
          </div>
        </div>

        <!-- Step 2: Adjust 4 Corners -->
        <div id="scn-step-adjust" class="scan-stage hidden">
          <p class="scan-hint">점 4개를 끌어 종이 네 모서리의 검은 네모에 맞춰 주세요</p>
          <div class="adjust-wrap">
            <canvas id="scn-adjust-canvas"></canvas>
          </div>
          <div class="scan-controls">
            <button id="scn-btn-retake" class="studio-pill-btn btn-soft" type="button">다시 찍기</button>
            <button id="scn-btn-warp" class="studio-pill-btn btn-magic" type="button">색감 보정하기 ✨</button>
          </div>
        </div>

        <!-- Step 3: Preview & Swipe-up Send -->
        <div id="scn-step-preview" class="scan-stage hidden">
          <p class="scan-hint" id="scn-preview-hint">새 친구를 위로 휙! 올리거나 아래 버튼을 눌러 정원으로 보내세요</p>
          <div id="scn-swipe-card" class="preview-swipe-card">
            <canvas id="scn-preview-canvas" width="512" height="512"></canvas>
            <div class="swipe-up-cue" aria-hidden="true">▲ 위로 보내기 ▲</div>
          </div>
          <div class="scan-controls">
            <button id="scn-btn-back-adjust" class="studio-pill-btn btn-soft" type="button">모서리 다시 맞추기</button>
            <button id="scn-btn-send" class="studio-pill-btn btn-magic" type="button">정원으로 보내기! ✨</button>
          </div>
        </div>
      </div>
    `;

    this.overlay = this.root.querySelector('#scanner-modal');
    this.video = this.root.querySelector('#scn-video');
    this.cameraFallback = this.root.querySelector('#scn-camera-fallback');
    this.btnShutter = this.root.querySelector('#scn-btn-shutter');
    this.adjustCanvas = this.root.querySelector('#scn-adjust-canvas');
    this.adjustCtx = this.adjustCanvas.getContext('2d');
    this.previewCanvas = this.root.querySelector('#scn-preview-canvas');
    this.previewCtx = this.previewCanvas.getContext('2d');
    this.swipeCard = this.root.querySelector('#scn-swipe-card');
    this.titleEl = this.root.querySelector('#scn-title');

    this.stepEls = {
      capture: this.root.querySelector('#scn-step-capture'),
      adjust: this.root.querySelector('#scn-step-adjust'),
      preview: this.root.querySelector('#scn-step-preview'),
    };
  }

  setSpecies(species) {
    if (!BIRD_SPECIES[species]) return;
    this.species = species;
    this.root.querySelectorAll('#scn-species-chips .species-chip').forEach((btn) => {
      const active = btn.dataset.species === species;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    if (this.step === 'preview' && this.srcCanvas) {
      this._recomputePreview();
    }
  }

  _recomputePreview() {
    this.enhancedCanvas = warpAndEnhancePaper(this.srcCanvas, this.corners, this.species);
    if (this.enhancedCanvas) {
      this.previewCtx.fillStyle = '#ffffff';
      this.previewCtx.fillRect(0, 0, 512, 512);
      this.previewCtx.drawImage(this.enhancedCanvas, 0, 0, 512, 512);
    }
  }

  _setStep(step) {
    this.step = step;
    Object.entries(this.stepEls).forEach(([k, el]) => {
      el.classList.toggle('hidden', k !== step);
    });
    const titles = {
      capture: '도안 스캔',
      adjust: '모서리 맞추기',
      preview: '내 새 친구 확인',
    };
    this.titleEl.textContent = titles[step] || '도안 스캔';
  }

  async _startCamera() {
    this._stopCamera();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      this.video.classList.add('hidden');
      this.cameraFallback.classList.remove('hidden');
      this.btnShutter.classList.add('hidden');
      return;
    }
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      });
      this.video.srcObject = this.stream;
      this.video.classList.remove('hidden');
      this.cameraFallback.classList.add('hidden');
      this.btnShutter.classList.remove('hidden');
    } catch {
      this.video.classList.add('hidden');
      this.cameraFallback.classList.remove('hidden');
      this.btnShutter.classList.add('hidden');
    }
  }

  _stopCamera() {
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    this.video.srcObject = null;
  }

  _loadSourceCanvas(source, w, h) {
    const maxDim = 960;
    const scale = Math.min(1, maxDim / Math.max(w, h));
    const cw = Math.round(w * scale);
    const ch = Math.round(h * scale);

    this.srcCanvas = document.createElement('canvas');
    this.srcCanvas.width = cw;
    this.srcCanvas.height = ch;
    const ctx = this.srcCanvas.getContext('2d');
    ctx.drawImage(source, 0, 0, cw, ch);

    this.corners = autoDetectCorners(this.srcCanvas);
    this.adjustCanvas.width = cw;
    this.adjustCanvas.height = ch;
    this._renderAdjust();
    this._setStep('adjust');
    this._stopCamera();
  }

  _renderAdjust() {
    if (!this.srcCanvas) return;
    const ctx = this.adjustCtx;
    const w = this.adjustCanvas.width;
    const h = this.adjustCanvas.height;
    ctx.drawImage(this.srcCanvas, 0, 0);

    ctx.save();
    ctx.fillStyle = 'rgba(20, 15, 10, 0.36)';
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    ctx.moveTo(this.corners[0].x, this.corners[0].y);
    ctx.lineTo(this.corners[3].x, this.corners[3].y);
    ctx.lineTo(this.corners[2].x, this.corners[2].y);
    ctx.lineTo(this.corners[1].x, this.corners[1].y);
    ctx.closePath();
    ctx.fill('evenodd');
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 4;
    ctx.beginPath();
    this.corners.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.closePath();
    ctx.stroke();

    this.corners.forEach((p, idx) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 20, 0, Math.PI * 2);
      ctx.fillStyle = idx === this.draggingIdx ? '#ff7eb6' : '#ffd166';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#4e3524';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#4e3524';
      ctx.fill();
    });
    ctx.restore();
  }

  _bindEvents() {
    this.root.querySelector('#scn-btn-close').addEventListener('click', () => {
      this.sound.playPop(0.8);
      this.close();
    });

    this.root.querySelectorAll('#scn-species-chips .species-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.sound.playPop(1.1);
        this.setSpecies(btn.dataset.species);
      });
    });

    this.btnShutter.addEventListener('click', () => {
      if (!this.video.videoWidth) return;
      this.sound.playPop(1.2);
      this._loadSourceCanvas(this.video, this.video.videoWidth, this.video.videoHeight);
    });

    this.root.querySelector('#scn-file-input').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        this._loadSourceCanvas(img, img.naturalWidth, img.naturalHeight);
        URL.revokeObjectURL(url);
      };
      img.src = url;
      e.target.value = '';
    });

    this.root.querySelector('#scn-btn-retake').addEventListener('click', () => {
      this.sound.playPop(0.9);
      this._setStep('capture');
      this._startCamera();
    });

    this.root.querySelector('#scn-btn-warp').addEventListener('click', () => {
      if (!this.srcCanvas) return;
      this.sound.playBucketFill();
      this._recomputePreview();
      if (this.enhancedCanvas) {
        this.swipeCard.style.transform = '';
        this.swipeCard.style.opacity = '';
        this._setStep('preview');
      }
    });

    this.root.querySelector('#scn-btn-back-adjust').addEventListener('click', () => {
      this.sound.playPop(0.9);
      this._setStep('adjust');
    });

    this.root.querySelector('#scn-btn-send').addEventListener('click', () => this._sendToGarden());

    const toCanvasPt = (e) => {
      const rect = this.adjustCanvas.getBoundingClientRect();
      return {
        x: Math.max(0, Math.min(this.adjustCanvas.width, ((e.clientX - rect.left) / rect.width) * this.adjustCanvas.width)),
        y: Math.max(0, Math.min(this.adjustCanvas.height, ((e.clientY - rect.top) / rect.height) * this.adjustCanvas.height)),
      };
    };

    this.adjustCanvas.addEventListener('pointerdown', (e) => {
      const pt = toCanvasPt(e);
      let hit = -1;
      let bestD = 48;
      this.corners.forEach((c, idx) => {
        const d = Math.hypot(c.x - pt.x, c.y - pt.y);
        if (d < bestD) {
          bestD = d;
          hit = idx;
        }
      });
      if (hit >= 0) {
        this.draggingIdx = hit;
        this.adjustCanvas.setPointerCapture?.(e.pointerId);
        this._renderAdjust();
      }
    });

    this.adjustCanvas.addEventListener('pointermove', (e) => {
      if (this.draggingIdx < 0) return;
      e.preventDefault();
      this.corners[this.draggingIdx] = toCanvasPt(e);
      this._renderAdjust();
    });

    const stopDrag = () => {
      if (this.draggingIdx >= 0) {
        this.draggingIdx = -1;
        this._renderAdjust();
      }
    };
    this.adjustCanvas.addEventListener('pointerup', stopDrag);
    this.adjustCanvas.addEventListener('pointercancel', stopDrag);

    let swipeStartY = null;
    this.swipeCard.addEventListener('pointerdown', (e) => {
      swipeStartY = e.clientY;
      this.swipeCard.setPointerCapture?.(e.pointerId);
    });
    this.swipeCard.addEventListener('pointermove', (e) => {
      if (swipeStartY === null) return;
      const dy = Math.min(0, e.clientY - swipeStartY);
      this.swipeCard.style.transform = `translateY(${dy}px) scale(${1 + Math.abs(dy) * 0.0005})`;
      this.swipeCard.style.opacity = String(Math.max(0.45, 1 + dy / 360));
    });
    this.swipeCard.addEventListener('pointerup', (e) => {
      if (swipeStartY === null) return;
      const dy = e.clientY - swipeStartY;
      swipeStartY = null;
      if (dy < -85) {
        this.swipeCard.style.transition = 'transform 0.35s ease, opacity 0.35s ease';
        this.swipeCard.style.transform = 'translateY(-420px) scale(0.7)';
        this.swipeCard.style.opacity = '0';
        window.setTimeout(() => {
          this.swipeCard.style.transition = '';
          this._sendToGarden();
        }, 280);
      } else {
        this.swipeCard.style.transition = 'transform 0.2s ease, opacity 0.2s ease';
        this.swipeCard.style.transform = '';
        this.swipeCard.style.opacity = '';
        window.setTimeout(() => (this.swipeCard.style.transition = ''), 220);
      }
    });
  }

  _sendToGarden() {
    if (!this.enhancedCanvas) return;
    this.sound.playPop(1.3);
    const textures = extractBirdTextures(this.species, this.enhancedCanvas);
    this.close();
    if (this.onComplete) this.onComplete(textures);
  }

  open(species = this.species) {
    this.setSpecies(species);
    this.overlay.classList.remove('hidden');
    this._setStep('capture');
    this._startCamera();
  }

  close() {
    this._stopCamera();
    this.overlay.classList.add('hidden');
  }
}
