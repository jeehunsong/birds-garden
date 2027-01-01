import * as THREE from 'three';
import {
  TEMPLATE_SIZE,
  getSpeciesConfig,
  getFeatherAnglesRad,
  getFeatherRadii,
  traceFeatherLobe,
} from './birdTemplates.js';

/**
 * Create a single feather-blade BufferGeometry UV-mapped precisely to feather `index`
 * inside the species' canonical 1024×1024 `tailCanvas` texture.
 */
function createFeatherBladeGeometry(species, index) {
  const cfg = getSpeciesConfig(species);
  const angles = getFeatherAnglesRad(species);
  const angleRad = angles[index];
  const radii = getFeatherRadii(cfg, index);
  const rInnerUV = radii.innerR - 6;
  const rOuterUV = radii.outerR + 6;

  // Species-specific 3D tail dimensions
  const tailDims = {
    peacock: { rIn: 0.16, rOut: 1.88, halfDeg: 12.5, wStart: 2.15, wEnd: 1.42, cup: 0.09 },
    peahen:  { rIn: 0.14, rOut: 1.08, halfDeg: 14.0, wStart: 1.85, wEnd: 1.25, cup: 0.06 },
    chicken: { rIn: 0.12, rOut: 0.86, halfDeg: 20.0, wStart: 1.55, wEnd: 1.15, cup: 0.08 },
    duck:    { rIn: 0.10, rOut: 0.58, halfDeg: 19.0, wStart: 1.45, wEnd: 1.05, cup: 0.05 },
  };
  const dim = tailDims[cfg.id] || tailDims.peacock;
  const halfAngle = (dim.halfDeg * Math.PI) / 180;
  const radialSegs = 6;
  const arcSegs = 6;
  const halfThickness = 0.0025;

  const positions = [];
  const uvs = [];
  const indices = [];

  const rowLen = arcSegs + 1;
  const vertsPerSide = (radialSegs + 1) * rowLen;

  // Build explicit front (+Z) and back (-Z) surfaces with genuine outward normals
  // so both sides render crisply on all WebGL/Safari GPUs.
  for (let sideIdx = 0; sideIdx < 2; sideIdx++) {
    const zOffset = sideIdx === 0 ? halfThickness : -halfThickness;
    for (let ri = 0; ri <= radialSegs; ri++) {
      const rt = ri / radialSegs;
      const rUV = rInnerUV + (rOuterUV - rInnerUV) * rt;
      const rW = dim.rIn + (dim.rOut - dim.rIn) * rt;
      const widthScale = THREE.MathUtils.lerp(dim.wStart, dim.wEnd, rt);
      for (let ai = 0; ai <= arcSegs; ai++) {
        const at = ai / arcSegs;
        const deltaA = -halfAngle + halfAngle * 2 * at;
        const worldDeltaA = deltaA * widthScale;

        const lx = Math.sin(worldDeltaA) * rW;
        const ly = Math.cos(worldDeltaA) * rW;
        const lz = Math.sin(rt * Math.PI) * dim.cup - Math.abs(at - 0.5) * 0.04 + zOffset;
        positions.push(lx, ly, lz);

        const ca = angleRad + deltaA;
        const px = cfg.tailPivot.x + Math.cos(ca) * rUV;
        const py = cfg.tailPivot.y + Math.sin(ca) * rUV;
        const u = px / TEMPLATE_SIZE;
        const v = 1 - py / TEMPLATE_SIZE;
        uvs.push(u, v);
      }
    }

    const base = sideIdx * vertsPerSide;
    for (let ri = 0; ri < radialSegs; ri++) {
      for (let ai = 0; ai < arcSegs; ai++) {
        const a = base + ri * rowLen + ai;
        const b = a + 1;
        const c = a + rowLen;
        const d = c + 1;
        if (sideIdx === 0) {
          indices.push(a, b, c);
          indices.push(b, d, c);
        } else {
          indices.push(a, c, b);
          indices.push(b, c, d);
        }
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Create a single-feather isolated canvas texture using the species' exact traceFeatherLobe.
 */
function createSingleFeatherTexture(species, tailCanvas, index) {
  const cfg = getSpeciesConfig(species);
  const angles = getFeatherAnglesRad(species);
  const radii = getFeatherRadii(cfg, index);
  const c = document.createElement('canvas');
  c.width = TEMPLATE_SIZE;
  c.height = TEMPLATE_SIZE;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, TEMPLATE_SIZE, TEMPLATE_SIZE);

  const ang = angles[index];
  ctx.save();
  ctx.translate(cfg.tailPivot.x, cfg.tailPivot.y);
  ctx.rotate(ang);
  traceFeatherLobe(ctx, radii.innerR - 8, radii.outerR + 6, cfg.featherMaxHalfW + 4);
  ctx.clip();
  ctx.rotate(-ang);
  ctx.translate(-cfg.tailPivot.x, -cfg.tailPivot.y);
  ctx.drawImage(tailCanvas, 0, 0);
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Multi-species cute procedural 3D Bird character supporting:
 * - 'peacock' : Male Peacock with 7-blade dramatic tail fan, colorable crown crest, courtship display
 * - 'peahen'  : Female Peahen with graceful slimmer body, 5-blade gentle tail, colorable crown crest
 * - 'chicken' : Plump Chicken with colorable 3-lobe comb & wattle, ground scratching & wing flapping
 * - 'duck'    : Plump Duck with colorable wide bill, webbed feet, pond swimming & ripples
 */
export class Bird3D {
  constructor(textures, id) {
    this.id = id;
    this.species = textures.species || 'peacock';
    this.cfg = getSpeciesConfig(this.species);
    this.accentColor = textures.accentColor || this.cfg.badgeColor;

    this.group = new THREE.Group();
    this.group.userData.birdId = id;
    this.group.userData.species = this.species;

    // Species scale
    const scales = {
      peacock: 1.0,
      peahen: 0.88,
      chicken: 0.84,
      duck: 0.84,
    };
    this.baseScale = scales[this.species] || 1.0;
    this.group.scale.setScalar(this.baseScale);

    // Animation & AI state
    this.state = 'wander'; // 'wander' | 'idle' | 'strut' | 'greeting' | 'seekBerry' | 'peck' | 'scratch' | 'swim' | 'courtship' | 'admire' | 'goDrink' | 'drink'
    this.stateTimer = 2 + Math.random() * 2;
    this.fanOpen = this.species === 'peacock' ? 0.28 : 0.35;
    this.targetFanOpen = this.fanOpen;
    this.fanVelocity = 0;
    this.walkPhase = Math.random() * Math.PI * 2;
    this.blinkTimer = 1.5 + Math.random() * 3.5;
    this.blinkAmount = 0;
    this.hopTime = 0;
    this.hopDuration = 0;
    this.hopHeight = 0;
    this.targetPos = new THREE.Vector3(0, 0, 0);
    this.targetBerry = null;
    this.peckCount = 0;
    this.peckTimer = 0;
    this.courtshipCooldown = 4 + Math.random() * 6;
    this.courtshipPartner = null;
    this.drinkCooldown = 4 + Math.random() * 6;
    this.drinkTimer = 0;
    this.drinkSipCount = 0;
    this.isInWater = false;
    this.rippleTimer = 0;
    this.swimAngle = Math.random() * Math.PI * 2;
    this.baseYaw = Math.random() * Math.PI * 2;

    this._buildTextures(textures);
    this._buildMesh();

    // Mark every child mesh for easy raycasting
    this.group.traverse((obj) => {
      if (obj.isMesh) {
        obj.userData.birdId = id;
        obj.userData.species = this.species;
        obj.castShadow = true;
        obj.receiveShadow = false;
      }
    });
  }

  _buildTextures(textures) {
    this.bodyTex = new THREE.CanvasTexture(textures.bodyCanvas);
    this.bodyTex.colorSpace = THREE.SRGBColorSpace;

    this.wingLeftTex = new THREE.CanvasTexture(textures.wingLeftCanvas);
    this.wingLeftTex.colorSpace = THREE.SRGBColorSpace;

    this.wingRightTex = new THREE.CanvasTexture(textures.wingRightCanvas);
    this.wingRightTex.colorSpace = THREE.SRGBColorSpace;

    this.featherTextures = [];
    for (let i = 0; i < this.cfg.featherCount; i++) {
      this.featherTextures.push(createSingleFeatherTexture(this.species, textures.tailCanvas, i));
    }

    this.headColor = new THREE.Color(textures.headColor || this.cfg.defaultColor);
    this.crestColor = new THREE.Color(textures.crestColor || '#ffd166');
    this.combColor = new THREE.Color(textures.combColor || '#ff595e');
    this.wattleColor = new THREE.Color(textures.wattleColor || textures.combColor || '#ff595e');
    this.billColor = new THREE.Color(textures.billColor || '#ff9f43');
  }

  _buildMesh() {
    const isDuck = this.species === 'duck';
    const isChicken = this.species === 'chicken';
    const isPeahen = this.species === 'peahen';

    this.baseBodyY = isDuck ? 0.56 : isChicken ? 0.64 : 0.72;
    this.bodyPivot = new THREE.Group();
    this.bodyPivot.position.y = this.baseBodyY;
    this.group.add(this.bodyPivot);

    // 1. Plump Body
    const bodyGeo = new THREE.SphereGeometry(0.46, 28, 22);
    const bodyMat = new THREE.MeshStandardMaterial({
      map: this.bodyTex,
      roughness: 0.62,
      metalness: 0.04,
    });
    this.bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    if (isDuck) {
      // Cozy boat-like plump duck body
      this.bodyMesh.scale.set(1.06, 0.92, 1.24);
    } else if (isChicken) {
      // Chubby round hen/chicken body
      this.bodyMesh.scale.set(1.08, 1.06, 1.12);
    } else if (isPeahen) {
      // Slightly sleeker graceful peahen body
      this.bodyMesh.scale.set(0.88, 1.04, 1.02);
    } else {
      this.bodyMesh.scale.set(0.95, 1.08, 1.05);
    }
    this.bodyMesh.rotation.y = -Math.PI / 2;
    this.bodyPivot.add(this.bodyMesh);

    const headBaseMat = new THREE.MeshStandardMaterial({
      color: this.headColor,
      roughness: 0.64,
    });

    // Soft cute rump puff
    const rumpMesh = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), headBaseMat);
    rumpMesh.position.set(0, 0.06, isDuck ? -0.44 : -0.34);
    this.bodyPivot.add(rumpMesh);

    // 2. Folded Side Wings
    const wingGeo = new THREE.SphereGeometry(0.28, 18, 14);
    const wingX = isDuck || isChicken ? 0.43 : 0.37;

    this.leftWingPivot = new THREE.Group();
    this.leftWingPivot.position.set(-wingX, 0.05, -0.02);
    const leftWingMesh = new THREE.Mesh(
      wingGeo,
      new THREE.MeshStandardMaterial({ map: this.wingLeftTex, roughness: 0.62 })
    );
    leftWingMesh.scale.set(0.46, isDuck ? 0.92 : 1.05, isDuck ? 1.32 : 1.22);
    leftWingMesh.rotation.z = 0.2;
    leftWingMesh.position.set(-0.04, -0.04, -0.04);
    this.leftWingPivot.add(leftWingMesh);
    this.bodyPivot.add(this.leftWingPivot);

    this.rightWingPivot = new THREE.Group();
    this.rightWingPivot.position.set(wingX, 0.05, -0.02);
    const rightWingMesh = new THREE.Mesh(
      wingGeo,
      new THREE.MeshStandardMaterial({ map: this.wingRightTex, roughness: 0.62 })
    );
    rightWingMesh.scale.set(0.46, isDuck ? 0.92 : 1.05, isDuck ? 1.32 : 1.22);
    rightWingMesh.rotation.z = -0.2;
    rightWingMesh.position.set(0.04, -0.04, -0.04);
    this.rightWingPivot.add(rightWingMesh);
    this.bodyPivot.add(this.rightWingPivot);

    // 3. Neck & Round Cute Head
    this.neckPivot = new THREE.Group();
    if (isDuck) {
      this.neckPivot.position.set(0, 0.28, 0.28);
    } else if (isChicken) {
      this.neckPivot.position.set(0, 0.30, 0.22);
    } else {
      this.neckPivot.position.set(0, 0.36, 0.20);
    }
    this.bodyPivot.add(this.neckPivot);

    const neckH = isDuck ? 0.26 : isChicken ? 0.24 : isPeahen ? 0.42 : 0.44;
    const neckMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(isDuck ? 0.17 : 0.15, isDuck ? 0.22 : 0.21, neckH, 16),
      headBaseMat
    );
    neckMesh.position.set(0, neckH * 0.4, 0.02);
    neckMesh.rotation.x = 0.14;
    this.neckPivot.add(neckMesh);

    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, isDuck ? 0.30 : isChicken ? 0.28 : 0.42, 0.06);
    this.neckPivot.add(this.headGroup);

    const headR = isDuck ? 0.31 : isChicken ? 0.29 : isPeahen ? 0.26 : 0.28;
    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(headR, 24, 20), headBaseMat);
    headMesh.scale.set(1.04, 0.96, 1.02);
    this.headGroup.add(headMesh);

    // Glossy Cartoon Eyes + white catchlights
    this.eyeGroups = [];
    const eyeDarkMat = new THREE.MeshStandardMaterial({
      color: 0x24170f,
      roughness: 0.15,
      metalness: 0.1,
    });
    const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const eyeSpread = isDuck ? 0.14 : 0.125;
    const eyeY = isDuck ? 0.065 : 0.035;
    const eyeZ = headR * 0.84;

    for (const side of [-1, 1]) {
      const eg = new THREE.Group();
      eg.position.set(side * eyeSpread, eyeY, eyeZ);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.058, 16, 14), eyeDarkMat);
      eg.add(ball);
      const shine1 = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), whiteMat);
      shine1.position.set(0.018, 0.022, 0.045);
      eg.add(shine1);
      const shine2 = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 8), whiteMat);
      shine2.position.set(-0.015, -0.018, 0.046);
      eg.add(shine2);
      this.headGroup.add(eg);
      this.eyeGroups.push(eg);
    }

    // Rosy Cheeks
    const cheekMat = new THREE.MeshBasicMaterial({
      color: 0xff8fa3,
      transparent: true,
      opacity: 0.72,
    });
    for (const side of [-1, 1]) {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), cheekMat);
      cheek.scale.set(1.25, 0.7, 0.45);
      cheek.position.set(side * (eyeSpread + 0.06), eyeY - 0.075, eyeZ - 0.035);
      this.headGroup.add(cheek);
    }

    // Beak / Duck Bill
    if (isDuck) {
      const billMat = new THREE.MeshStandardMaterial({
        color: this.billColor,
        roughness: 0.38,
      });
      this.upperBeak = new THREE.Mesh(new THREE.SphereGeometry(0.15, 18, 14), billMat);
      this.upperBeak.scale.set(1.22, 0.42, 1.38);
      this.upperBeak.position.set(0, -0.025, headR + 0.07);
      this.headGroup.add(this.upperBeak);

      this.lowerBeak = new THREE.Mesh(new THREE.SphereGeometry(0.125, 16, 12), billMat);
      this.lowerBeak.scale.set(1.06, 0.34, 1.18);
      this.lowerBeak.position.set(0, -0.072, headR + 0.045);
      this.headGroup.add(this.lowerBeak);
    } else {
      const beakMat = new THREE.MeshStandardMaterial({
        color: 0xff9f43,
        roughness: 0.42,
      });
      this.upperBeak = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.16, 12), beakMat);
      this.upperBeak.rotation.x = Math.PI / 2 + 0.15;
      this.upperBeak.position.set(0, -0.025, headR + 0.02);
      this.headGroup.add(this.upperBeak);

      this.lowerBeak = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.11, 10), beakMat);
      this.lowerBeak.rotation.x = Math.PI / 2 + 0.4;
      this.lowerBeak.position.set(0, -0.06, headR);
      this.headGroup.add(this.lowerBeak);
    }

    // Species-specific Head Toppers (Colorable Crown Crest / Chicken Comb & Wattle / Duck Tuft)
    this.crownGroup = new THREE.Group();
    this.crownGroup.position.set(0, headR - 0.03, -0.01);
    this.headGroup.add(this.crownGroup);

    if (this.species === 'peacock' || this.species === 'peahen') {
      const stemMat = new THREE.MeshStandardMaterial({ color: 0x4e3524, roughness: 0.7 });
      const tipMat = new THREE.MeshStandardMaterial({ color: this.crestColor, roughness: 0.4 });
      const crestScale = isPeahen ? 0.85 : 1.0;
      [-0.36, 0, 0.36].forEach((rotZ, idx) => {
        const cg = new THREE.Group();
        cg.rotation.z = rotZ;
        cg.rotation.x = -0.15;
        const len = (idx === 1 ? 0.26 : 0.22) * crestScale;
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, len, 8), stemMat);
        stem.position.y = len * 0.5;
        cg.add(stem);
        const tip = new THREE.Mesh(
          new THREE.SphereGeometry((idx === 1 ? 0.058 : 0.048) * crestScale, 12, 10),
          tipMat
        );
        tip.position.y = len;
        cg.add(tip);
        this.crownGroup.add(cg);
      });
    } else if (isChicken) {
      // Chunky 3-lobe colorable Comb!
      const combMat = new THREE.MeshStandardMaterial({ color: this.combColor, roughness: 0.45 });
      [
        { z: 0.09, y: 0.06, r: 0.072 },
        { z: 0.0,  y: 0.09, r: 0.088 },
        { z: -0.09, y: 0.06, r: 0.074 },
      ].forEach((lobe) => {
        const m = new THREE.Mesh(new THREE.SphereGeometry(lobe.r, 14, 12), combMat);
        m.scale.set(0.62, 1.15, 0.92);
        m.position.set(0, lobe.y, lobe.z);
        this.crownGroup.add(m);
      });

      // Cute colorable double-drop Wattle under the beak!
      const wattleMat = new THREE.MeshStandardMaterial({ color: this.wattleColor, roughness: 0.45 });
      for (const side of [-1, 1]) {
        const w = new THREE.Mesh(new THREE.SphereGeometry(0.046, 12, 10), wattleMat);
        w.scale.set(0.82, 1.25, 0.8);
        w.position.set(side * 0.042, -0.135, headR - 0.02);
        this.headGroup.add(w);
      }
    } else if (isDuck) {
      // Cute duck head hair tuft
      const tuft1 = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 10), headBaseMat);
      tuft1.position.set(-0.02, 0.06, 0.02);
      tuft1.rotation.z = 0.35;
      tuft1.rotation.x = -0.2;
      this.crownGroup.add(tuft1);

      const tuft2 = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.11, 10), headBaseMat);
      tuft2.position.set(0.04, 0.045, -0.02);
      tuft2.rotation.z = -0.45;
      tuft2.rotation.x = -0.25;
      this.crownGroup.add(tuft2);
    }

    // 4. Legs & Feet
    const legMat = new THREE.MeshStandardMaterial({ color: 0xff9f43, roughness: 0.5 });
    const legSpread = isDuck ? 0.18 : 0.16;
    this.leftLegPivot = this._createLeg(legMat, -legSpread, isDuck);
    this.rightLegPivot = this._createLeg(legMat, legSpread, isDuck);
    this.group.add(this.leftLegPivot);
    this.group.add(this.rightLegPivot);

    // 5. Tail Blades (7 for peacock, 5 for peahen, 3 for chicken/duck)
    this.tailPivot = new THREE.Group();
    if (isDuck) {
      this.tailPivot.position.set(0, 0.12, -0.46);
    } else if (isChicken) {
      this.tailPivot.position.set(0, 0.16, -0.38);
    } else {
      this.tailPivot.position.set(0, 0.16, -0.34);
    }
    this.bodyPivot.add(this.tailPivot);

    this.featherBlades = [];
    const count = this.cfg.featherCount;
    const mid = (count - 1) / 2;
    const fanStepDeg = this.species === 'peacock' ? 19.0 : isPeahen ? 17.5 : isChicken ? 22.0 : 20.0;

    // Distinct Z offsets (>= 0.008 apart) so double-sided blades never z-fight even when folded
    const zDepthMaps = {
      7: [-0.042, -0.026, -0.010, 0.008, -0.002, -0.018, -0.034],
      5: [-0.026, -0.010, 0.008, -0.002, -0.018],
      3: [-0.012, 0.008, -0.002],
    };
    const zMap = zDepthMaps[count];

    for (let i = 0; i < count; i++) {
      const bladePivot = new THREE.Group();
      const zOff = zMap ? zMap[i] : -Math.abs(i - mid) * 0.016 + (i > mid ? 0.008 : 0);
      bladePivot.position.set(0, 0, zOff);

      const bladeGeo = createFeatherBladeGeometry(this.species, i);
      const bladeMat = new THREE.MeshStandardMaterial({
        map: this.featherTextures[i],
        side: THREE.FrontSide,
        alphaTest: 0.25,
        roughness: 0.58,
        metalness: 0.05,
      });
      const bladeMesh = new THREE.Mesh(bladeGeo, bladeMat);
      bladePivot.add(bladeMesh);
      this.tailPivot.add(bladePivot);

      const openAngleZ = -((i - mid) * fanStepDeg * Math.PI) / 180;
      const closedAngleZ = this.species === 'peacock' ? openAngleZ * 0.06 : openAngleZ * 0.42;
      this.featherBlades.push({ pivot: bladePivot, openAngleZ, closedAngleZ });
    }
    this._applyTailPose(this.fanOpen, 0);
  }

  _createLeg(mat, xOffset, webbed = false) {
    const legH = webbed ? 0.24 : this.species === 'chicken' ? 0.30 : 0.36;
    const pivot = new THREE.Group();
    pivot.position.set(xOffset, legH, 0.02);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.030, legH, 10), mat);
    shin.position.y = -legH * 0.5;
    pivot.add(shin);

    const footGroup = new THREE.Group();
    footGroup.position.set(0, -legH + 0.02, 0.03);

    if (webbed) {
      // Cute wide webbed duck foot
      const web = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.032, 3), mat);
      web.scale.set(1.1, 1, 1.35);
      web.position.set(0, 0, 0.06);
      footGroup.add(web);
    } else {
      [-0.38, 0, 0.38].forEach((ang) => {
        const toe = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.10, 6, 8), mat);
        toe.rotation.x = Math.PI / 2;
        toe.rotation.z = -ang;
        toe.position.set(Math.sin(ang) * 0.058, 0, Math.cos(ang) * 0.058);
        footGroup.add(toe);
      });
    }
    pivot.add(footGroup);
    return pivot;
  }

  _applyTailPose(openAmount, time) {
    const clamped = Math.max(0, Math.min(1.08, openAmount));
    if (this.species === 'peacock') {
      const foldedTilt = -0.92;
      const openTilt = -0.06;
      this.tailPivot.rotation.x = THREE.MathUtils.lerp(foldedTilt, openTilt, Math.min(1, clamped));
      this.tailPivot.rotation.z = clamped > 0.5 ? Math.sin(time * 9) * 0.035 * (clamped - 0.5) : 0;
      this.tailPivot.scale.setScalar(THREE.MathUtils.lerp(0.82, 1.06, Math.min(1, clamped)));
    } else if (this.species === 'peahen') {
      // Graceful smaller tail fan that tilts gently upward when happy
      const foldedTilt = -0.82;
      const openTilt = -0.28;
      this.tailPivot.rotation.x = THREE.MathUtils.lerp(foldedTilt, openTilt, Math.min(1, clamped));
      this.tailPivot.rotation.z = Math.sin(time * 4.5 + this.id) * 0.04;
      this.tailPivot.scale.setScalar(THREE.MathUtils.lerp(0.88, 1.04, Math.min(1, clamped)));
    } else if (this.species === 'chicken') {
      // Perky upright chicken tail plumes
      this.tailPivot.rotation.x = THREE.MathUtils.lerp(-0.42, -0.15, Math.min(1, clamped));
      this.tailPivot.rotation.z = Math.sin(time * 7 + this.id) * 0.05;
    } else {
      // Cute wagging duck tail!
      this.tailPivot.rotation.x = -0.55;
      const wagSpeed = this.isInWater || this.state === 'strut' ? 14 : 6;
      this.tailPivot.rotation.z = Math.sin(time * wagSpeed + this.id) * (this.isInWater ? 0.16 : 0.08);
    }

    const mid = (this.featherBlades.length - 1) / 2;
    for (let i = 0; i < this.featherBlades.length; i++) {
      const b = this.featherBlades[i];
      const distFromCenter = mid > 0 ? Math.abs(i - mid) / mid : 0;
      const localOpen = Math.max(0, Math.min(1.0, (clamped - distFromCenter * 0.1) / 0.88));
      b.pivot.rotation.z = THREE.MathUtils.lerp(b.closedAngleZ, b.openAngleZ, localOpen);
    }
  }

  triggerHop(height = 0.45, duration = 0.42) {
    this.hopTime = 0;
    this.hopDuration = duration;
    this.hopHeight = height;
  }

  triggerShowOff(duration = 2.8) {
    this.state = 'strut';
    this.stateTimer = duration;
    this.targetFanOpen = this.species === 'peacock' ? 1.05 : this.species === 'peahen' ? 0.78 : 0.9;
    this.targetBerry = null;
    this.triggerHop(this.isInWater ? 0.28 : 0.40, 0.36);
  }

  triggerGreeting(facePos, duration = 2.6) {
    this.state = 'greeting';
    this.stateTimer = duration;
    this.targetFanOpen = this.species === 'peacock' ? 1.05 : 0.8;
    this.targetBerry = null;
    if (facePos) {
      const dx = facePos.x - this.group.position.x;
      const dz = facePos.z - this.group.position.z;
      this.baseYaw = Math.atan2(dx, dz);
      this.group.rotation.y = this.baseYaw;
    }
    this.triggerHop(0.55, 0.46);
  }

  triggerCourtship(partner, isMale) {
    this.courtshipPartner = partner;
    this.courtshipCooldown = 14 + Math.random() * 8;
    this.targetBerry = null;
    if (isMale) {
      this.state = 'courtship';
      this.stateTimer = 3.4;
      this.targetFanOpen = 1.06;
      this.triggerHop(0.32, 0.35);
    } else {
      this.state = 'admire';
      this.stateTimer = 3.4;
      this.targetFanOpen = 0.65;
    }
  }

  assignBerry(berry) {
    if (this.state === 'greeting' || this.state === 'courtship') return;
    this.targetBerry = berry;
    this.state = 'seekBerry';
    this.stateTimer = 8;
    this.targetFanOpen = 0.2;
  }

  _startDrinking() {
    this.state = 'drink';
    this.stateTimer = 2.65;
    this.drinkSipCount = 0;
    this.drinkTimer = 0.42;
    this.targetFanOpen = 0.22;
    this.targetBerry = null;
  }

  _pickAwayFromPondTarget(pondCenter, pickWanderTarget) {
    if (pondCenter) {
      const baseAngle = Math.atan2(
        this.group.position.z - pondCenter.y,
        this.group.position.x - pondCenter.x
      );
      const a = baseAngle + (Math.random() - 0.5) * 1.1;
      const dist = 2.4 + Math.random() * 1.8;
      let tx = this.group.position.x + Math.cos(a) * dist;
      let tz = this.group.position.z + Math.sin(a) * dist;
      const r = Math.hypot(tx, tz);
      if (r > 7.2) {
        tx *= 7.2 / r;
        tz *= 7.2 / r;
      }
      return new THREE.Vector3(tx, 0, tz);
    }
    return pickWanderTarget(this.species);
  }

  update(dt, elapsed, ctx) {
    const {
      pickWanderTarget,
      pickPondTarget,
      pickPondShoreTarget,
      pondCenter,
      isPointInPond,
      allBirds,
      berries,
      onBerryEaten,
      onPeckSound,
      onDrinkSound,
      onWaterRipple,
      onWaterSplash,
      onCourtship,
    } = ctx;

    this.stateTimer -= dt;
    this.courtshipCooldown = Math.max(0, this.courtshipCooldown - dt);
    this.drinkCooldown = Math.max(0, this.drinkCooldown - dt);

    let moveSpeed = 0;
    let desiredYaw = this.group.rotation.y;

    // Male Peacock -> Female Peahen autonomous courtship trigger!
    if (
      this.species === 'peacock' &&
      this.courtshipCooldown <= 0 &&
      (this.state === 'wander' || this.state === 'idle')
    ) {
      for (const other of allBirds) {
        if (
          other.species === 'peahen' &&
          other.courtshipCooldown <= 0 &&
          (other.state === 'wander' || other.state === 'idle')
        ) {
          const d = this.group.position.distanceTo(other.group.position);
          if (d < 3.2 && d > 0.7) {
            this.triggerCourtship(other, true);
            other.triggerCourtship(this, false);
            if (onCourtship) onCourtship(this, other);
            break;
          }
        }
      }
    }

    // 1. State Machine
    if (this.state === 'courtship' || this.state === 'admire') {
      if (this.courtshipPartner) {
        const dx = this.courtshipPartner.group.position.x - this.group.position.x;
        const dz = this.courtshipPartner.group.position.z - this.group.position.z;
        desiredYaw = Math.atan2(dx, dz) + (this.state === 'courtship' ? Math.sin(elapsed * 5) * 0.14 : 0);
      }
      this.targetFanOpen = this.state === 'courtship' ? 1.05 : 0.65;
      if (this.stateTimer <= 0) {
        this.courtshipPartner = null;
        this.state = 'wander';
        this.stateTimer = 3 + Math.random() * 2.5;
        this.targetFanOpen = 0.28;
        this.targetPos.copy(pickWanderTarget(this.species));
      }
    } else if (this.state === 'greeting' || this.state === 'strut') {
      this.targetFanOpen = this.species === 'peacock' ? 1.02 + Math.sin(elapsed * 8) * 0.04 : 0.8;
      if (this.state === 'strut') {
        desiredYaw = this.group.rotation.y + Math.sin(elapsed * 3.5 + this.id) * 0.015;
      }
      if (this.stateTimer <= 0) {
        if (this.species === 'duck' && this.isInWater) {
          this.state = 'swim';
          this.stateTimer = 4 + Math.random() * 3;
          this.targetPos.copy(pickPondTarget());
        } else {
          this.state = 'wander';
          this.stateTimer = 2.8 + Math.random() * 2.5;
          this.targetFanOpen = 0.28;
          this.targetPos.copy(pickWanderTarget(this.species));
        }
      }
    } else if (this.state === 'swim' && this.species === 'duck') {
      // Duck swimming gracefully in the pond!
      const dx = this.targetPos.x - this.group.position.x;
      const dz = this.targetPos.z - this.group.position.z;
      const dist = Math.hypot(dx, dz);
      if (this.stateTimer <= 0) {
        // Occasionally stay swimming or waddle back onto meadow
        if (Math.random() < 0.45) {
          this.stateTimer = 4.5 + Math.random() * 3.5;
          this.targetPos.copy(pickPondTarget());
        } else {
          this.state = 'wander';
          this.stateTimer = 4 + Math.random() * 3;
          this.targetPos.copy(pickWanderTarget('peacock')); // land point
        }
      } else if (dist < 0.5) {
        this.targetPos.copy(pickPondTarget());
      } else {
        desiredYaw = Math.atan2(dx, dz);
        moveSpeed = this.isInWater ? 1.05 : 1.35;
      }
    } else if (this.state === 'scratch' && this.species === 'chicken') {
      // Chicken scratching the meadow grass & pecking!
      this.targetFanOpen = 0.55;
      this.peckTimer -= dt;
      if (this.peckTimer <= 0) {
        this.peckTimer = 0.36;
        if (onPeckSound && Math.random() < 0.45) onPeckSound();
      }
      if (this.stateTimer <= 0) {
        this.state = 'wander';
        this.stateTimer = 3 + Math.random() * 3;
        this.targetPos.copy(pickWanderTarget(this.species));
      }
    } else if (this.state === 'seekBerry') {
      if (!this.targetBerry || this.targetBerry.eaten || !berries.includes(this.targetBerry)) {
        this.targetBerry = null;
        this.state = 'wander';
        this.stateTimer = 2;
      } else {
        const dx = this.targetBerry.mesh.position.x - this.group.position.x;
        const dz = this.targetBerry.mesh.position.z - this.group.position.z;
        const dist = Math.hypot(dx, dz);
        desiredYaw = Math.atan2(dx, dz);
        if (dist < 0.72) {
          this.state = 'peck';
          this.peckCount = 3;
          this.peckTimer = 0.12;
          this.stateTimer = 1.5;
        } else {
          moveSpeed = 2.3;
        }
      }
    } else if (this.state === 'peck') {
      this.targetFanOpen = 0.42;
      this.peckTimer -= dt;
      if (this.peckTimer <= 0) {
        this.peckCount--;
        this.peckTimer = 0.24;
        if (onPeckSound) onPeckSound();
        if (this.peckCount <= 0) {
          if (this.targetBerry && !this.targetBerry.eaten) {
            onBerryEaten(this.targetBerry, this);
          }
          this.targetBerry = null;
          this.triggerShowOff(1.5);
        }
      }
    } else if (this.state === 'goDrink' && this.species !== 'duck') {
      this.targetFanOpen = 0.24;
      const dx = this.targetPos.x - this.group.position.x;
      const dz = this.targetPos.z - this.group.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.55) {
        this._startDrinking();
      } else if (this.stateTimer <= 0) {
        this.state = 'wander';
        this.stateTimer = 3 + Math.random() * 2;
        this.targetPos.copy(pickWanderTarget(this.species));
      } else {
        desiredYaw = Math.atan2(dx, dz);
        moveSpeed = this.species === 'chicken' ? 1.25 : 1.15;
      }
    } else if (this.state === 'drink' && this.species !== 'duck') {
      this.targetFanOpen = 0.22;
      if (pondCenter) {
        const dx = pondCenter.x - this.group.position.x;
        const dz = pondCenter.y - this.group.position.z;
        desiredYaw = Math.atan2(dx, dz);
      }
      this.drinkTimer -= dt;
      if (this.drinkTimer <= 0 && this.drinkSipCount < 2) {
        this.drinkSipCount++;
        this.drinkTimer = 0.72;
        if (onDrinkSound) onDrinkSound();
        if (onWaterRipple && pondCenter) {
          const toPondX = pondCenter.x - this.group.position.x;
          const toPondZ = pondCenter.y - this.group.position.z;
          const len = Math.hypot(toPondX, toPondZ) || 1;
          onWaterRipple(new THREE.Vector3(
            this.group.position.x + (toPondX / len) * 0.82,
            0,
            this.group.position.z + (toPondZ / len) * 0.82
          ));
        }
      }
      if (this.stateTimer <= 0) {
        this.drinkCooldown = 12 + Math.random() * 10;
        this.state = 'wander';
        this.stateTimer = 3.5 + Math.random() * 2.5;
        this.targetPos.copy(this._pickAwayFromPondTarget(pondCenter, pickWanderTarget));
      }
    } else if (this.state === 'idle') {
      this.targetFanOpen = 0.34;
      if (this.stateTimer <= 0) {
        const roll = Math.random();
        if (this.species === 'duck' && roll < 0.48) {
          this.state = 'swim';
          this.stateTimer = 6.5 + Math.random() * 4.5;
          this.targetPos.copy(pickPondTarget());
        } else if (this.species !== 'duck' && this.drinkCooldown <= 0 && pickPondShoreTarget && roll < 0.28) {
          this.state = 'goDrink';
          this.stateTimer = 10;
          this.targetPos.copy(pickPondShoreTarget());
        } else if (this.species === 'chicken' && roll < 0.62) {
          this.state = 'scratch';
          this.stateTimer = 2.2 + Math.random() * 1.4;
          this.peckTimer = 0.2;
        } else if (this.species === 'peacock' && roll < 0.52) {
          this.triggerShowOff(2.4);
        } else {
          this.state = 'wander';
          this.stateTimer = 3 + Math.random() * 3;
          this.targetPos.copy(pickWanderTarget(this.species));
        }
      }
    } else {
      // wander
      this.targetFanOpen = 0.28;
      const dx = this.targetPos.x - this.group.position.x;
      const dz = this.targetPos.z - this.group.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.55 || this.stateTimer <= 0) {
        this.state = 'idle';
        this.stateTimer = 1.4 + Math.random() * 2.2;
      } else {
        desiredYaw = Math.atan2(dx, dz);
        moveSpeed = this.species === 'duck' ? 1.15 : this.species === 'chicken' ? 1.35 : 1.25;
      }
    }

    // 2. Movement & gentle separation
    if (moveSpeed > 0.01) {
      let sepX = 0, sepZ = 0;
      for (const other of allBirds) {
        if (other === this) continue;
        const ox = this.group.position.x - other.group.position.x;
        const oz = this.group.position.z - other.group.position.z;
        const d = Math.hypot(ox, oz);
        if (d > 0.001 && d < 1.35) {
          const push = (1.35 - d) * 0.9;
          sepX += (ox / d) * push;
          sepZ += (oz / d) * push;
        }
      }

      const fwdX = Math.sin(this.group.rotation.y);
      const fwdZ = Math.cos(this.group.rotation.y);
      const nextX = this.group.position.x + (fwdX * moveSpeed + sepX) * dt;
      const nextZ = this.group.position.z + (fwdZ * moveSpeed + sepZ) * dt;

      // Non-duck birds stay cleanly outside the pond and drink at the shoreline!
      if (this.species !== 'duck' && isPointInPond(nextX, nextZ, 0.45)) {
        if (this.state === 'goDrink' || (this.state === 'wander' && this.drinkCooldown <= 0)) {
          this._startDrinking();
        } else {
          this.targetPos.copy(this._pickAwayFromPondTarget(pondCenter, pickWanderTarget));
        }
      } else {
        this.group.position.x = nextX;
        this.group.position.z = nextZ;
      }

      // Keep inside meadow clearing radius
      const r = Math.hypot(this.group.position.x, this.group.position.z);
      if (r > 8.0) {
        this.group.position.x *= 8.0 / r;
        this.group.position.z *= 8.0 / r;
        this.targetPos.copy(pickWanderTarget(this.species));
      }
    }

    // Check duck pond immersion & ripples!
    const wasInWater = this.isInWater;
    this.isInWater = this.species === 'duck' && isPointInPond(this.group.position.x, this.group.position.z, -0.15);
    if (this.isInWater && !wasInWater && onWaterSplash) {
      onWaterSplash();
      if (onWaterRipple) onWaterRipple(this.group.position);
    }
    if (this.isInWater) {
      this.rippleTimer -= dt;
      if (this.rippleTimer <= 0) {
        this.rippleTimer = moveSpeed > 0.1 ? 0.55 : 1.1;
        if (onWaterRipple) onWaterRipple(this.group.position);
      }
    }

    // Smooth shortest-angle yaw interpolation
    let yawDiff = desiredYaw - this.group.rotation.y;
    while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
    while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
    this.group.rotation.y += yawDiff * Math.min(1, dt * 6.5);

    // 3. Spring animation for Tail Fan
    const springK = 26;
    const damping = 7.2;
    const force = (this.targetFanOpen - this.fanOpen) * springK - this.fanVelocity * damping;
    this.fanVelocity += force * dt;
    this.fanOpen += this.fanVelocity * dt;
    this._applyTailPose(this.fanOpen, elapsed);

    // 4. Hop arc + water buoyancy offset
    let hopY = 0;
    if (this.hopDuration > 0) {
      this.hopTime += dt;
      const ht = Math.min(1, this.hopTime / this.hopDuration);
      hopY = Math.sin(ht * Math.PI) * this.hopHeight;
      if (ht >= 1) this.hopDuration = 0;
    }
    const waterOffset = this.isInWater ? -0.18 + Math.sin(elapsed * 3.8 + this.id) * 0.035 : 0;
    this.group.position.y = hopY + waterOffset;

    // 5. Waddle, swim paddling, scratching, wings, neck & beak animations
    if (this.isInWater) {
      // Cozy floating swim pose!
      this.walkPhase += dt * (moveSpeed * 7.5 + 2.5);
      this.leftLegPivot.rotation.x = Math.sin(this.walkPhase) * 0.7;
      this.rightLegPivot.rotation.x = -Math.sin(this.walkPhase) * 0.7;
      this.bodyPivot.position.y = this.baseBodyY;
      this.bodyPivot.rotation.z = Math.sin(elapsed * 2.8 + this.id) * 0.06;
      this.neckPivot.rotation.x = Math.sin(elapsed * 2.4 + this.id) * 0.07;
      if (this.state === 'strut') {
        this.leftWingPivot.rotation.z = 0.42 + Math.sin(elapsed * 16) * 0.22;
        this.rightWingPivot.rotation.z = -0.42 - Math.sin(elapsed * 16) * 0.22;
      } else {
        this.leftWingPivot.rotation.z *= 0.85;
        this.rightWingPivot.rotation.z *= 0.85;
      }
    } else if (moveSpeed > 0.01) {
      const waddleAmp = this.species === 'duck' ? 0.14 : 0.08;
      this.walkPhase += dt * (moveSpeed * (this.species === 'chicken' ? 8.2 : 6.5));
      const waddle = Math.sin(this.walkPhase);
      this.leftLegPivot.rotation.x = waddle * 0.58;
      this.rightLegPivot.rotation.x = -waddle * 0.58;
      this.bodyPivot.position.y = this.baseBodyY + Math.abs(waddle) * 0.055;
      this.bodyPivot.rotation.z = waddle * waddleAmp;
      this.neckPivot.rotation.x = 0.12 + Math.sin(this.walkPhase * 2) * (this.species === 'chicken' ? 0.14 : 0.08);
      this.leftWingPivot.rotation.z = 0.05 + Math.abs(waddle) * 0.07;
      this.rightWingPivot.rotation.z = -0.05 - Math.abs(waddle) * 0.07;
    } else {
      if (hopY > 0.02) {
        const airTuck = (hopY / Math.max(0.1, this.hopHeight)) * 0.42;
        this.leftLegPivot.rotation.x = airTuck;
        this.rightLegPivot.rotation.x = airTuck;
      } else if (this.state === 'scratch') {
        // Rapid alternating chicken scratching!
        this.leftLegPivot.rotation.x = Math.sin(elapsed * 18) * 0.55;
        this.rightLegPivot.rotation.x = -Math.sin(elapsed * 18) * 0.55;
      } else {
        this.leftLegPivot.rotation.x *= 0.85;
        this.rightLegPivot.rotation.x *= 0.85;
      }

      const idleBob = Math.sin(elapsed * 2.8 + this.id) * 0.025;
      this.bodyPivot.position.y = this.baseBodyY + idleBob;
      this.bodyPivot.rotation.z =
        this.state === 'strut' || this.state === 'courtship' ? Math.sin(elapsed * 6.5) * 0.07 : 0;

      if (this.state === 'peck' || this.state === 'scratch') {
        const peckWave = Math.max(0, Math.sin(elapsed * 16));
        this.neckPivot.rotation.x = 0.58 + peckWave * 0.5;
        if (this.species !== 'duck') {
          this.lowerBeak.rotation.x = Math.PI / 2 + 0.65;
        }
      } else if (this.state === 'drink') {
        // Two gentle sips aligned with sound/ripple at ~0.42s and ~1.14s, then a cute head-tilt swallow!
        const drinkElapsed = 2.65 - this.stateTimer;
        let sipPhase = 0;
        if (drinkElapsed >= 0.15 && drinkElapsed <= 0.70) {
          sipPhase = Math.sin(((drinkElapsed - 0.15) / 0.55) * Math.PI);
        } else if (drinkElapsed >= 0.87 && drinkElapsed <= 1.42) {
          sipPhase = Math.sin(((drinkElapsed - 0.87) / 0.55) * Math.PI);
        }
        if (drinkElapsed < 1.60) {
          this.neckPivot.rotation.x = 0.25 + sipPhase * 0.85;
          if (this.species !== 'duck') {
            this.lowerBeak.rotation.x = Math.PI / 2 + 0.42 + sipPhase * 0.28;
          }
        } else {
          // Swallow tilt upward
          const swallowT = Math.min(1, (drinkElapsed - 1.60) / 0.90);
          this.neckPivot.rotation.x = -0.24 * Math.sin(swallowT * Math.PI);
          if (this.species !== 'duck') {
            this.lowerBeak.rotation.x = Math.PI / 2 + 0.4;
          }
        }
      } else if (this.state === 'strut' || this.state === 'greeting' || this.state === 'courtship') {
        this.neckPivot.rotation.x = -0.12 + Math.sin(elapsed * 7) * 0.06;
        if (this.species === 'duck') {
          this.lowerBeak.position.y = -0.072 - Math.abs(Math.sin(elapsed * 12)) * 0.032;
        } else {
          this.lowerBeak.rotation.x = Math.PI / 2 + 0.4 + Math.abs(Math.sin(elapsed * 11)) * 0.25;
        }
        const flapAmp = this.species === 'chicken' ? 0.34 : 0.18;
        this.leftWingPivot.rotation.z = 0.38 + Math.sin(elapsed * 15) * flapAmp;
        this.rightWingPivot.rotation.z = -0.38 - Math.sin(elapsed * 15) * flapAmp;
      } else if (this.state === 'admire') {
        // Peahen happy shy head-bobbing while watching male peacock!
        this.neckPivot.rotation.x = 0.1 + Math.sin(elapsed * 5.5) * 0.14;
        this.leftWingPivot.rotation.z = 0.16 + Math.sin(elapsed * 8) * 0.08;
        this.rightWingPivot.rotation.z = -0.16 - Math.sin(elapsed * 8) * 0.08;
      } else {
        this.neckPivot.rotation.x = Math.sin(elapsed * 1.9 + this.id) * 0.05;
        if (this.species === 'duck') {
          this.lowerBeak.position.y = -0.072;
        } else {
          this.lowerBeak.rotation.x = Math.PI / 2 + 0.4;
        }
        this.leftWingPivot.rotation.z *= 0.88;
        this.rightWingPivot.rotation.z *= 0.88;
      }
    }

    // Crown / Comb bounce
    if (this.crownGroup) {
      this.crownGroup.rotation.z =
        Math.sin(elapsed * 4.2 + this.id) * 0.08 +
        (this.state === 'strut' || this.state === 'courtship' ? Math.sin(elapsed * 12) * 0.14 : 0);
    }

    // Cute Eye Blinking
    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) {
      this.blinkAmount = 1;
      this.blinkTimer = 2.6 + Math.random() * 3.8;
    } else {
      this.blinkAmount = Math.max(0, this.blinkAmount - dt * 8);
    }
    const eyeScaleY = 1 - Math.sin(this.blinkAmount * Math.PI) * 0.88;
    for (const eg of this.eyeGroups) {
      eg.scale.y = Math.max(0.12, eyeScaleY);
    }
  }

  dispose() {
    this.bodyTex.dispose();
    this.wingLeftTex.dispose();
    this.wingRightTex.dispose();
    for (const t of this.featherTextures) t.dispose();
    this.group.traverse((obj) => {
      if (obj.isMesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
  }
}
