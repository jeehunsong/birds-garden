import * as THREE from 'three';
import { Bird3D } from './bird3D.js';
import { getSpeciesConfig } from './birdTemplates.js';

const POND_CENTER = new THREE.Vector2(4.9, -3.3);
const POND_RADIUS = 2.85;
const POND_SCALE_X = 1.14;
const POND_SCALE_Z = 0.88;
const MAX_BIRDS = 16;

/**
 * Create a species-themed egg texture for the Magic Egg Hatch Ceremony.
 */
function createEggTexture(species = 'peacock', accentHex = '#4ecdc4') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  if (species === 'chicken') {
    // Cozy warm cream farm egg with freckles
    ctx.fillStyle = '#fff1dc';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#f4c095';
    ctx.globalAlpha = 0.42;
    ctx.fillRect(0, 96, 256, 26);
    ctx.globalAlpha = 1;
    const spots = [
      [34, 48, 9], [95, 38, 7], [176, 52, 11], [225, 42, 8],
      [62, 128, 10], [142, 118, 12], [208, 138, 9],
      [48, 200, 11], [128, 212, 8], [194, 196, 10], [236, 180, 7],
    ];
    for (const [x, y, r] of spots) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = Math.random() > 0.4 ? '#d98a5f' : accentHex;
      ctx.fill();
    }
  } else if (species === 'duck') {
    // Soft aqua-cream duck egg with playful water waves
    ctx.fillStyle = '#e7f9f5';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#70d6ff';
    ctx.lineWidth = 10;
    for (const wy of [74, 128, 182]) {
      ctx.beginPath();
      for (let x = 0; x <= 256; x += 16) {
        const y = wy + Math.sin((x / 256) * Math.PI * 6) * 10;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    const bubbles = [[48, 44, 12], [148, 48, 14], [218, 100, 10], [88, 216, 13], [196, 212, 11]];
    for (const [x, y, r] of bubbles) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = accentHex;
      ctx.globalAlpha = 0.7;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (species === 'peahen') {
    // Warm ivory & golden-leaf spotted peahen egg
    ctx.fillStyle = '#fdf6e7';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#e9c46a';
    ctx.globalAlpha = 0.35;
    ctx.fillRect(0, 82, 256, 24);
    ctx.fillRect(0, 152, 256, 20);
    ctx.globalAlpha = 1;
    const dots = [
      [44, 52, 14, accentHex], [126, 42, 12, '#a3b18a'], [205, 58, 15, '#e9c46a'],
      [78, 126, 15, '#e9c46a'], [166, 128, 16, accentHex], [228, 132, 12, '#a3b18a'],
      [58, 204, 14, '#d4a373'], [146, 208, 14, accentHex], [214, 198, 15, '#e9c46a'],
    ];
    for (const [x, y, r, color] of dots) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    }
  } else {
    // Classic sparkling polka-dot peacock egg
    ctx.fillStyle = '#fff8ea';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = accentHex;
    ctx.globalAlpha = 0.35;
    ctx.fillRect(0, 76, 256, 28);
    ctx.fillRect(0, 154, 256, 22);
    ctx.globalAlpha = 1;
    const dots = [
      [40, 50, 16, accentHex], [120, 40, 14, '#ffd166'], [205, 55, 18, '#ff7eb6'],
      [70, 128, 18, '#ffd166'], [160, 126, 20, accentHex], [230, 134, 14, '#7bed9f'],
      [52, 205, 16, '#ff7eb6'], [142, 210, 15, '#54a0ff'], [212, 198, 17, accentHex],
    ];
    for (const [x, y, r, color] of dots) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Create a soft heart/star sprite texture for celebration particles.
 */
function createParticleTexture(kind = 'star') {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 64, 64);
  ctx.fillStyle = '#ffffff';
  if (kind === 'heart') {
    ctx.beginPath();
    ctx.moveTo(32, 52);
    ctx.bezierCurveTo(6, 36, 8, 12, 22, 12);
    ctx.bezierCurveTo(28, 12, 32, 18, 32, 20);
    ctx.bezierCurveTo(32, 18, 36, 12, 42, 12);
    ctx.bezierCurveTo(56, 12, 58, 36, 32, 52);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(32, 4);
    ctx.quadraticCurveTo(36, 28, 60, 32);
    ctx.quadraticCurveTo(36, 36, 32, 60);
    ctx.quadraticCurveTo(28, 36, 4, 32);
    ctx.quadraticCurveTo(28, 28, 32, 4);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Sunny storybook 3D Forest Garden scene controller for Birds Garden.
 */
export class GardenScene {
  constructor(container, soundEngine, callbacks = {}) {
    this.container = container;
    this.sound = soundEngine;
    this.onCountChange = callbacks.onCountChange || (() => {});
    this.onHatchBanner = callbacks.onHatchBanner || (() => {});

    this.birds = [];
    this.nextBirdId = 1;
    this.berries = [];
    this.particles = [];
    this.ripples = [];
    this.clouds = [];
    this.motes = null;
    this.hatchSequence = null;
    this.cameraGoal = null;
    this.cameraLookAt = new THREE.Vector3(0.3, 1.05, 0);
    this._desiredCamPos = new THREE.Vector3();
    this._desiredLookAt = new THREE.Vector3();
    this.clock = new THREE.Clock();
    this.elapsed = 0;
    this.rafId = null;

    this.raycaster = new THREE.Raycaster();

    this._initRenderer();
    this._initScene();
    this._initEnvironment();
    this._bindEvents();

    this.starTex = createParticleTexture('star');
    this.heartTex = createParticleTexture('heart');

    this._animate();
  }

  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(
      this.container.clientWidth || window.innerWidth,
      this.container.clientHeight || window.innerHeight
    );
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.container.appendChild(this.renderer.domElement);
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x9edbff);
    this.scene.fog = new THREE.FogExp2(0xd8f3ff, 0.011);

    const aspect =
      (this.container.clientWidth || window.innerWidth) /
      (this.container.clientHeight || window.innerHeight);
    this.camera = new THREE.PerspectiveCamera(46, aspect, 0.2, 120);
    this.camera.position.set(0.3, 5.5, 12.6);
    this.camera.lookAt(this.cameraLookAt);

    const hemi = new THREE.HemisphereLight(0xfffdf2, 0x73b868, 0.95);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff3d1, 1.45);
    sun.position.set(9, 15, 8);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 36;
    const d = 13;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0005;
    this.scene.add(sun);

    const fill = new THREE.DirectionalLight(0x9ee6ff, 0.35);
    fill.position.set(-8, 6, -6);
    this.scene.add(fill);
  }

  _initEnvironment() {
    // 1. Sky Dome Gradient
    const skyCanvas = document.createElement('canvas');
    skyCanvas.width = 4;
    skyCanvas.height = 256;
    const sctx = skyCanvas.getContext('2d');
    const sg = sctx.createLinearGradient(0, 0, 0, 256);
    sg.addColorStop(0.0, '#62b6ff');
    sg.addColorStop(0.38, '#a6deff');
    sg.addColorStop(0.55, '#fff4cf');
    sg.addColorStop(0.65, '#d5f2d0');
    sg.addColorStop(1.0, '#8dd47e');
    sctx.fillStyle = sg;
    sctx.fillRect(0, 0, 4, 256);
    const skyTex = new THREE.CanvasTexture(skyCanvas);
    skyTex.colorSpace = THREE.SRGBColorSpace;
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(58, 24, 16),
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
    );
    this.scene.add(skyDome);

    // 2. Meadow Ground
    const grassCanvas = document.createElement('canvas');
    grassCanvas.width = 512;
    grassCanvas.height = 512;
    const gctx = grassCanvas.getContext('2d');
    const gg = gctx.createRadialGradient(256, 256, 20, 256, 256, 260);
    gg.addColorStop(0, '#9be077');
    gg.addColorStop(0.45, '#82cf67');
    gg.addColorStop(1, '#5fb057');
    gctx.fillStyle = gg;
    gctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 420; i++) {
      const gx = Math.random() * 512;
      const gy = Math.random() * 512;
      gctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,210,0.14)' : 'rgba(55,130,45,0.16)';
      gctx.beginPath();
      gctx.ellipse(gx, gy, 4 + Math.random() * 6, 2 + Math.random() * 3, Math.random() * Math.PI, 0, Math.PI * 2);
      gctx.fill();
    }
    const grassTex = new THREE.CanvasTexture(grassCanvas);
    grassTex.colorSpace = THREE.SRGBColorSpace;

    this.groundMesh = new THREE.Mesh(
      new THREE.CircleGeometry(28, 48),
      new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.92, metalness: 0.0 })
    );
    this.groundMesh.rotation.x = -Math.PI / 2;
    this.groundMesh.receiveShadow = true;
    this.scene.add(this.groundMesh);

    const clearRing = new THREE.Mesh(
      new THREE.CircleGeometry(3.4, 32),
      new THREE.MeshStandardMaterial({ color: 0xffeeb8, roughness: 0.95, transparent: true, opacity: 0.28 })
    );
    clearRing.rotation.x = -Math.PI / 2;
    clearRing.position.y = 0.01;
    clearRing.receiveShadow = true;
    this.scene.add(clearRing);

    // 3. Soft Storybook Rolling Hills
    const hillColors = [0x6cc268, 0x5db05d, 0x76ca70];
    for (let i = 0; i < 14; i++) {
      const ang = (i / 14) * Math.PI * 2 + 0.15;
      const dist = 16.5 + Math.random() * 4.5;
      const hill = new THREE.Mesh(
        new THREE.SphereGeometry(5 + Math.random() * 3.5, 18, 12),
        new THREE.MeshStandardMaterial({ color: hillColors[i % hillColors.length], roughness: 0.92 })
      );
      hill.position.set(Math.cos(ang) * dist, -2.5 - Math.random() * 0.8, Math.sin(ang) * dist);
      hill.scale.set(1.4, 0.72, 1.15);
      hill.receiveShadow = true;
      this.scene.add(hill);
    }

    // 4. Expanded Sparkling Pond (inviting swimming spot for Ducks!)
    const pondGroup = new THREE.Group();
    pondGroup.position.set(POND_CENTER.x, 0.02, POND_CENTER.y);
    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(POND_RADIUS + 0.38, POND_RADIUS + 0.55, 0.08, 32),
      new THREE.MeshStandardMaterial({ color: 0xe6d3a7, roughness: 0.9 })
    );
    rim.scale.set(POND_SCALE_X, 1, POND_SCALE_Z);
    rim.receiveShadow = true;
    pondGroup.add(rim);

    this.pondWater = new THREE.Mesh(
      new THREE.CircleGeometry(POND_RADIUS, 32),
      new THREE.MeshStandardMaterial({
        color: 0x5bc8f5,
        roughness: 0.12,
        metalness: 0.18,
        emissive: 0x165e7d,
        emissiveIntensity: 0.18,
      })
    );
    this.pondWater.rotation.x = -Math.PI / 2;
    this.pondWater.scale.set(POND_SCALE_X, POND_SCALE_Z, 1);
    this.pondWater.position.y = 0.05;
    pondGroup.add(this.pondWater);

    // Extra Lily Pads + 2 Lotus Blossoms around pond edges (leaving center open for ducks!)
    const padMat = new THREE.MeshStandardMaterial({ color: 0x4caf50, roughness: 0.7 });
    [
      [-1.7, 0.8, 0.36],
      [1.6, -0.75, 0.44],
      [0.85, 1.45, 0.32],
      [-1.25, -1.25, 0.34],
      [2.1, 0.45, 0.30],
    ].forEach(([px, pz, pr]) => {
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(pr, pr, 0.04, 16, 1, false, 0.3, Math.PI * 1.8),
        padMat
      );
      pad.position.set(px, 0.075, pz);
      pondGroup.add(pad);
    });

    [
      [1.6, -0.75, 0xff9ec2],
      [-1.7, 0.8, 0xfff3b0],
    ].forEach(([lx, lz, col]) => {
      const lotus = new THREE.Mesh(
        new THREE.ConeGeometry(0.17, 0.17, 8),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 })
      );
      lotus.position.set(lx, 0.145, lz);
      lotus.rotation.x = Math.PI;
      pondGroup.add(lotus);
    });

    // Pebbles around pond
    const rockMat = new THREE.MeshStandardMaterial({ color: 0xbfc7bd, roughness: 0.85 });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.3;
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22 + Math.random() * 0.18, 0), rockMat);
      rock.position.set(
        Math.cos(a) * (POND_RADIUS + 0.48) * POND_SCALE_X,
        0.08,
        Math.sin(a) * (POND_RADIUS + 0.48) * POND_SCALE_Z
      );
      rock.scale.y = 0.55;
      rock.castShadow = true;
      pondGroup.add(rock);
    }
    this.scene.add(pondGroup);

    // 5. Rounded Stepping Stones Path
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe6dac3, roughness: 0.88 });
    [
      [-0.4, 3.8], [0.4, 4.9], [-0.3, 6.0], [0.5, 7.1],
      [-2.1, 2.7], [-3.3, 2.0], [1.9, -1.2], [2.8, -1.9],
    ].forEach(([sx, sz], i) => {
      const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.42 - (i % 2) * 0.08, 0.46, 0.07, 12), stoneMat);
      stone.position.set(sx, 0.03, sz);
      stone.scale.set(1.15, 1, 0.85);
      stone.rotation.y = i * 0.9;
      stone.receiveShadow = true;
      this.scene.add(stone);
    });

    // 6. Stylized Storybook Trees
    const treePositions = [
      [-8.0, -5.6, 1.15], [-9.4, -1.2, 1.0], [-7.6, 4.8, 1.25],
      [-3.5, -8.8, 1.22], [1.6, -9.2, 1.1], [8.5, -7.8, 1.28],
      [9.8, -0.4, 1.08], [8.4, 5.2, 1.18], [-4.5, 9.0, 0.98],
    ];
    treePositions.forEach(([tx, tz, scale], i) => this._addTree(tx, tz, scale, i));

    // 7. Cozy Low Wooden Fence Accents
    this._addFenceArc(-Math.PI * 0.72, -Math.PI * 0.28, 10.8);

    // 8. Pastel Wildflowers
    this._addFlowers();

    // 9. Fluffy Drifting Clouds
    for (let i = 0; i < 6; i++) {
      const cloud = this._createCloud();
      cloud.position.set(-22 + i * 9, 12 + Math.random() * 4.5, -18 - Math.random() * 14);
      cloud.scale.setScalar(0.9 + Math.random() * 0.7);
      this.clouds.push(cloud);
      this.scene.add(cloud);
    }

    // 10. Floating Warm Sunlight Motes
    const moteCount = 48;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (Math.random() - 0.5) * 16;
      motePos[i * 3 + 1] = 0.6 + Math.random() * 4.5;
      motePos[i * 3 + 2] = (Math.random() - 0.5) * 16;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const moteMat = new THREE.PointsMaterial({
      color: 0xfff8c4,
      size: 0.16,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
    });
    this.motes = new THREE.Points(moteGeo, moteMat);
    this.scene.add(this.motes);
  }

  _addTree(x, z, scale, variant) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.scale.setScalar(scale);

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.34, 1.85, 10),
      new THREE.MeshStandardMaterial({ color: 0x8f603e, roughness: 0.9 })
    );
    trunk.position.y = 0.9;
    trunk.castShadow = true;
    g.add(trunk);

    const leafPalettes = [
      [0x56b85c, 0x6cd06a, 0x84dc78],
      [0x48a862, 0x62c472, 0x7bd47e],
      [0x72c254, 0x8fd664, 0xa8e072],
    ];
    const pal = leafPalettes[variant % leafPalettes.length];

    if (variant % 2 === 0) {
      const puffs = [
        [0, 2.35, 0, 1.25, pal[0]],
        [-0.72, 2.05, 0.35, 0.85, pal[1]],
        [0.72, 2.08, -0.25, 0.88, pal[1]],
        [0.15, 2.95, 0.2, 0.82, pal[2]],
      ];
      for (const [px, py, pz, r, col] of puffs) {
        const m = new THREE.Mesh(
          new THREE.SphereGeometry(r, 14, 12),
          new THREE.MeshStandardMaterial({ color: col, roughness: 0.82 })
        );
        m.position.set(px, py, pz);
        m.castShadow = true;
        g.add(m);
      }
      const fruitCol = variant % 4 === 0 ? 0xff9ec2 : 0xff7675;
      [[0.65, 2.3, 0.8], [-0.5, 2.6, 0.72], [0.1, 2.1, 1.05]].forEach(([fx, fy, fz]) => {
        const f = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 8, 8),
          new THREE.MeshStandardMaterial({ color: fruitCol, roughness: 0.4 })
        );
        f.position.set(fx, fy, fz);
        g.add(f);
      });
    } else {
      [
        [1.95, 1.45, 1.4, pal[0]],
        [2.75, 1.12, 1.25, pal[1]],
        [3.42, 0.78, 1.05, pal[2]],
      ].forEach(([y, r, h, col]) => {
        const cone = new THREE.Mesh(
          new THREE.ConeGeometry(r, h, 14),
          new THREE.MeshStandardMaterial({ color: col, roughness: 0.82 })
        );
        cone.position.y = y;
        cone.castShadow = true;
        g.add(cone);
      });
    }

    this.scene.add(g);
  }

  _addFenceArc(startA, endA, radius) {
    const woodMat = new THREE.MeshStandardMaterial({ color: 0xd9a773, roughness: 0.88 });
    const count = 7;
    let prev = null;
    for (let i = 0; i < count; i++) {
      const a = startA + ((endA - startA) * i) / (count - 1);
      const x = Math.cos(a) * radius;
      const z = Math.sin(a) * radius;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 1.1, 8), woodMat);
      post.position.set(x, 0.55, z);
      post.castShadow = true;
      this.scene.add(post);

      if (prev) {
        const midX = (prev.x + x) * 0.5;
        const midZ = (prev.z + z) * 0.5;
        const len = Math.hypot(x - prev.x, z - prev.z);
        const yaw = Math.atan2(x - prev.x, z - prev.z);
        for (const ry of [0.38, 0.78]) {
          const rail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.12, len), woodMat);
          rail.position.set(midX, ry, midZ);
          rail.rotation.y = yaw;
          rail.castShadow = true;
          this.scene.add(rail);
        }
      }
      prev = { x, z };
    }
  }

  _addFlowers() {
    const colors = [0xff8fab, 0xffe066, 0xfff5f8, 0x90dbf4, 0xffb703, 0xc77dff];
    const centerMat = new THREE.MeshBasicMaterial({ color: 0xffc300 });
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x4ca64c, roughness: 0.8 });

    for (let i = 0; i < 42; i++) {
      const ang = Math.random() * Math.PI * 2;
      const rad = 3.2 + Math.random() * 6.8;
      const fx = Math.cos(ang) * rad;
      const fz = Math.sin(ang) * rad;
      if (this.isPointInPond(fx, fz, 0.95)) continue;

      const fg = new THREE.Group();
      fg.position.set(fx, 0, fz);
      const h = 0.24 + Math.random() * 0.16;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, h, 5), stemMat);
      stem.position.y = h * 0.5;
      fg.add(stem);

      const petalMat = new THREE.MeshStandardMaterial({ color: colors[i % colors.length], roughness: 0.5 });
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), petalMat);
      head.position.y = h;
      head.scale.set(1.25, 0.55, 1.25);
      fg.add(head);

      const center = new THREE.Mesh(new THREE.SphereGeometry(0.048, 6, 6), centerMat);
      center.position.y = h + 0.04;
      fg.add(center);

      this.scene.add(fg);
    }
  }

  _createCloud() {
    const g = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.88, fog: false });
    [
      [0, 0, 0, 1.5], [-1.3, -0.25, 0.2, 1.15], [1.35, -0.2, -0.1, 1.2],
      [0.4, 0.45, 0, 1.0],
    ].forEach(([x, y, z, r]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat);
      puff.position.set(x, y, z);
      puff.scale.y = 0.72;
      g.add(puff);
    });
    return g;
  }

  _bindEvents() {
    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary) return;
      e.preventDefault();
      this.sound.unlock();
      this._handleTap(e.clientX, e.clientY);
    });

    this._onResize = () => this.resize();
    window.addEventListener('resize', this._onResize);
  }

  resize() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  isPointInPond(x, z, padding = 0) {
    const rx = (POND_RADIUS + padding) * POND_SCALE_X;
    const rz = (POND_RADIUS + padding) * POND_SCALE_Z;
    const dx = (x - POND_CENTER.x) / rx;
    const dz = (z - POND_CENTER.y) / rz;
    return dx * dx + dz * dz < 1;
  }

  pickPondTarget() {
    const a = Math.random() * Math.PI * 2;
    const r = Math.sqrt(Math.random()) * (POND_RADIUS * 0.62);
    return new THREE.Vector3(
      POND_CENTER.x + Math.cos(a) * r * POND_SCALE_X,
      0,
      POND_CENTER.y + Math.sin(a) * r * POND_SCALE_Z
    );
  }

  pickPondShoreTarget(padding = 0.62) {
    const rx = (POND_RADIUS + padding) * POND_SCALE_X;
    const rz = (POND_RADIUS + padding) * POND_SCALE_Z;
    const towardMeadow = Math.atan2(-POND_CENTER.y, -POND_CENTER.x);
    for (let tries = 0; tries < 24; tries++) {
      const a = towardMeadow + (Math.random() - 0.5) * Math.PI * 1.15;
      const x = POND_CENTER.x + Math.cos(a) * rx;
      const z = POND_CENTER.y + Math.sin(a) * rz;
      if (Math.hypot(x, z) <= 7.45) {
        return new THREE.Vector3(x, 0, z);
      }
    }
    return new THREE.Vector3(
      POND_CENTER.x + Math.cos(towardMeadow) * rx,
      0,
      POND_CENTER.y + Math.sin(towardMeadow) * rz
    );
  }

  pickWanderTarget(species = 'peacock') {
    if (species === 'duck' && Math.random() < 0.35) {
      return this.pickPondTarget();
    }
    for (let tries = 0; tries < 24; tries++) {
      const a = Math.random() * Math.PI * 2;
      const r = 1.2 + Math.random() * 6.0;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (!this.isPointInPond(x, z, 0.85)) {
        return new THREE.Vector3(x, 0, z);
      }
    }
    return new THREE.Vector3(-1.2, 0, 1.0);
  }

  _spawnWaterRipple(pos) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.18, 0.28, 28),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(pos.x, 0.085, pos.z);
    this.scene.add(ring);
    this.ripples.push({ mesh: ring, life: 0, maxLife: 1.35 });
  }

  _handleTap(clientX, clientY) {
    if (this.hatchSequence) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    this.raycaster.setFromCamera(ndc, this.camera);

    // 1. Check birds first!
    const birdRoots = this.birds.map((b) => b.group);
    const birdHits = this.raycaster.intersectObjects(birdRoots, true);
    if (birdHits.length > 0) {
      const bid = birdHits[0].object.userData.birdId;
      const bird = this.birds.find((b) => b.id === bid);
      if (bird) {
        bird.triggerShowOff(3.0);
        this.sound.playBirdSound(bird.species);
        if (bird.isInWater) {
          this.sound.playWaterSplash();
          this._spawnWaterRipple(bird.group.position);
        }
        this._spawnBurst(
          bird.group.position.clone().add(new THREE.Vector3(0, 1.7 * bird.baseScale, 0)),
          bird.accentColor,
          14,
          'heart'
        );
        return;
      }
    }

    // 2. Check pond tap -> splash & call nearest duck to swim there!
    const pondHits = this.raycaster.intersectObject(this.pondWater);
    if (pondHits.length > 0) {
      const pt = pondHits[0].point;
      this.sound.playWaterSplash();
      this._spawnWaterRipple(pt);
      const ducks = this.birds.filter((b) => b.species === 'duck' && b.state !== 'greeting');
      if (ducks.length > 0) {
        ducks.sort((a, b) => a.group.position.distanceTo(pt) - b.group.position.distanceTo(pt));
        const d = ducks[0];
        d.state = 'swim';
        d.stateTimer = 6.5;
        d.targetPos.set(pt.x, 0, pt.z);
        this.sound.playDuckQuack();
      }
      return;
    }

    // 3. Otherwise check grass to drop berries!
    const groundHits = this.raycaster.intersectObject(this.groundMesh);
    if (groundHits.length > 0) {
      const pt = groundHits[0].point;
      if (Math.hypot(pt.x, pt.z) > 9.2) return;
      if (this.isPointInPond(pt.x, pt.z, 0.35)) return;
      this.dropBerriesAt(pt.x, pt.z);
    }
  }

  dropBerriesAt(x, z) {
    const berryColors = [0xff4d6d, 0xff9f1c, 0x9b5de5, 0xfee440, 0x00bbf9];
    const count = 3;
    this.sound.playBerryDrop();

    while (this.berries.length > 18) {
      const old = this.berries.shift();
      this.scene.remove(old.mesh);
      old.mesh.geometry.dispose();
      old.mesh.material.dispose();
    }

    const spawned = [];
    for (let i = 0; i < count; i++) {
      const ox = (Math.random() - 0.5) * 0.9;
      const oz = (Math.random() - 0.5) * 0.9;
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.14 + Math.random() * 0.04, 12, 10),
        new THREE.MeshStandardMaterial({
          color: berryColors[Math.floor(Math.random() * berryColors.length)],
          roughness: 0.35,
          metalness: 0.05,
        })
      );
      mesh.position.set(x + ox, 2.2 + i * 0.25, z + oz);
      mesh.castShadow = true;
      this.scene.add(mesh);

      const berry = { mesh, vy: 0, landed: false, eaten: false, age: 0 };
      this.berries.push(berry);
      spawned.push(berry);
    }

    const target = spawned[0];
    const candidates = [...this.birds]
      .filter((b) => b.state !== 'greeting' && b.state !== 'courtship')
      .sort((a, b) => a.group.position.distanceTo(target.mesh.position) - b.group.position.distanceTo(target.mesh.position));
    candidates.slice(0, spawned.length).forEach((b, idx) => {
      b.assignBerry(spawned[idx % spawned.length]);
    });
  }

  _spawnBurst(origin, colorHex = '#ffd166', count = 16, kind = 'star') {
    const tex = kind === 'heart' ? this.heartTex : this.starTex;
    const palette = [colorHex, '#ffd166', '#ff7eb6', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({
        map: tex,
        color: palette[i % palette.length],
        transparent: true,
        opacity: 1,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.copy(origin);
      const scale = 0.22 + Math.random() * 0.24;
      sprite.scale.setScalar(scale);
      const angle = Math.random() * Math.PI * 2;
      const spd = 1.6 + Math.random() * 2.6;
      this.scene.add(sprite);
      this.particles.push({
        sprite,
        vx: Math.cos(angle) * spd,
        vy: 2.2 + Math.random() * 2.8,
        vz: Math.sin(angle) * spd,
        life: 0,
        maxLife: 0.9 + Math.random() * 0.55,
        baseScale: scale,
      });
    }
  }

  /**
   * Add a bird immediately (used for the cheerful 4-species starter flock).
   */
  addBirdInstant(textures, position = new THREE.Vector3(-0.3, 0, 0.4), fanOpenNow = false) {
    if (this.birds.length >= MAX_BIRDS) {
      const oldest = this.birds.shift();
      this.scene.remove(oldest.group);
      oldest.dispose();
    }
    const b = new Bird3D(textures, this.nextBirdId++);
    b.group.position.copy(position);
    if (b.species === 'duck' && this.isPointInPond(position.x, position.z, 0)) {
      b.isInWater = true;
      b.state = 'swim';
      b.stateTimer = 6 + Math.random() * 4;
      b.targetPos.copy(this.pickPondTarget());
    } else {
      b.targetPos.copy(this.pickWanderTarget(b.species));
    }
    if (fanOpenNow) {
      b.triggerShowOff(2.6);
    }
    this.birds.push(b);
    this.scene.add(b.group);
    this.onCountChange(this.birds.length);
    return b;
  }

  /**
   * Play the signature species-themed Magic Egg Hatch Ceremony at center clearing!
   */
  spawnBirdWithHatch(textures) {
    if (this.hatchSequence) {
      this._cleanupHatch();
    }

    const species = textures.species || 'peacock';
    const cfg = getSpeciesConfig(species);

    // Move existing birds gently outward so center clearing shines
    this.birds.forEach((b, idx) => {
      if (b.group.position.length() < 3.0) {
        const a = (idx / Math.max(1, this.birds.length)) * Math.PI * 2 + 0.6;
        const tx = Math.cos(a) * 4.5;
        const tz = Math.sin(a) * 4.2;
        if (!this.isPointInPond(tx, tz, 0.5) || b.species === 'duck') {
          b.targetPos.set(tx, 0, tz);
        } else {
          b.targetPos.copy(this.pickWanderTarget(b.species));
        }
        b.state = 'wander';
        b.stateTimer = 3.5;
      }
    });

    this.cameraGoal = {
      pos: new THREE.Vector3(0, 3.8, 7.6),
      target: new THREE.Vector3(0, 1.25, 0),
    };

    const eggGroup = new THREE.Group();
    const eggTex = createEggTexture(species, textures.accentColor || cfg.badgeColor);
    const eggMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.9, 28, 22),
      new THREE.MeshStandardMaterial({ map: eggTex, roughness: 0.3, metalness: 0.05 })
    );
    const eggSize = species === 'chicken' || species === 'duck' ? 0.88 : 1.0;
    eggMesh.scale.set(0.86 * eggSize, 1.18 * eggSize, 0.86 * eggSize);
    eggMesh.position.y = 1.0 * eggSize;
    eggMesh.castShadow = true;
    eggGroup.add(eggMesh);
    eggGroup.position.set(0, 7.5, 0.2);
    this.scene.add(eggGroup);

    const glowRing = new THREE.Mesh(
      new THREE.RingGeometry(0.65, 1.45, 36),
      new THREE.MeshBasicMaterial({
        color: 0xffe066,
        transparent: true,
        opacity: 0.0,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    glowRing.rotation.x = -Math.PI / 2;
    glowRing.position.set(0, 0.03, 0.2);
    this.scene.add(glowRing);

    this.sound.playEggDrop();
    this.onHatchBanner(cfg.hatchDropText);

    this.hatchSequence = {
      phase: 'drop',
      t: 0,
      wobbles: 0,
      eggGroup,
      eggTex,
      glowRing,
      textures,
      cfg,
    };
  }

  _cleanupHatch() {
    if (!this.hatchSequence) return;
    const h = this.hatchSequence;
    if (h.eggGroup) {
      this.scene.remove(h.eggGroup);
      h.eggGroup.traverse((o) => {
        if (o.isMesh) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
    }
    if (h.eggTex) h.eggTex.dispose();
    if (h.glowRing) {
      this.scene.remove(h.glowRing);
      h.glowRing.geometry.dispose();
      h.glowRing.material.dispose();
    }
    this.hatchSequence = null;
  }

  _updateHatch(dt) {
    const h = this.hatchSequence;
    if (!h) return;
    h.t += dt;

    if (h.phase === 'drop') {
      const p = Math.min(1, h.t / 0.72);
      const y =
        p < 0.75
          ? THREE.MathUtils.lerp(7.5, 0, (p / 0.75) ** 2)
          : Math.sin(((p - 0.75) / 0.25) * Math.PI) * 0.55;
      h.eggGroup.position.y = Math.max(0, y);
      h.glowRing.material.opacity = p * 0.75;
      h.glowRing.scale.setScalar(0.6 + p * 0.65);

      if (p >= 1) {
        h.phase = 'wobble';
        h.t = 0;
        h.wobbles = 0;
        this.sound.playEggWobble();
        this.onHatchBanner(h.cfg.hatchWobbleText);
      }
    } else if (h.phase === 'wobble') {
      const period = 0.52;
      const wIdx = Math.floor(h.t / period);
      if (wIdx > h.wobbles && wIdx < 3) {
        h.wobbles = wIdx;
        this.sound.playEggWobble();
        this._spawnBurst(new THREE.Vector3(0, 1.3, 0.2), h.textures.accentColor, 6, 'star');
      }
      const local = (h.t % period) / period;
      const amp = 0.22 + wIdx * 0.1;
      h.eggGroup.rotation.z = Math.sin(local * Math.PI * 2) * amp;
      const squash = 1 + Math.sin(local * Math.PI * 2) * 0.08;
      h.eggGroup.scale.set(1 / squash, squash, 1 / squash);
      h.glowRing.material.opacity = 0.55 + Math.sin(h.t * 10) * 0.25;

      if (h.t >= period * 3) {
        h.phase = 'reveal';
        h.t = 0;
        this.sound.playEggHatch();
        this.sound.playBirdSound(h.cfg.id);
        this.onHatchBanner(h.cfg.hatchRevealText);

        this._spawnBurst(new THREE.Vector3(0, 1.2, 0.2), h.textures.accentColor, 26, 'star');
        this._spawnBurst(new THREE.Vector3(0, 1.5, 0.2), '#ff7eb6', 14, 'heart');

        this.scene.remove(h.eggGroup);
        h.eggGroup.traverse((o) => {
          if (o.isMesh) {
            o.geometry.dispose();
            o.material.dispose();
          }
        });
        h.eggGroup = null;
        if (h.eggTex) {
          h.eggTex.dispose();
          h.eggTex = null;
        }

        const newborn = this.addBirdInstant(h.textures, new THREE.Vector3(0, 0, 0.2), false);
        newborn.triggerGreeting(this.camera.position, 2.8);
      }
    } else if (h.phase === 'reveal') {
      h.glowRing.material.opacity = Math.max(0, 0.85 * (1 - h.t / 1.4));
      h.glowRing.scale.setScalar(1.25 + h.t * 1.1);
      if (h.t >= 2.2) {
        this._cleanupHatch();
        this.onHatchBanner(null);
        // Smoothly pull camera back to the gentle swaying garden viewpoint
        this.cameraGoal = null;
      }
    }
  }

  resetGarden(starterList) {
    this._cleanupHatch();
    this.onHatchBanner(null);
    for (const b of this.birds) {
      this.scene.remove(b.group);
      b.dispose();
    }
    this.birds = [];
    for (const b of this.berries) {
      this.scene.remove(b.mesh);
      b.mesh.geometry.dispose();
      b.mesh.material.dispose();
    }
    this.berries = [];

    const positions = [
      new THREE.Vector3(-1.5, 0, 0.2),   // peacock
      new THREE.Vector3(0.7, 0, 1.1),    // peahen
      new THREE.Vector3(-2.6, 0, 2.4),   // chicken
      new THREE.Vector3(4.6, 0, -3.1),   // duck swimming in pond!
    ];
    starterList.forEach((tex, idx) => {
      const pos = positions[idx % positions.length];
      this.addBirdInstant(tex, pos, idx === 0);
    });

    this.cameraGoal = null;
  }

  _animate() {
    this.rafId = requestAnimationFrame(() => this._animate());
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.elapsed += dt;

    for (const cloud of this.clouds) {
      cloud.position.x += dt * 0.38;
      if (cloud.position.x > 30) cloud.position.x = -30;
    }

    if (this.motes) {
      this.motes.rotation.y += dt * 0.025;
      this.motes.position.y = Math.sin(this.elapsed * 0.8) * 0.25;
    }

    if (this.pondWater) {
      this.pondWater.material.emissiveIntensity = 0.14 + Math.sin(this.elapsed * 2.2) * 0.07;
    }

    // Update water ripples
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rp = this.ripples[i];
      rp.life += dt;
      const t = rp.life / rp.maxLife;
      if (t >= 1) {
        this.scene.remove(rp.mesh);
        rp.mesh.geometry.dispose();
        rp.mesh.material.dispose();
        this.ripples.splice(i, 1);
        continue;
      }
      rp.mesh.scale.setScalar(1 + t * 3.8);
      rp.mesh.material.opacity = (1 - t) * 0.65;
    }

    // Update berries
    for (let i = this.berries.length - 1; i >= 0; i--) {
      const b = this.berries[i];
      b.age += dt;
      if (!b.landed) {
        b.vy -= 14 * dt;
        b.mesh.position.y += b.vy * dt;
        if (b.mesh.position.y <= 0.14) {
          b.mesh.position.y = 0.14;
          if (Math.abs(b.vy) > 1.8) {
            b.vy = -b.vy * 0.42;
          } else {
            b.vy = 0;
            b.landed = true;
          }
        }
      }
      if (b.eaten || b.age > 24) {
        this.scene.remove(b.mesh);
        b.mesh.geometry.dispose();
        b.mesh.material.dispose();
        this.berries.splice(i, 1);
      }
    }

    // Assign any remaining uneaten, untargeted berries to idle/wandering birds
    if (this.berries.length > 0) {
      const targeted = new Set();
      for (const bird of this.birds) {
        if (bird.targetBerry && !bird.targetBerry.eaten) {
          targeted.add(bird.targetBerry);
        }
      }
      const availableBirds = this.birds.filter((bird) => bird.state === 'wander' || bird.state === 'idle');
      for (const berry of this.berries) {
        if (availableBirds.length === 0) break;
        if (berry.eaten || targeted.has(berry)) continue;
        let bestIdx = 0;
        let bestDist = Infinity;
        for (let i = 0; i < availableBirds.length; i++) {
          const d = availableBirds[i].group.position.distanceTo(berry.mesh.position);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = i;
          }
        }
        const [chosen] = availableBirds.splice(bestIdx, 1);
        chosen.assignBerry(berry);
        targeted.add(berry);
      }
    }

    // Update all birds AI + animation
    const ctx = {
      pickWanderTarget: (sp) => this.pickWanderTarget(sp),
      pickPondTarget: () => this.pickPondTarget(),
      pickPondShoreTarget: () => this.pickPondShoreTarget(),
      pondCenter: POND_CENTER,
      isPointInPond: (x, z, pad) => this.isPointInPond(x, z, pad),
      allBirds: this.birds,
      berries: this.berries,
      onBerryEaten: (berry) => {
        berry.eaten = true;
        this._spawnBurst(berry.mesh.position.clone().add(new THREE.Vector3(0, 0.3, 0)), '#ffd166', 10, 'heart');
      },
      onPeckSound: () => this.sound.playPeck(),
      onDrinkSound: () => this.sound.playDrink(),
      onWaterRipple: (pos) => this._spawnWaterRipple(pos),
      onWaterSplash: () => this.sound.playWaterSplash(),
      onCourtship: (male, female) => {
        const mid = male.group.position.clone().add(female.group.position).multiplyScalar(0.5);
        mid.y = 1.65;
        this._spawnBurst(mid, '#ff7eb6', 12, 'heart');
        this.sound.playPeacockChirp();
      },
    };
    for (const b of this.birds) {
      b.update(dt, this.elapsed, ctx);
    }

    // Update celebration particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life += dt;
      const t = pt.life / pt.maxLife;
      if (t >= 1) {
        this.scene.remove(pt.sprite);
        pt.sprite.material.dispose();
        this.particles.splice(i, 1);
        continue;
      }
      pt.vy -= 4.5 * dt;
      pt.sprite.position.x += pt.vx * dt;
      pt.sprite.position.y += pt.vy * dt;
      pt.sprite.position.z += pt.vz * dt;
      pt.sprite.material.opacity = 1 - t;
      pt.sprite.scale.setScalar(pt.baseScale * (1 - t * 0.45));
    }

    this._updateHatch(dt);

    // Fixed storybook camera with gentle ambient sway (or smooth hatch close-up)
    if (this.cameraGoal) {
      this.camera.position.lerp(this.cameraGoal.pos, Math.min(1, dt * 3.0));
      this.cameraLookAt.lerp(this.cameraGoal.target, Math.min(1, dt * 3.5));
    } else {
      const swayAzimuth = Math.sin(this.elapsed * 0.24) * 0.13; // ~±7.5° gentle sway
      const swayRadius = 12.6 + Math.cos(this.elapsed * 0.19) * 0.28;
      const swayY = 5.5 + Math.sin(this.elapsed * 0.37) * 0.22;
      this._desiredCamPos.set(
        0.3 + Math.sin(swayAzimuth) * swayRadius,
        swayY,
        Math.cos(swayAzimuth) * swayRadius
      );
      this._desiredLookAt.set(0.3 + Math.sin(swayAzimuth * 0.5) * 0.25, 1.05, 0);
      this.camera.position.lerp(this._desiredCamPos, Math.min(1, dt * 2.5));
      this.cameraLookAt.lerp(this._desiredLookAt, Math.min(1, dt * 3.0));
    }

    this.camera.lookAt(this.cameraLookAt);
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this._onResize);
    this._cleanupHatch();
    this.renderer.dispose();
  }
}
