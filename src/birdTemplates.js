/**
 * Canonical 1024×1024 multi-species 2D coloring templates, silhouette masks,
 * fast region-ID maps for bucket fill, and 3D texture extractors for Birds Garden.
 *
 * Supported species:
 * - 'peacock' : Male Peacock (7 wide eye-spot tail feathers + colorable crown crest)
 * - 'peahen'  : Female Peahen (5 graceful short tail feathers + colorable crown crest)
 * - 'chicken' : Plump Storybook Chicken (3 fluffy tail plumes + colorable comb & wattle)
 * - 'duck'    : Plump Storybook Duck (3 cute tail tufts + colorable wide bill)
 */

export const TEMPLATE_SIZE = 1024;
export const OUTLINE_COLOR = '#4e3524';

// Region IDs (stored in Uint8Array, 0 = outside)
export const REGION_NONE = 0;
// 1..7   : Tail feather outer lobes
// 8..14  : Tail feather inner eyes / inner petals
// 15..21 : Tail feather eye pupils (peacock)
export const REGION_BODY = 22;
export const REGION_CHEST = 23;
export const REGION_WING_L = 24;
export const REGION_WING_R = 25;
export const REGION_HEAD = 26;
export const REGION_CREST = 27;   // Peacock & Peahen crown feathers
export const REGION_COMB = 28;    // Chicken 3-lobe comb
export const REGION_WATTLE = 29;  // Chicken wattle
export const REGION_BILL = 30;    // Duck wide bill

export const BIRD_SPECIES_LIST = ['peacock', 'peahen', 'chicken', 'duck'];

export const BIRD_SPECIES = {
  peacock: {
    id: 'peacock',
    name: '수컷 공작',
    shortName: '수컷 공작',
    emoji: '🦚',
    badgeColor: '#2ec4b6',
    eggName: '공작알',
    hatchDropText: '반짝이는 공작알이 내려와요! ✨',
    hatchWobbleText: '콩콩! 공작알에서 누가 나올까? 🦚',
    hatchRevealText: '안녕! 화려한 수컷 공작이 태어났어요! 🎉',
    defaultColor: '#2ec4b6',
    tailPivot: { x: 512, y: 668 },
    featherCount: 7,
    featherAnglesDeg: [-171, -144, -117, -90, -63, -36, -9],
    featherInnerR: 240,
    featherOuterR: 472,
    featherMaxHalfW: 64,
    hasEyeSpots: true,
    hasInnerPetal: false,
    bodyCenter: { x: 512, y: 742, rx: 96, ry: 118 },
    chestCenter: { x: 512, y: 768, rx: 58, ry: 74 },
    headCenter: { x: 512, y: 578, r: 68 },
    wingShoulder: { dx: 90, y: 722, scaleX: 1, scaleY: 1 },
    wingBoxL: [240, 680, 185, 140],
    wingBoxR: [600, 680, 185, 140],
    bodyCrop: [412, 620, 200, 245],
  },
  peahen: {
    id: 'peahen',
    name: '암컷 공작',
    shortName: '암컷 공작',
    emoji: '🦚',
    badgeColor: '#9c89b8',
    eggName: '공작알',
    hatchDropText: '우아한 공작알이 내려와요! ✨',
    hatchWobbleText: '콩콩! 어떤 공작 친구가 나올까? ✨',
    hatchRevealText: '안녕! 우아한 암컷 공작이 태어났어요! 🎉',
    defaultColor: '#c9a66b',
    tailPivot: { x: 512, y: 652 },
    featherCount: 5,
    featherAnglesDeg: [-146, -118, -90, -62, -34],
    featherInnerR: 204,
    featherOuterR: 382,
    featherMaxHalfW: 58,
    hasEyeSpots: false,
    hasInnerPetal: true,
    bodyCenter: { x: 512, y: 742, rx: 86, ry: 112 },
    chestCenter: { x: 512, y: 766, rx: 52, ry: 68 },
    headCenter: { x: 512, y: 578, r: 62 },
    wingShoulder: { dx: 82, y: 724, scaleX: 0.9, scaleY: 0.92 },
    wingBoxL: [258, 684, 170, 134],
    wingBoxR: [596, 684, 170, 134],
    bodyCrop: [422, 626, 180, 232],
  },
  chicken: {
    id: 'chicken',
    name: '닭',
    shortName: '닭',
    emoji: '🐔',
    badgeColor: '#ff7b54',
    eggName: '달걀',
    hatchDropText: '따뜻한 달걀이 내려와요! 🥚',
    hatchWobbleText: '콩콩! 꼬꼬닭이 나오려나 봐요! 🐣',
    hatchRevealText: '꼬꼬댁! 통통한 닭이 태어났어요! 🎉',
    defaultColor: '#ffd166',
    tailPivot: { x: 512, y: 636 },
    featherCount: 3,
    featherAnglesDeg: [-136, -90, -44],
    featherInnerR: 176,
    featherOuterR: 380,
    featherMaxHalfW: 78,
    hasEyeSpots: false,
    hasInnerPetal: true,
    bodyCenter: { x: 512, y: 734, rx: 116, ry: 122 },
    chestCenter: { x: 512, y: 764, rx: 72, ry: 76 },
    headCenter: { x: 512, y: 566, r: 72 },
    wingShoulder: { dx: 108, y: 720, scaleX: 0.94, scaleY: 1.04 },
    wingBoxL: [224, 676, 184, 148],
    wingBoxR: [616, 676, 184, 148],
    bodyCrop: [392, 610, 240, 250],
  },
  duck: {
    id: 'duck',
    name: '오리',
    shortName: '오리',
    emoji: '🦆',
    badgeColor: '#ffbe0b',
    eggName: '오리알',
    hatchDropText: '동글동글 오리알이 내려와요! 🥚',
    hatchWobbleText: '콩콩! 꽥꽥 누가 나올까? 🐣',
    hatchRevealText: '꽥꽥! 귀여운 오리가 태어났어요! 🎉',
    defaultColor: '#ffd166',
    tailPivot: { x: 512, y: 648 },
    featherCount: 3,
    featherAnglesDeg: [-132, -90, -48],
    featherInnerR: 184,
    featherOuterR: 332,
    featherMaxHalfW: 66,
    hasEyeSpots: false,
    hasInnerPetal: false,
    bodyCenter: { x: 512, y: 734, rx: 120, ry: 118 },
    chestCenter: { x: 512, y: 762, rx: 76, ry: 74 },
    headCenter: { x: 512, y: 554, r: 78 },
    wingShoulder: { dx: 112, y: 720, scaleX: 0.94, scaleY: 0.98 },
    wingBoxL: [222, 678, 182, 144],
    wingBoxR: [620, 678, 182, 144],
    bodyCrop: [388, 614, 248, 242],
  },
};

/**
 * Large, unmistakable storybook SVG icons for all 4 bird species
 * (zero emoji-font dependency so iPadOS never shows missing-glyph boxes).
 */
