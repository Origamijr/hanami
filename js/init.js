/**
 * INIT MODULE
 * Core initialization, THREE.js setup, and constants
 */

// ═══════════════════════════════════════════════════════════
// CONSTANTS & CONFIG
// ═══════════════════════════════════════════════════════════
window.SP_BASE   = 52;
window.SP_MAX_PX = 64;
window.HVR_SCL   = 1.32;
window.STEP      = 90;
window.TIER_R    = 520;
window.ANIM_K    = 0.09;
window.N_CLUST   = 8;
window.TEX_SZ    = 96;
window.ALPHA     = 0.38;

window.PALETTE = [
  '#a8c5a0','#c5a8a8','#a8b8c5','#c5c0a8','#b8a8c5','#a8c5be','#c5b5a8','#b5c5a8',
  '#c5a8bc','#a8bec5','#c5c5a8','#bca8c5','#a8c5b0','#c5b0a8','#a8a8c5','#c5baa8',
  '#b0c5a8','#c5a8c0','#a8c0c5','#bec5a8','#c5a8b0','#a8c5c5',
];

window.LAYOUT_CAM = {
  taxonomy: {zoom: 0.50, x: 0, y: 0},
  meaning:  {zoom: 0.55, x: 0, y: 0},
  tier:     {zoom: 0.68, x: 0, y: 0},
};

// ═══════════════════════════════════════════════════════════
// GLOBAL STATE
// ═══════════════════════════════════════════════════════════
window.flowers = [];
window.sprites = [];
window.targetPos = [];
window.orderColors = {};
window.flowerColors = [];

window.curLayout = '';
window.hovIdx = -1;
window.dragIdx = -1;
window.dragStart = {x: 0, y: 0};
window.popupIdx = -1;
window.editIdx = null;

window.isPanning = false;
window.panStart = {x: 0, y: 0};
window.camStart = {x: 0, y: 0};
window.camTX = 0;
window.camTY = 0;
window.camTZ = 0.65;
window.camAnim = false;

window.curSearch = '';
window.treeData = null;
window.clusterOf = [];
window.clusterData = [];
window.clabelEls = [];
window._meanPos = null;
window.tierGrid = null;

// ═══════════════════════════════════════════════════════════
// THREE.JS SETUP
// ═══════════════════════════════════════════════════════════
window.initThreeScene = function() {
  const VW = window.innerWidth;
  const VH = window.innerHeight;
  
  window.renderer = new THREE.WebGLRenderer({antialias: true});
  window.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  window.renderer.setSize(VW, VH);
  window.renderer.setClearColor(0xf6f1e7);
  document.getElementById('cc').appendChild(window.renderer.domElement);

  window.camera = new THREE.OrthographicCamera(-VW/2, VW/2, VH/2, -VH/2, -2000, 2000);
  window.camera.zoom = 0.65;
  window.camera.updateProjectionMatrix();
  
  window.scene = new THREE.Scene();
  window.treeGroup = new THREE.Group();
  window.scene.add(window.treeGroup);
  window.treeGroup.visible = false;

  window.raycaster = new THREE.Raycaster();
  window.raycaster.params.Sprite = {threshold: 0};
  window.mNDC = new THREE.Vector2();
};

// ═══════════════════════════════════════════════════════════
// CANVAS & UTILITY FUNCTIONS
// ═══════════════════════════════════════════════════════════
window.initCanvases = function() {
  const dpr = devicePixelRatio || 1;
  ['nlc', 'flc'].forEach(id => {
    const c = document.getElementById(id);
    c.width = window.innerWidth * dpr;
    c.height = window.innerHeight * dpr;
    c.style.width = window.innerWidth + 'px';
    c.style.height = window.innerHeight + 'px';
  });
};

window.rRect = function(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
};

window.hexRgba = function(hex, a) {
  const h = (hex || '#a8c5a0').replace('#', '');
  return `rgba(${parseInt(h.slice(0, 2), 16) || 168},${parseInt(h.slice(2, 4), 16) || 197},${parseInt(h.slice(4, 6), 16) || 160},${a})`;
};

window.firstMeaning = function(f) {
  const raw = (f.english_meanings || '').replace(/["""'']/g, '').trim();
  const first = raw.split(/[,;]/)[0].trim();
  return first.length > 24 ? first.slice(0, 22) + '…' : (first || f.english_name || '');
};

window.buildOrderColors = function(orders) {
  const out = {};
  [...orders].sort().forEach((o, i) => {
    out[o] = window.PALETTE[i % window.PALETTE.length];
  });
  return out;
};

window.hashCol = function(name) {
  let h = 5381;
  for (let i = 0; i < name.length; i++) {
    h = ((h << 5) + h) ^ name.charCodeAt(i);
  }
  return window.PALETTE[(h >>> 0) % window.PALETTE.length];
};
