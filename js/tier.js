/**
 * TIER MODULE
 * Tier layout, grid, and ticks
 */

// SCORE → WORLD POSITION mapping: score ∈ [0,10], center at 5.
// score 5 → world 0, score 0 → world -TIER_R, score 10 → world +TIER_R
window.scoreVal = function(v) {
  const n = parseFloat(v);
  return isNaN(n) ? 5 : Math.max(0, Math.min(10, n));
};

window.scoreToWorld = function(s) {
  return (window.scoreVal(s) - 5) * (window.TIER_R / 5);
};

window.worldToScore = function(w) {
  return Math.max(0, Math.min(10, w / (window.TIER_R / 5) + 5));
};

window.tierPositions = function() {
  return window.flowers.map(f => ({
    x: window.scoreToWorld(f.aesthetics),
    y: window.scoreToWorld(f.sentiment)
  }));
};

window.buildTierGrid = function() {
  if (window.tierGrid) window.scene.remove(window.tierGrid);
  const pts = [];
  // 11 lines per axis at integer scores 0-10
  for (let i = 0; i <= 10; i++) {
    const p = window.scoreToWorld(i);
    pts.push(-window.TIER_R, p, -12, window.TIER_R, p, -12, p, -window.TIER_R, -12, p, window.TIER_R, -12);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  window.tierGrid = new THREE.LineSegments(geo,
    new THREE.LineBasicMaterial({color: 0xa0c4a2, transparent: true, opacity: 0.58}));
  window.tierGrid.visible = false;
  window.tierGrid.renderOrder = 0;
  window.scene.add(window.tierGrid);
};

window.buildTierTicks = function() {
  const cont = document.getElementById('tier-ticks');
  for (let i = 0; i <= 10; i++) {
    const tx = document.createElement('div');
    tx.className = 'tick-x';
    tx.id = `tx-${i}`;
    tx.textContent = i;
    const ty = document.createElement('div');
    ty.className = 'tick-y';
    ty.id = `ty-${i}`;
    ty.textContent = i;
    cont.appendChild(tx);
    cont.appendChild(ty);
  }
};

window.updateTierTicks = function() {
  if (window.curLayout !== 'tier') return;
  const W = window.innerWidth;
  const H = window.innerHeight;
  for (let i = 0; i <= 10; i++) {
    const wp = window.scoreToWorld(i);
    const sx = window.worldToScreen(wp, 0).x;
    const sy = window.worldToScreen(0, wp).y;
    const tx = document.getElementById(`tx-${i}`);
    const ty = document.getElementById(`ty-${i}`);
    if (tx) {
      tx.style.left = sx + 'px';
      tx.style.display = (sx >= 50 && sx <= W - 50) ? 'block' : 'none';
    }
    if (ty) {
      ty.style.top = sy + 'px';
      ty.style.display = (sy >= 60 && sy <= H - 46) ? 'block' : 'none';
    }
  }
};