export const BIRD_ICONS_SVG = {
  peacock: `<svg viewBox="0 0 64 64" aria-hidden="true">
    <!-- Fanned tail feathers -->
    <g stroke="#4e3524" stroke-width="2.4" stroke-linejoin="round">
      <ellipse cx="14" cy="34" rx="7" ry="13" transform="rotate(-55 14 34)" fill="#ff7eb6"/>
      <ellipse cx="22" cy="21" rx="7" ry="14" transform="rotate(-26 22 21)" fill="#ffd166"/>
      <ellipse cx="32" cy="17" rx="7.5" ry="15" fill="#4ecdc4"/>
      <ellipse cx="42" cy="21" rx="7" ry="14" transform="rotate(26 42 21)" fill="#ffd166"/>
      <ellipse cx="50" cy="34" rx="7" ry="13" transform="rotate(55 50 34)" fill="#ff7eb6"/>
    </g>
    <!-- Eye spots -->
    <circle cx="21" cy="18" r="3" fill="#2b59c3"/>
    <circle cx="32" cy="13" r="3.4" fill="#ff595e"/>
    <circle cx="43" cy="18" r="3" fill="#2b59c3"/>
    <!-- Body & Head -->
    <ellipse cx="32" cy="46" rx="11" ry="12" fill="#2ec4b6" stroke="#4e3524" stroke-width="2.6"/>
    <ellipse cx="32" cy="48" rx="6.5" ry="7.5" fill="#80ed99"/>
    <circle cx="32" cy="34" r="8.5" fill="#2ec4b6" stroke="#4e3524" stroke-width="2.6"/>
    <!-- Crown -->
    <path d="M29 26 L27 21 M32 25 L32 20 M35 26 L37 21" stroke="#4e3524" stroke-width="2" stroke-linecap="round"/>
    <circle cx="27" cy="20" r="2.2" fill="#ffd166" stroke="#4e3524" stroke-width="1.5"/>
    <circle cx="32" cy="19" r="2.4" fill="#ff6b6b" stroke="#4e3524" stroke-width="1.5"/>
    <circle cx="37" cy="20" r="2.2" fill="#ffd166" stroke="#4e3524" stroke-width="1.5"/>
    <!-- Eyes & Beak -->
    <circle cx="29" cy="33" r="1.9" fill="#2d1e14"/>
    <circle cx="35" cy="33" r="1.9" fill="#2d1e14"/>
    <polygon points="30,36 34,36 32,40" fill="#ff9f43" stroke="#4e3524" stroke-width="1.6" stroke-linejoin="round"/>
  </svg>`,

  peahen: `<svg viewBox="0 0 64 64" aria-hidden="true">
    <!-- Gentle shorter 3-feather tail -->
    <g stroke="#4e3524" stroke-width="2.4" stroke-linejoin="round">
      <ellipse cx="21" cy="27" rx="6" ry="11" transform="rotate(-32 21 27)" fill="#c9a66b"/>
      <ellipse cx="32" cy="22" rx="6.5" ry="12" fill="#a3b18a"/>
      <ellipse cx="43" cy="27" rx="6" ry="11" transform="rotate(32 43 27)" fill="#c9a66b"/>
    </g>
    <!-- Graceful Body & Head -->
    <ellipse cx="32" cy="46" rx="10" ry="11.5" fill="#d4a373" stroke="#4e3524" stroke-width="2.6"/>
    <ellipse cx="32" cy="48" rx="6" ry="7" fill="#faedcd"/>
    <circle cx="32" cy="34" r="8" fill="#84a98c" stroke="#4e3524" stroke-width="2.6"/>
    <!-- Dainty Crown -->
    <path d="M29.5 26 L28 21.5 M32 25.5 L32 20.5 M34.5 26 L36 21.5" stroke="#4e3524" stroke-width="1.9" stroke-linecap="round"/>
    <circle cx="28" cy="21" r="2" fill="#e9c46a" stroke="#4e3524" stroke-width="1.4"/>
    <circle cx="32" cy="20" r="2.2" fill="#ff9ebb" stroke="#4e3524" stroke-width="1.4"/>
    <circle cx="36" cy="21" r="2" fill="#e9c46a" stroke="#4e3524" stroke-width="1.4"/>
    <!-- Cute Eyelashes + Eyes & Beak -->
    <circle cx="29" cy="33.5" r="1.8" fill="#2d1e14"/>
    <circle cx="35" cy="33.5" r="1.8" fill="#2d1e14"/>
    <circle cx="26.5" cy="36" r="1.8" fill="#ff8fa3" opacity="0.75"/>
    <circle cx="37.5" cy="36" r="1.8" fill="#ff8fa3" opacity="0.75"/>
    <polygon points="30,36 34,36 32,39.5" fill="#ff9f43" stroke="#4e3524" stroke-width="1.6" stroke-linejoin="round"/>
  </svg>`,

  chicken: `<svg viewBox="0 0 64 64" aria-hidden="true">
    <!-- Red 3-lobe Comb -->
    <path d="M24 22 C22 14 27 11 30 14 C31 9 36 9 37 14 C40 11 44 15 41 22 Z" fill="#ff595e" stroke="#4e3524" stroke-width="2.4" stroke-linejoin="round"/>
    <!-- Plump Body & Wings -->
    <ellipse cx="18" cy="43" rx="6" ry="8" transform="rotate(18 18 43)" fill="#ffb74d" stroke="#4e3524" stroke-width="2.4"/>
    <ellipse cx="46" cy="43" rx="6" ry="8" transform="rotate(-18 46 43)" fill="#ffb74d" stroke="#4e3524" stroke-width="2.4"/>
    <ellipse cx="32" cy="45" rx="14" ry="13" fill="#fff0c2" stroke="#4e3524" stroke-width="2.6"/>
    <!-- Round Head -->
    <circle cx="32" cy="29" r="10.5" fill="#fff0c2" stroke="#4e3524" stroke-width="2.6"/>
    <!-- Wattle -->
    <circle cx="30" cy="38.5" r="2.7" fill="#ff595e" stroke="#4e3524" stroke-width="1.6"/>
    <circle cx="34" cy="38.5" r="2.7" fill="#ff595e" stroke="#4e3524" stroke-width="1.6"/>
    <!-- Eyes & Beak -->
    <circle cx="28" cy="28" r="2.2" fill="#2d1e14"/>
    <circle cx="36" cy="28" r="2.2" fill="#2d1e14"/>
    <polygon points="29,31.5 35,31.5 32,36.5" fill="#ff9f43" stroke="#4e3524" stroke-width="1.8" stroke-linejoin="round"/>
  </svg>`,

  duck: `<svg viewBox="0 0 64 64" aria-hidden="true">
    <!-- Cute Hair Tuft -->
    <path d="M32 16 Q29 10 34 11 M32 16 Q36 11 38 14" stroke="#4e3524" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    <!-- Plump Body & Wings -->
    <ellipse cx="17" cy="44" rx="6.5" ry="8" transform="rotate(16 17 44)" fill="#ffd166" stroke="#4e3524" stroke-width="2.4"/>
    <ellipse cx="47" cy="44" rx="6.5" ry="8" transform="rotate(-16 47 44)" fill="#ffd166" stroke="#4e3524" stroke-width="2.4"/>
    <ellipse cx="32" cy="46" rx="14.5" ry="12.5" fill="#ffe066" stroke="#4e3524" stroke-width="2.6"/>
    <!-- Big Round Head -->
    <circle cx="32" cy="27" r="11.5" fill="#ffe066" stroke="#4e3524" stroke-width="2.6"/>
    <!-- Eyes -->
    <circle cx="27.5" cy="24.5" r="2.2" fill="#2d1e14"/>
    <circle cx="36.5" cy="24.5" r="2.2" fill="#2d1e14"/>
    <circle cx="23.5" cy="28.5" r="2.2" fill="#ff8fa3" opacity="0.72"/>
    <circle cx="40.5" cy="28.5" r="2.2" fill="#ff8fa3" opacity="0.72"/>
    <!-- Wide Smiling Orange Duck Bill -->
    <ellipse cx="32" cy="32.5" rx="9.5" ry="5" fill="#ff8c42" stroke="#4e3524" stroke-width="2.4"/>
    <path d="M26 32.5 Q32 35.5 38 32.5" stroke="#4e3524" stroke-width="1.8" stroke-linecap="round" fill="none"/>
  </svg>`,
};

export function getSpeciesConfig(species = 'peacock') {
  return BIRD_SPECIES[species] || BIRD_SPECIES.peacock;
}

export function getFeatherAnglesRad(species = 'peacock') {
  const cfg = getSpeciesConfig(species);
  return cfg.featherAnglesDeg.map((d) => (d * Math.PI) / 180);
}

/**
 * Per-feather radial bounds so the straight-up center feather above the head
 * sits cleanly higher than the peacock/peahen crown plumes with zero overlap!
 */
export function getFeatherRadii(cfg, index) {
  const mid = (cfg.featherCount - 1) / 2;
  if (cfg.id === 'peacock' && index === mid) {
    return {
      innerR: cfg.featherInnerR + 34, // 274 -> bottom at y=394, clean gap above crown!
      outerR: cfg.featherOuterR + 18, // 490 -> top at y=178
      eyeR: 404,
      pupilR: 412,
    };
  }
  if (cfg.id === 'peahen' && index === mid) {
    return {
      innerR: cfg.featherInnerR + 26,
      outerR: cfg.featherOuterR + 14,
      eyeR: 382,
      pupilR: 390,
    };
  }
  return {
    innerR: cfg.featherInnerR,
    outerR: cfg.featherOuterR,
    eyeR: 382,
    pupilR: 390,
  };
}

/**
 * Trace a graceful teardrop/paddle feather lobe along local +X axis from pivot.
 * Shared with bird3D.js for exact per-blade texture isolation.
 */
export function traceFeatherLobe(ctx, innerR, outerR, maxHalfW) {
  const len = outerR - innerR;
  const tipArcR = maxHalfW * 0.68;
  const tipCx = outerR - tipArcR;

  ctx.beginPath();
  ctx.moveTo(innerR, -maxHalfW * 0.28);
  ctx.bezierCurveTo(
    innerR + len * 0.26, -maxHalfW * 0.56,
    innerR + len * 0.64, -maxHalfW * 1.12,
    tipCx + tipArcR * Math.cos(-Math.PI * 0.44), -tipArcR * Math.sin(Math.PI * 0.44)
  );
  ctx.arc(tipCx, 0, tipArcR, -Math.PI * 0.44, Math.PI * 0.44, false);
  ctx.bezierCurveTo(
    innerR + len * 0.64, maxHalfW * 1.12,
    innerR + len * 0.26, maxHalfW * 0.56,
    innerR, maxHalfW * 0.28
  );
  ctx.arc(innerR, 0, maxHalfW * 0.28, Math.PI * 0.5, -Math.PI * 0.5, false);
  ctx.closePath();
}

function buildFeatherLobePath(innerR, outerR, maxHalfW) {
  const p = new Path2D();
  const len = outerR - innerR;
  const tipArcR = maxHalfW * 0.68;
  const tipCx = outerR - tipArcR;

  p.moveTo(innerR, -maxHalfW * 0.28);
  p.bezierCurveTo(
    innerR + len * 0.26, -maxHalfW * 0.56,
    innerR + len * 0.64, -maxHalfW * 1.12,
    tipCx + tipArcR * Math.cos(-Math.PI * 0.44), -tipArcR * Math.sin(Math.PI * 0.44)
  );
  p.arc(tipCx, 0, tipArcR, -Math.PI * 0.44, Math.PI * 0.44, false);
  p.bezierCurveTo(
    innerR + len * 0.64, maxHalfW * 1.12,
    innerR + len * 0.26, maxHalfW * 0.56,
    innerR, maxHalfW * 0.28
  );
  p.arc(innerR, 0, maxHalfW * 0.28, Math.PI * 0.5, -Math.PI * 0.5, false);
  p.closePath();
  return p;
}

function traceFeatherEye(ctx, centerR = 382, rx = 46, ry = 34) {
  ctx.beginPath();
  ctx.ellipse(centerR, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.closePath();
}

function traceFeatherPupil(ctx, centerR = 390, rx = 22, ry = 18) {
  ctx.beginPath();
  ctx.ellipse(centerR, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.closePath();
}

function traceInnerPetal(ctx, cfg, radii = null) {
  const innerR = radii ? radii.innerR : cfg.featherInnerR;
  const outerR = radii ? radii.outerR : cfg.featherOuterR;
  const midR = innerR + (outerR - innerR) * 0.64;
  const rx = (outerR - innerR) * 0.22;
  const ry = cfg.featherMaxHalfW * 0.42;
  ctx.beginPath();
  ctx.ellipse(midR, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.closePath();
}

function buildWingLocalPath(species, side = 1) {
  const p = new Path2D();
  if (species === 'duck') {
    if (side >= 0) {
      p.moveTo(-6, -28);
      p.bezierCurveTo(46, -46, 128, -32, 162, 2);
      p.bezierCurveTo(176, 18, 166, 48, 134, 58);
      p.bezierCurveTo(96, 72, 42, 74, 10, 62);
      p.bezierCurveTo(-12, 52, -16, 12, -6, -28);
    } else {
      // Reversed mirrored coordinates so winding stays clockwise (+1)
      p.moveTo(6, -28);
      p.bezierCurveTo(16, 12, 12, 52, -10, 62);
      p.bezierCurveTo(-42, 74, -96, 72, -134, 58);
      p.bezierCurveTo(-166, 48, -176, 18, -162, 2);
      p.bezierCurveTo(-128, -32, -46, -46, 6, -28);
    }
    p.closePath();
    return p;
  }
  if (species === 'chicken') {
    if (side >= 0) {
      p.moveTo(-6, -28);
      p.bezierCurveTo(48, -46, 122, -36, 158, -4);
      p.bezierCurveTo(170, 8, 166, 32, 140, 42);
      p.quadraticCurveTo(118, 56, 98, 46);
      p.quadraticCurveTo(76, 72, 46, 66);
      p.quadraticCurveTo(22, 82, 0, 68);
      p.bezierCurveTo(-14, 58, -16, 14, -6, -28);
    } else {
      p.moveTo(6, -28);
      p.bezierCurveTo(16, 14, 14, 58, 0, 68);
      p.quadraticCurveTo(-22, 82, -46, 66);
      p.quadraticCurveTo(-76, 72, -98, 46);
      p.quadraticCurveTo(-118, 56, -140, 42);
      p.bezierCurveTo(-166, 32, -170, 8, -158, -4);
      p.bezierCurveTo(-122, -36, -48, -46, 6, -28);
    }
    p.closePath();
    return p;
  }
  // Peacock & Peahen graceful scalloped wing
  if (side >= 0) {
    p.moveTo(-6, -24);
    p.bezierCurveTo(48, -42, 128, -38, 174, -10);
    p.bezierCurveTo(186, 0, 180, 26, 154, 34);
    p.quadraticCurveTo(132, 46, 114, 34);
    p.quadraticCurveTo(96, 62, 68, 56);
    p.quadraticCurveTo(48, 86, 16, 78);
    p.bezierCurveTo(-10, 70, -18, 22, -6, -24);
  } else {
    p.moveTo(6, -24);
    p.bezierCurveTo(18, 22, 10, 70, -16, 78);
    p.quadraticCurveTo(-48, 86, -68, 56);
    p.quadraticCurveTo(-96, 62, -114, 34);
    p.quadraticCurveTo(-132, 46, -154, 34);
    p.bezierCurveTo(-180, 26, -186, 0, -174, -10);
    p.bezierCurveTo(-128, -38, -48, -42, 6, -24);
  }
  p.closePath();
  return p;
}

function traceWing(ctx, cfg, side) {
  ctx.save();
  ctx.translate(512 + side * cfg.wingShoulder.dx, cfg.wingShoulder.y);
  ctx.scale(side * cfg.wingShoulder.scaleX, cfg.wingShoulder.scaleY);
  const p = buildWingLocalPath(cfg.id);
  ctx.restore();
  // Re-trace directly onto ctx so ctx.fill()/ctx.stroke() work cleanly
  ctx.save();
  ctx.translate(512 + side * cfg.wingShoulder.dx, cfg.wingShoulder.y);
  ctx.scale(side * cfg.wingShoulder.scaleX, cfg.wingShoulder.scaleY);
  if (cfg.id === 'duck') {
    ctx.beginPath();
    ctx.moveTo(-6, -28);
    ctx.bezierCurveTo(46, -46, 128, -32, 162, 2);
    ctx.bezierCurveTo(176, 18, 166, 48, 134, 58);
    ctx.bezierCurveTo(96, 72, 42, 74, 10, 62);
    ctx.bezierCurveTo(-12, 52, -16, 12, -6, -28);
    ctx.closePath();
  } else if (cfg.id === 'chicken') {
    ctx.beginPath();
    ctx.moveTo(-6, -28);
    ctx.bezierCurveTo(48, -46, 122, -36, 158, -4);
    ctx.bezierCurveTo(170, 8, 166, 32, 140, 42);
    ctx.quadraticCurveTo(118, 56, 98, 46);
    ctx.quadraticCurveTo(76, 72, 46, 66);
    ctx.quadraticCurveTo(22, 82, 0, 68);
    ctx.bezierCurveTo(-14, 58, -16, 14, -6, -28);
    ctx.closePath();
  } else {
    ctx.beginPath();
    ctx.moveTo(-6, -24);
    ctx.bezierCurveTo(48, -42, 128, -38, 174, -10);
    ctx.bezierCurveTo(186, 0, 180, 26, 154, 34);
    ctx.quadraticCurveTo(132, 46, 114, 34);
    ctx.quadraticCurveTo(96, 62, 68, 56);
    ctx.quadraticCurveTo(48, 86, 16, 78);
    ctx.bezierCurveTo(-10, 70, -18, 22, -6, -24);
    ctx.closePath();
  }
  ctx.restore();
  void p;
}

function traceBody(ctx, cfg) {
  const { x, y, rx, ry } = cfg.bodyCenter;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.closePath();
}

function traceChest(ctx, cfg) {
  const { x, y, rx, ry } = cfg.chestCenter;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.closePath();
}

function traceHead(ctx, cfg) {
  const { x, y, r } = cfg.headCenter;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.closePath();
}

/**
 * Peacock & Peahen colorable crown plumes (3 generous, tappable plume puffs above head).
 */
function getCrownPlumes(species) {
  if (species === 'peahen') {
    return [
      { cx: 478, cy: 478, rx: 18, ry: 20, rot: -0.32, stemX0: 494, stemY0: 518 },
      { cx: 512, cy: 468, rx: 20, ry: 22, rot: 0, stemX0: 512, stemY0: 516 },
      { cx: 546, cy: 478, rx: 18, ry: 20, rot: 0.32, stemX0: 530, stemY0: 518 },
    ];
  }
  return [
    { cx: 472, cy: 470, rx: 20, ry: 22, rot: -0.34, stemX0: 492, stemY0: 512 },
    { cx: 512, cy: 458, rx: 23, ry: 25, rot: 0, stemX0: 512, stemY0: 510 },
    { cx: 552, cy: 470, rx: 20, ry: 22, rot: 0.34, stemX0: 532, stemY0: 512 },
  ];
}

function traceCrownPlume(ctx, plume) {
  ctx.beginPath();
  ctx.ellipse(plume.cx, plume.cy, plume.rx, plume.ry, plume.rot, 0, Math.PI * 2);
  ctx.closePath();
}

/**
 * Chicken colorable 3-lobe comb sitting on top of head.
 */
function traceChickenComb(ctx) {
  ctx.beginPath();
  ctx.moveTo(468, 504);
  ctx.bezierCurveTo(454, 476, 466, 444, 488, 452);
  ctx.bezierCurveTo(494, 422, 530, 422, 536, 452);
  ctx.bezierCurveTo(558, 444, 570, 476, 556, 504);
  ctx.quadraticCurveTo(512, 494, 468, 504);
  ctx.closePath();
}

function buildChickenCombPath() {
  const p = new Path2D();
  p.moveTo(468, 504);
  p.bezierCurveTo(454, 476, 466, 444, 488, 452);
  p.bezierCurveTo(494, 422, 530, 422, 536, 452);
  p.bezierCurveTo(558, 444, 570, 476, 556, 504);
  p.quadraticCurveTo(512, 494, 468, 504);
  p.closePath();
  return p;
}

/**
 * Chicken colorable double-drop wattle under the beak.
 */
function traceChickenWattle(ctx) {
  ctx.beginPath();
  ctx.ellipse(498, 616, 13, 18, 0.16, 0, Math.PI * 2);
  ctx.moveTo(539, 616);
  ctx.ellipse(526, 616, 13, 18, -0.16, 0, Math.PI * 2);
  ctx.closePath();
}

/**
 * Duck colorable wide smiling bill across lower face.
 */
function traceDuckBill(ctx) {
  ctx.beginPath();
  ctx.moveTo(456, 582);
  ctx.bezierCurveTo(456, 558, 488, 554, 512, 554);
  ctx.bezierCurveTo(536, 554, 568, 558, 568, 582);
  ctx.bezierCurveTo(568, 608, 538, 618, 512, 618);
  ctx.bezierCurveTo(486, 618, 456, 608, 456, 582);
  ctx.closePath();
}

function buildDuckBillPath() {
  const p = new Path2D();
  p.moveTo(456, 582);
  p.bezierCurveTo(456, 558, 488, 554, 512, 554);
  p.bezierCurveTo(536, 554, 568, 558, 568, 582);
  p.bezierCurveTo(568, 608, 538, 618, 512, 618);
  p.bezierCurveTo(486, 618, 456, 608, 456, 582);
  p.closePath();
  return p;
}

function getTailDrawOrder(count) {
  // Draw outer feathers first, center feather on top
  const order = [];
  let left = 0;
  let right = count - 1;
  while (left < right) {
    order.push(left, right);
    left++;
    right--;
  }
  if (left === right) order.push(left);
  return order;
}

/**
 * Trace the full outer bird silhouette and apply clip() for coloring-book masking.
 */
export function clipToBirdMask(ctx, species = 'peacock', size = TEMPLATE_SIZE) {
  const cfg = getSpeciesConfig(species);
  const angles = getFeatherAnglesRad(species);
  const s = size / TEMPLATE_SIZE;
  const path = new Path2D();
  const mBase = new DOMMatrix().scale(s, s);

  for (let i = 0; i < angles.length; i++) {
    const ang = angles[i];
    const radii = getFeatherRadii(cfg, i);
    const lobe = buildFeatherLobePath(radii.innerR, radii.outerR, cfg.featherMaxHalfW);
    const m = new DOMMatrix()
      .scale(s, s)
      .translate(cfg.tailPivot.x, cfg.tailPivot.y)
      .rotate((ang * 180) / Math.PI);
    path.addPath(lobe, m);
  }

  // Spread wings (both wound clockwise so nonzero clip never cancels where wing meets body)
  for (const side of [-1, 1]) {
    const mw = new DOMMatrix()
      .scale(s, s)
      .translate(512 + side * cfg.wingShoulder.dx, cfg.wingShoulder.y)
      .scale(cfg.wingShoulder.scaleX, cfg.wingShoulder.scaleY);
    path.addPath(buildWingLocalPath(cfg.id, side), mw);
  }

  // Body
  const body = new Path2D();
  body.ellipse(cfg.bodyCenter.x, cfg.bodyCenter.y, cfg.bodyCenter.rx, cfg.bodyCenter.ry, 0, 0, Math.PI * 2);
  path.addPath(body, mBase);

  // Head
  const head = new Path2D();
  head.arc(cfg.headCenter.x, cfg.headCenter.y, cfg.headCenter.r, 0, Math.PI * 2);
  path.addPath(head, mBase);

  // Species-specific colorable head/face accents
  if (cfg.id === 'peacock' || cfg.id === 'peahen') {
    for (const pl of getCrownPlumes(cfg.id)) {
      const cp = new Path2D();
      cp.ellipse(pl.cx, pl.cy, pl.rx, pl.ry, pl.rot, 0, Math.PI * 2);
      path.addPath(cp, mBase);
    }
  } else if (cfg.id === 'chicken') {
    path.addPath(buildChickenCombPath(), mBase);
    const w1 = new Path2D();
    w1.ellipse(498, 616, 13, 18, 0.16, 0, Math.PI * 2);
    const w2 = new Path2D();
    w2.ellipse(526, 616, 13, 18, -0.16, 0, Math.PI * 2);
    path.addPath(w1, mBase);
    path.addPath(w2, mBase);
  } else if (cfg.id === 'duck') {
    path.addPath(buildDuckBillPath(), mBase);
  }

  ctx.clip(path);
}

/**
 * Draw crisp storybook outlines for any supported bird species.
 */
export function drawBirdOutline(
  ctx,
  species = 'peacock',
  size = TEMPLATE_SIZE,
  {
    fillWhite = false,
    eraseUnderlay = false,
    includeFaceGuides = true,
    lineWidth = 9.5,
    strokeColor = OUTLINE_COLOR,
  } = {}
) {
  const cfg = getSpeciesConfig(species);
  const angles = getFeatherAnglesRad(species);
  const s = size / TEMPLATE_SIZE;

  ctx.save();
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = strokeColor;

  const clearOrFillCurrent = () => {
    if (fillWhite) {
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    } else if (eraseUnderlay) {
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = '#000000';
      ctx.fill();
      ctx.restore();
    }
  };

  // 1. Feet behind body
  if (includeFaceGuides) {
    ctx.save();
    const footStroke = fillWhite ? strokeColor : 'rgba(218, 128, 42, 0.9)';
    ctx.strokeStyle = footStroke;
    ctx.lineWidth = 14;
    if (cfg.id === 'duck') {
      // Cute webbed feet
      for (const side of [-1, 1]) {
        const fx = 512 + side * 42;
        ctx.beginPath();
        ctx.moveTo(fx, 848);
        ctx.lineTo(fx, 898);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(fx, 894);
        ctx.lineTo(fx - 34, 926);
        ctx.quadraticCurveTo(fx, 938, fx + 34, 926);
        ctx.closePath();
        ctx.fillStyle = fillWhite ? '#ffffff' : '#ff9f43';
        ctx.fill();
        ctx.lineWidth = 8;
        ctx.strokeStyle = strokeColor;
        ctx.stroke();
        ctx.lineWidth = 14;
        ctx.strokeStyle = footStroke;
      }
    } else {
      const footY = cfg.bodyCenter.y + cfg.bodyCenter.ry - 4;
      ctx.beginPath();
      ctx.moveTo(482, footY);
      ctx.lineTo(476, footY + 56);
      ctx.moveTo(476, footY + 56);
      ctx.lineTo(452, footY + 70);
      ctx.moveTo(476, footY + 56);
      ctx.lineTo(476, footY + 76);
      ctx.moveTo(476, footY + 56);
      ctx.lineTo(498, footY + 70);

      ctx.moveTo(542, footY);
      ctx.lineTo(548, footY + 56);
      ctx.moveTo(548, footY + 56);
      ctx.lineTo(526, footY + 70);
      ctx.moveTo(548, footY + 56);
      ctx.lineTo(548, footY + 76);
      ctx.moveTo(548, footY + 56);
      ctx.lineTo(572, footY + 70);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 2. Tail feathers
  const drawOrder = getTailDrawOrder(cfg.featherCount);
  for (const i of drawOrder) {
    const ang = angles[i];
    const radii = getFeatherRadii(cfg, i);
    ctx.save();
    ctx.translate(cfg.tailPivot.x, cfg.tailPivot.y);
    ctx.rotate(ang);

    traceFeatherLobe(ctx, radii.innerR, radii.outerR, cfg.featherMaxHalfW);
    clearOrFillCurrent();
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = strokeColor;
    ctx.stroke();

    if (cfg.hasEyeSpots) {
      traceFeatherEye(ctx, radii.eyeR);
      if (fillWhite) {
        ctx.fillStyle = '#ffffff';
        ctx.fill();
      }
      ctx.lineWidth = lineWidth * 0.7;
      ctx.stroke();

      traceFeatherPupil(ctx, radii.pupilR);
      if (fillWhite) {
        ctx.fillStyle = '#ffffff';
        ctx.fill();
      }
      ctx.lineWidth = lineWidth * 0.58;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(radii.innerR + 10, 0);
      ctx.lineTo(radii.eyeR - 52, 0);
      ctx.lineWidth = lineWidth * 0.4;
      ctx.strokeStyle = fillWhite ? '#a8927e' : 'rgba(78, 53, 36, 0.35)';
      ctx.stroke();
    } else if (cfg.hasInnerPetal) {
      traceInnerPetal(ctx, cfg, radii);
      if (fillWhite) {
        ctx.fillStyle = '#ffffff';
        ctx.fill();
      }
      ctx.lineWidth = lineWidth * 0.58;
      ctx.strokeStyle = fillWhite ? strokeColor : 'rgba(78, 53, 36, 0.55)';
      ctx.stroke();
    } else {
      // Soft feather shaft accent for duck
      ctx.beginPath();
      ctx.moveTo(radii.innerR + 24, 0);
      ctx.lineTo(radii.outerR - 42, 0);
      ctx.lineWidth = lineWidth * 0.4;
      ctx.strokeStyle = fillWhite ? '#a8927e' : 'rgba(78, 53, 36, 0.3)';
      ctx.stroke();
    }

    ctx.restore();
  }

  // 3. Spread wings
  for (const side of [-1, 1]) {
    traceWing(ctx, cfg, side);
    clearOrFillCurrent();
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = strokeColor;
    ctx.stroke();

    // Gentle wing feather accent lines
    ctx.save();
    ctx.translate(512 + side * cfg.wingShoulder.dx, cfg.wingShoulder.y);
    ctx.scale(side * cfg.wingShoulder.scaleX, cfg.wingShoulder.scaleY);
    ctx.lineWidth = lineWidth * 0.42;
    ctx.strokeStyle = fillWhite ? '#9d8774' : 'rgba(78, 53, 36, 0.3)';
    ctx.beginPath();
    ctx.moveTo(26, -6);
    ctx.quadraticCurveTo(80, -8, 122, 8);
    ctx.moveTo(20, 22);
    ctx.quadraticCurveTo(60, 22, 92, 34);
    ctx.stroke();
    ctx.restore();
  }

  // 4. Plump Body
  traceBody(ctx, cfg);
  clearOrFillCurrent();
  ctx.lineWidth = lineWidth;
  ctx.strokeStyle = strokeColor;
  ctx.stroke();

  // 5. Chest / Belly patch
  traceChest(ctx, cfg);
  if (fillWhite) {
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }
  ctx.lineWidth = lineWidth * 0.62;
  ctx.strokeStyle = fillWhite ? strokeColor : 'rgba(78, 53, 36, 0.5)';
  ctx.stroke();

  // 6. Peacock / Peahen crown stems & colorable plumes, or Chicken comb (behind head seam)
  if (cfg.id === 'peacock' || cfg.id === 'peahen') {
    const plumes = getCrownPlumes(cfg.id);
    ctx.save();
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = lineWidth * 0.65;
    for (const pl of plumes) {
      ctx.beginPath();
      ctx.moveTo(pl.stemX0, pl.stemY0);
      ctx.lineTo(pl.cx, pl.cy + pl.ry * 0.6);
      ctx.stroke();
    }
    for (const pl of plumes) {
      traceCrownPlume(ctx, pl);
      clearOrFillCurrent();
      ctx.lineWidth = lineWidth * 0.78;
      ctx.strokeStyle = strokeColor;
      ctx.stroke();
    }
    ctx.restore();
  } else if (cfg.id === 'chicken') {
    traceChickenComb(ctx);
    clearOrFillCurrent();
    ctx.lineWidth = lineWidth * 0.9;
    ctx.strokeStyle = strokeColor;
    ctx.stroke();
  }

  // 7. Head
  traceHead(ctx, cfg);
  clearOrFillCurrent();
  ctx.lineWidth = lineWidth;
  ctx.strokeStyle = strokeColor;
  ctx.stroke();

  // 8. Colorable face parts that sit OVER head: Chicken wattle & Duck wide bill
  if (cfg.id === 'chicken') {
    ctx.save();
    traceChickenWattle(ctx);
    clearOrFillCurrent();
    ctx.lineWidth = lineWidth * 0.72;
    ctx.strokeStyle = strokeColor;
    ctx.stroke();
    ctx.restore();
  } else if (cfg.id === 'duck') {
    ctx.save();
    traceDuckBill(ctx);
    clearOrFillCurrent();
    ctx.lineWidth = lineWidth * 0.82;
    ctx.strokeStyle = strokeColor;
    ctx.stroke();

    // Cute gentle smile line on duck bill
    if (includeFaceGuides) {
      ctx.beginPath();
      ctx.moveTo(474, 586);
      ctx.quadraticCurveTo(512, 602, 550, 586);
      ctx.lineWidth = lineWidth * 0.48;
      ctx.strokeStyle = fillWhite ? strokeColor : 'rgba(78, 53, 36, 0.55)';
      ctx.stroke();
    }
    ctx.restore();
  }

  // 9. Cute Eyes, Cheeks, Non-colorable Beaks (peacock/peahen/chicken) & Duck head curl
  if (includeFaceGuides) {
    ctx.save();
    const hy = cfg.headCenter.y;
    const eyeSpread = cfg.id === 'duck' ? 30 : cfg.id === 'chicken' ? 28 : 26;
    const eyeY = cfg.id === 'duck' ? hy - 18 : hy - 6;

    // Duck cute hair curl on top of head
    if (cfg.id === 'duck') {
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = lineWidth * 0.72;
      ctx.beginPath();
      ctx.moveTo(512, hy - cfg.headCenter.r + 2);
      ctx.quadraticCurveTo(500, hy - cfg.headCenter.r - 22, 522, hy - cfg.headCenter.r - 18);
      ctx.moveTo(512, hy - cfg.headCenter.r + 2);
      ctx.quadraticCurveTo(526, hy - cfg.headCenter.r - 18, 538, hy - cfg.headCenter.r - 8);
      ctx.stroke();
    }

    // Soft blush cheeks
    if (!fillWhite) {
      ctx.fillStyle = 'rgba(255, 130, 150, 0.48)';
      const cheekY = cfg.id === 'duck' ? hy + 2 : hy + 18;
      const cheekX = cfg.id === 'duck' ? 52 : 48;
      ctx.beginPath();
      ctx.ellipse(512 - cheekX, cheekY, 14, 9, 0, 0, Math.PI * 2);
      ctx.ellipse(512 + cheekX, cheekY, 14, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glossy Cartoon Eyes
    for (const ex of [512 - eyeSpread, 512 + eyeSpread]) {
      ctx.beginPath();
      ctx.arc(ex, eyeY, 13.5, 0, Math.PI * 2);
      ctx.fillStyle = fillWhite ? '#ffffff' : '#2d1e14';
      ctx.fill();
      ctx.lineWidth = lineWidth * 0.5;
      ctx.strokeStyle = strokeColor;
      ctx.stroke();
      if (!fillWhite) {
        ctx.beginPath();
        ctx.arc(ex + 4, eyeY - 5, 4.8, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(ex - 3, eyeY + 5, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Fixed cute triangle beak for peacock, peahen, chicken (duck bill is already drawn & colorable!)
    if (cfg.id !== 'duck') {
      const by = cfg.id === 'chicken' ? hy + 16 : hy + 16;
      ctx.beginPath();
      ctx.moveTo(494, by);
      ctx.quadraticCurveTo(512, by - 7, 530, by);
      ctx.quadraticCurveTo(523, by + 20, 512, by + 26);
      ctx.quadraticCurveTo(501, by + 20, 494, by);
      ctx.closePath();
      ctx.fillStyle = fillWhite ? '#ffffff' : '#ff9f43';
      ctx.fill();
      ctx.lineWidth = lineWidth * 0.56;
      ctx.strokeStyle = strokeColor;
      ctx.stroke();
    }

    ctx.restore();
  }

  ctx.restore();
}

/**
 * Build a fast Uint8Array region map for instant tap bucket-fill.
 */
export function buildRegionMap(species = 'peacock', size = TEMPLATE_SIZE) {
  const cfg = getSpeciesConfig(species);
  const angles = getFeatherAnglesRad(species);
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = 'rgb(0,0,0)';
  ctx.fillRect(0, 0, size, size);

  const s = size / TEMPLATE_SIZE;
  ctx.save();
  ctx.scale(s, s);

  const fillId = (id) => {
    ctx.fillStyle = `rgb(${id}, 0, 0)`;
    ctx.fill();
  };

  // Tail feathers
  const drawOrder = getTailDrawOrder(cfg.featherCount);
  for (const i of drawOrder) {
    const radii = getFeatherRadii(cfg, i);
    ctx.save();
    ctx.translate(cfg.tailPivot.x, cfg.tailPivot.y);
    ctx.rotate(angles[i]);
    traceFeatherLobe(ctx, radii.innerR, radii.outerR, cfg.featherMaxHalfW);
    fillId(1 + i);
    if (cfg.hasEyeSpots) {
      traceFeatherEye(ctx, radii.eyeR);
      fillId(8 + i);
      traceFeatherPupil(ctx, radii.pupilR);
      fillId(15 + i);
    } else if (cfg.hasInnerPetal) {
      traceInnerPetal(ctx, cfg, radii);
      fillId(8 + i);
    }
    ctx.restore();
  }

  // Spread wings
  traceWing(ctx, cfg, -1);
  fillId(REGION_WING_L);
  traceWing(ctx, cfg, 1);
  fillId(REGION_WING_R);

  // Body & chest
  traceBody(ctx, cfg);
  fillId(REGION_BODY);
  traceChest(ctx, cfg);
  fillId(REGION_CHEST);

  // Crown / Comb behind head
  if (cfg.id === 'peacock' || cfg.id === 'peahen') {
    for (const pl of getCrownPlumes(cfg.id)) {
      traceCrownPlume(ctx, pl);
      fillId(REGION_CREST);
    }
  } else if (cfg.id === 'chicken') {
    traceChickenComb(ctx);
    fillId(REGION_COMB);
  }

  // Head
  traceHead(ctx, cfg);
  fillId(REGION_HEAD);

  // Face accents on top of head
  if (cfg.id === 'chicken') {
    traceChickenWattle(ctx);
    fillId(REGION_WATTLE);
  } else if (cfg.id === 'duck') {
    traceDuckBill(ctx);
    fillId(REGION_BILL);
  }

  ctx.restore();

  const data = ctx.getImageData(0, 0, size, size).data;
  const regions = new Uint8Array(size * size);
  for (let i = 0; i < size * size; i++) {
    regions[i] = data[i * 4];
  }
  return regions;
}

/**
 * Fill a single region ID on a canvas using its precomputed region map.
 */
export function fillRegionOnCanvas(ctx, regionMap, size, regionId, hexColor) {
  if (!regionId) return false;
  const r = parseInt(hexColor.slice(1, 3), 16);
  const g = parseInt(hexColor.slice(3, 5), 16);
  const b = parseInt(hexColor.slice(5, 7), 16);

  const img = ctx.getImageData(0, 0, size, size);
  const data = img.data;
  let changed = false;
  for (let i = 0; i < regionMap.length; i++) {
    if (regionMap[i] === regionId) {
      const o = i * 4;
      data[o] = r;
      data[o + 1] = g;
      data[o + 2] = b;
      data[o + 3] = 255;
      changed = true;
    }
  }
  if (changed) {
    ctx.putImageData(img, 0, 0);
  }
  return changed;
}

function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
}

/**
 * Sample average color inside a rectangular region in 1024px template space.
 */
function sampleBoxColor(sourceCanvas, x0, y0, x1, y1, fallbackHex, allowLightColors = false) {
  const w = Math.max(4, x1 - x0);
  const h = Math.max(4, y1 - y0);
  const c = document.createElement('canvas');
  c.width = 20;
  c.height = 20;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(sourceCanvas, x0, y0, w, h, 0, 0, 20, 20);
  const d = ctx.getImageData(0, 0, 20, 20).data;

  let r = 0, g = 0, b = 0, n = 0;
  for (let i = 0; i < d.length; i += 4) {
    const pr = d[i], pg = d[i + 1], pb = d[i + 2], pa = d[i + 3];
    if (pa < 180) continue;
    const max = Math.max(pr, pg, pb);
    const min = Math.min(pr, pg, pb);
    const val = max / 255;
    const sat = max === 0 ? 0 : (max - min) / max;
    if (!allowLightColors && val > 0.95 && sat < 0.08) continue;
    if (val < 0.24) continue;
    r += pr; g += pg; b += pb; n++;
  }
  if (n < 6) return fallbackHex;
  return rgbToHex(r / n, g / n, b / n);
}

function samplePalette(sourceCanvas, cfg) {
  const small = document.createElement('canvas');
  small.width = 96;
  small.height = 96;
  const sctx = small.getContext('2d', { willReadFrequently: true });
  sctx.drawImage(sourceCanvas, 0, 0, 96, 96);
  const d = sctx.getImageData(0, 0, 96, 96).data;

  let bestSat = -1;
  let accent = null;
  for (let y = 0; y < 96; y++) {
    for (let x = 0; x < 96; x++) {
      const i = (y * 96 + x) * 4;
      const r = d[i], g = d[i + 1], b = d[i + 2], a = d[i + 3];
      if (a < 180) continue;
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const val = max / 255;
      const sat = max === 0 ? 0 : (max - min) / max;
      if (val > 0.94 && sat < 0.1) continue;
      if (val < 0.25) continue;
      if (val > 0.38 && sat > bestSat) {
        bestSat = sat;
        accent = [r, g, b];
      }
    }
  }

  const bc = cfg.bodyCenter;
  const bodyHex = sampleBoxColor(
    sourceCanvas,
    bc.x - bc.rx * 0.72,
    bc.y - bc.ry * 0.72,
    bc.x + bc.rx * 0.72,
    bc.y + bc.ry * 0.72,
    cfg.defaultColor,
    false
  );
  const accentHex = accent ? rgbToHex(accent[0], accent[1], accent[2]) : cfg.badgeColor;
  return { bodyHex, accentHex };
}

/**
 * Extract ready-to-use 3D textures + sampled part colors from a painted or scanned 1024×1024 canvas.
 */
export function extractBirdTextures(species = 'peacock', sourceCanvas) {
  const cfg = getSpeciesConfig(species);
  const angles = getFeatherAnglesRad(species);

  const { bodyHex, accentHex } = samplePalette(sourceCanvas, cfg);
  const hc = cfg.headCenter;
  // For duck, sample upper head above bill so bill color doesn't tint head!
  const headY1 = cfg.id === 'duck' ? hc.y - 4 : hc.y + hc.r * 0.55;
  const headColor = sampleBoxColor(
    sourceCanvas,
    hc.x - hc.r * 0.65,
    hc.y - hc.r * 0.72,
    hc.x + hc.r * 0.65,
    headY1,
    bodyHex,
    false
  );

  const [lx, ly, lw, lh] = cfg.wingBoxL;
  const [rx, ry, rw, rh] = cfg.wingBoxR;
  const wingLeftColor = sampleBoxColor(sourceCanvas, lx + 16, ly + 16, lx + lw - 16, ly + lh - 16, accentHex);
  const wingRightColor = sampleBoxColor(sourceCanvas, rx + 16, ry + 16, rx + rw - 16, ry + rh - 16, accentHex);

  // Sample newly colorable signature accents!
  let crestColor = accentHex;
  let combColor = '#ff595e';
  let wattleColor = '#ff595e';
  let billColor = '#ff9f43';

  if (cfg.id === 'peacock' || cfg.id === 'peahen') {
    const plumes = getCrownPlumes(cfg.id);
    const mid = plumes[1];
    crestColor = sampleBoxColor(
      sourceCanvas,
      mid.cx - mid.rx * 0.7,
      mid.cy - mid.ry * 0.7,
      mid.cx + mid.rx * 0.7,
      mid.cy + mid.ry * 0.7,
      cfg.id === 'peahen' ? '#e9c46a' : '#ffd166'
    );
  } else if (cfg.id === 'chicken') {
    combColor = sampleBoxColor(sourceCanvas, 474, 434, 550, 494, '#ff595e');
    wattleColor = sampleBoxColor(sourceCanvas, 488, 602, 536, 632, combColor);
  } else if (cfg.id === 'duck') {
    billColor = sampleBoxColor(sourceCanvas, 468, 562, 556, 610, '#ff9f43');
  }

  // Build normalized 1024×1024 composite with white paper base
  const baseCanvas = document.createElement('canvas');
  baseCanvas.width = TEMPLATE_SIZE;
  baseCanvas.height = TEMPLATE_SIZE;
  const bctx = baseCanvas.getContext('2d');
  bctx.fillStyle = '#ffffff';
  bctx.fillRect(0, 0, TEMPLATE_SIZE, TEMPLATE_SIZE);
  bctx.drawImage(sourceCanvas, 0, 0, TEMPLATE_SIZE, TEMPLATE_SIZE);

  // Tail texture (1024×1024) — isolated lobes, transparent outside
  const tailCanvas = document.createElement('canvas');
  tailCanvas.width = TEMPLATE_SIZE;
  tailCanvas.height = TEMPLATE_SIZE;
  const tctx = tailCanvas.getContext('2d');
  tctx.clearRect(0, 0, TEMPLATE_SIZE, TEMPLATE_SIZE);

  const drawOrder = getTailDrawOrder(cfg.featherCount);
  for (const i of drawOrder) {
    const radii = getFeatherRadii(cfg, i);
    tctx.save();
    tctx.translate(cfg.tailPivot.x, cfg.tailPivot.y);
    tctx.rotate(angles[i]);
    traceFeatherLobe(tctx, radii.innerR - 4, radii.outerR + 4, cfg.featherMaxHalfW + 2);
    tctx.clip();
    tctx.rotate(-angles[i]);
    tctx.translate(-cfg.tailPivot.x, -cfg.tailPivot.y);
    tctx.drawImage(baseCanvas, 0, 0);
    tctx.translate(cfg.tailPivot.x, cfg.tailPivot.y);
    tctx.rotate(angles[i]);
    traceFeatherLobe(tctx, radii.innerR - 4, radii.outerR + 4, cfg.featherMaxHalfW + 2);
    tctx.lineWidth = 12;
    tctx.strokeStyle = OUTLINE_COLOR;
    tctx.stroke();
    tctx.restore();
  }

  // Body wrap texture (512×512)
  const bodyCanvas = document.createElement('canvas');
  bodyCanvas.width = 512;
  bodyCanvas.height = 512;
  const bdctx = bodyCanvas.getContext('2d');
  bdctx.fillStyle = bodyHex;
  bdctx.fillRect(0, 0, 512, 512);

  const grad = bdctx.createRadialGradient(256, 200, 30, 256, 256, 280);
  grad.addColorStop(0, 'rgba(255,255,255,0.22)');
  grad.addColorStop(1, 'rgba(0,0,0,0.08)');
  bdctx.fillStyle = grad;
  bdctx.fillRect(0, 0, 512, 512);

  const [bx, by, bw, bh] = cfg.bodyCrop;
  bdctx.save();
  bdctx.beginPath();
  bdctx.ellipse(256, 268, 128, 162, 0, 0, Math.PI * 2);
  bdctx.clip();
  bdctx.drawImage(baseCanvas, bx, by, bw, bh, 126, 102, 260, 326);
  bdctx.restore();

  const maskGrad = bdctx.createRadialGradient(256, 268, 94, 256, 268, 156);
  maskGrad.addColorStop(0, 'rgba(0,0,0,0)');
  maskGrad.addColorStop(1, bodyHex);
  bdctx.save();
  bdctx.fillStyle = maskGrad;
  bdctx.beginPath();
  bdctx.ellipse(256, 268, 152, 190, 0, 0, Math.PI * 2);
  bdctx.fill();
  bdctx.restore();

  const makeWingCanvas = (box, fallbackCol) => {
    const [sx, sy, sw, sh] = box;
    const wc = document.createElement('canvas');
    wc.width = 256;
    wc.height = 256;
    const wctx = wc.getContext('2d');
    wctx.fillStyle = fallbackCol;
    wctx.fillRect(0, 0, 256, 256);
    wctx.save();
    wctx.beginPath();
    wctx.ellipse(128, 128, 108, 94, 0, 0, Math.PI * 2);
    wctx.clip();
    wctx.drawImage(baseCanvas, sx, sy, sw, sh, 18, 36, 220, 184);
    wctx.restore();
    return wc;
  };

  return {
    species: cfg.id,
    tailCanvas,
    bodyCanvas,
    wingLeftCanvas: makeWingCanvas(cfg.wingBoxL, wingLeftColor),
    wingRightCanvas: makeWingCanvas(cfg.wingBoxR, wingRightColor),
    bodyColor: bodyHex,
    headColor,
    wingLeftColor,
    wingRightColor,
    accentColor: accentHex,
    crestColor,
    combColor,
    wattleColor,
    billColor,
    previewDataUrl: baseCanvas.toDataURL('image/png'),
  };
}

/**
 * Create a cheerful pre-painted starter canvas for any of the 4 species.
 */
export function createSampleBirdCanvas(species = 'peacock', variant = 0) {
  const cfg = getSpeciesConfig(species);
  const angles = getFeatherAnglesRad(species);
  const c = document.createElement('canvas');
  c.width = TEMPLATE_SIZE;
  c.height = TEMPLATE_SIZE;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, TEMPLATE_SIZE, TEMPLATE_SIZE);

  const drawOrder = getTailDrawOrder(cfg.featherCount);

  if (cfg.id === 'peacock') {
    const palettes = [
      {
        body: '#2ec4b6', chest: '#80ed99', wing: '#3a86ff', head: '#2ec4b6', crest: '#ffd166',
        lobes: ['#ff7eb6', '#ffd166', '#4ecdc4', '#54a0ff', '#4ecdc4', '#ffd166', '#ff7eb6'],
        eyes: ['#fff59d', '#7bed9f', '#ffd166', '#ff9f43', '#ffd166', '#7bed9f', '#fff59d'],
        pupils: ['#2b59c3', '#ff595e', '#2b59c3', '#ff595e', '#2b59c3', '#ff595e', '#2b59c3'],
      },
      {
        body: '#1982c4', chest: '#a0e7e5', wing: '#6a4c93', head: '#1982c4', crest: '#ff7eb6',
        lobes: ['#ff6b6b', '#feca57', '#ff9ff3', '#48dbfb', '#ff9ff3', '#feca57', '#ff6b6b'],
        eyes: ['#fff59d', '#7bed9f', '#fff59d', '#ffd166', '#fff59d', '#7bed9f', '#fff59d'],
        pupils: ['#5f27cd', '#0abde3', '#5f27cd', '#ee5253', '#5f27cd', '#0abde3', '#5f27cd'],
      },
    ];
    const p = palettes[variant % palettes.length];
    for (const i of drawOrder) {
      const radii = getFeatherRadii(cfg, i);
      ctx.save();
      ctx.translate(cfg.tailPivot.x, cfg.tailPivot.y);
      ctx.rotate(angles[i]);
      traceFeatherLobe(ctx, radii.innerR, radii.outerR, cfg.featherMaxHalfW);
      ctx.fillStyle = p.lobes[i];
      ctx.fill();
      traceFeatherEye(ctx, radii.eyeR);
      ctx.fillStyle = p.eyes[i];
      ctx.fill();
      traceFeatherPupil(ctx, radii.pupilR);
      ctx.fillStyle = p.pupils[i];
      ctx.fill();
      ctx.restore();
    }
    for (const side of [-1, 1]) {
      traceWing(ctx, cfg, side);
      ctx.fillStyle = p.wing;
      ctx.fill();
    }
    traceBody(ctx, cfg);
    ctx.fillStyle = p.body;
    ctx.fill();
    traceChest(ctx, cfg);
    ctx.fillStyle = p.chest;
    ctx.fill();
    for (const pl of getCrownPlumes('peacock')) {
      traceCrownPlume(ctx, pl);
      ctx.fillStyle = p.crest;
      ctx.fill();
    }
    traceHead(ctx, cfg);
    ctx.fillStyle = p.head;
    ctx.fill();
  } else if (cfg.id === 'peahen') {
    const palettes = [
      {
        body: '#d4a373', chest: '#faedcd', wing: '#b08968', head: '#84a98c', crest: '#e9c46a',
        lobes: ['#c9a66b', '#a3b18a', '#d4a373', '#a3b18a', '#c9a66b'],
        petals: ['#faedcd', '#e9c46a', '#fefae0', '#e9c46a', '#faedcd'],
      },
      {
        body: '#e6ccb2', chest: '#fff5e4', wing: '#c7a487', head: '#95d5b2', crest: '#ff9ebb',
        lobes: ['#d4a373', '#b7e4c7', '#e9c46a', '#b7e4c7', '#d4a373'],
        petals: ['#fff5e4', '#ffd166', '#fff5e4', '#ffd166', '#fff5e4'],
      },
    ];
    const p = palettes[variant % palettes.length];
    for (const i of drawOrder) {
      const radii = getFeatherRadii(cfg, i);
      ctx.save();
      ctx.translate(cfg.tailPivot.x, cfg.tailPivot.y);
      ctx.rotate(angles[i]);
      traceFeatherLobe(ctx, radii.innerR, radii.outerR, cfg.featherMaxHalfW);
      ctx.fillStyle = p.lobes[i];
      ctx.fill();
      traceInnerPetal(ctx, cfg, radii);
      ctx.fillStyle = p.petals[i];
      ctx.fill();
      ctx.restore();
    }
    for (const side of [-1, 1]) {
      traceWing(ctx, cfg, side);
      ctx.fillStyle = p.wing;
      ctx.fill();
    }
    traceBody(ctx, cfg);
    ctx.fillStyle = p.body;
    ctx.fill();
    traceChest(ctx, cfg);
    ctx.fillStyle = p.chest;
    ctx.fill();
    for (const pl of getCrownPlumes('peahen')) {
      traceCrownPlume(ctx, pl);
      ctx.fillStyle = p.crest;
      ctx.fill();
    }
    traceHead(ctx, cfg);
    ctx.fillStyle = p.head;
    ctx.fill();
  } else if (cfg.id === 'chicken') {
    const palettes = [
      {
        body: '#fff0c2', chest: '#ffe08a', wing: '#ffb74d', head: '#fff0c2',
        comb: '#ff595e', wattle: '#ff595e',
        lobes: ['#ff924c', '#ffd166', '#ff924c'],
        petals: ['#ffe5b4', '#ff7b54', '#ffe5b4'],
      },
      {
        body: '#f4a261', chest: '#ffe8c2', wing: '#e76f51', head: '#f4a261',
        comb: '#e63946', wattle: '#e63946',
        lobes: ['#e76f51', '#ffd166', '#e76f51'],
        petals: ['#ffe8c2', '#f4a261', '#ffe8c2'],
      },
    ];
    const p = palettes[variant % palettes.length];
    for (const i of drawOrder) {
      ctx.save();
      ctx.translate(cfg.tailPivot.x, cfg.tailPivot.y);
      ctx.rotate(angles[i]);
      traceFeatherLobe(ctx, cfg.featherInnerR, cfg.featherOuterR, cfg.featherMaxHalfW);
      ctx.fillStyle = p.lobes[i];
      ctx.fill();
      traceInnerPetal(ctx, cfg);
      ctx.fillStyle = p.petals[i];
      ctx.fill();
      ctx.restore();
    }
    for (const side of [-1, 1]) {
      traceWing(ctx, cfg, side);
      ctx.fillStyle = p.wing;
      ctx.fill();
    }
    traceBody(ctx, cfg);
    ctx.fillStyle = p.body;
    ctx.fill();
    traceChest(ctx, cfg);
    ctx.fillStyle = p.chest;
    ctx.fill();
    traceChickenComb(ctx);
    ctx.fillStyle = p.comb;
    ctx.fill();
    traceHead(ctx, cfg);
    ctx.fillStyle = p.head;
    ctx.fill();
    traceChickenWattle(ctx);
    ctx.fillStyle = p.wattle;
    ctx.fill();
  } else if (cfg.id === 'duck') {
    const palettes = [
      {
        body: '#ffe066', chest: '#fff3b0', wing: '#ffd166', head: '#ffe066',
        bill: '#ff8c42',
        lobes: ['#ffd166', '#ffbe0b', '#ffd166'],
      },
      {
        body: '#f8f9fa', chest: '#e0fbfc', wing: '#90e0ef', head: '#52b788',
        bill: '#ff9f1c',
        lobes: ['#90e0ef', '#48cae4', '#90e0ef'],
      },
    ];
    const p = palettes[variant % palettes.length];
    for (const i of drawOrder) {
      ctx.save();
      ctx.translate(cfg.tailPivot.x, cfg.tailPivot.y);
      ctx.rotate(angles[i]);
      traceFeatherLobe(ctx, cfg.featherInnerR, cfg.featherOuterR, cfg.featherMaxHalfW);
      ctx.fillStyle = p.lobes[i];
      ctx.fill();
      ctx.restore();
    }
    for (const side of [-1, 1]) {
      traceWing(ctx, cfg, side);
      ctx.fillStyle = p.wing;
      ctx.fill();
    }
    traceBody(ctx, cfg);
    ctx.fillStyle = p.body;
    ctx.fill();
    traceChest(ctx, cfg);
    ctx.fillStyle = p.chest;
    ctx.fill();
    traceHead(ctx, cfg);
    ctx.fillStyle = p.head;
    ctx.fill();
    traceDuckBill(ctx);
    ctx.fillStyle = p.bill;
    ctx.fill();
  }

  // Clean outlines on top
  drawBirdOutline(ctx, cfg.id, TEMPLATE_SIZE, {
    fillWhite: false,
    eraseUnderlay: false,
    includeFaceGuides: false,
    lineWidth: 8.5,
  });

  return c;
}
