/**
 * MEANINGS MODULE
 * Meaning layout and K-means clustering
 */

window.meaningPositions = function() {
  const xs = window.flowers.map(f => f.meaning_x || 0);
  const ys = window.flowers.map(f => f.meaning_y || 0);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const range = Math.max(maxX - minX, maxY - minY) || 1;
  const S = Math.min(window.innerWidth, window.innerHeight) * 0.83;
  return window.flowers.map(f => ({
    x: ((f.meaning_x || 0) - (minX + maxX) / 2) / range * S,
    y: ((f.meaning_y || 0) - (minY + maxY) / 2) / range * S,
  }));
};

window.kmeans = function(pts, k, iters = 30) {
  let cs = [pts[0]];
  while (cs.length < k) {
    const ds = pts.map(p => Math.min(...cs.map(c => (p.x - c.x) ** 2 + (p.y - c.y) ** 2)));
    let r = Math.random() * ds.reduce((s, d) => s + d, 0);
    for (let i = 0; i < pts.length; i++) {
      r -= ds[i];
      if (r <= 0) {
        cs.push(pts[i]);
        break;
      }
    }
  }
  let asgn = new Array(pts.length).fill(0);
  for (let it = 0; it < iters; it++) {
    pts.forEach((p, i) => {
      let b = 0;
      let bD = Infinity;
      cs.forEach((c, ki) => {
        const d = (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
        if (d < bD) {
          bD = d;
          b = ki;
        }
      });
      asgn[i] = b;
    });
    const s = Array.from({length: k}, () => ({x: 0, y: 0, n: 0}));
    pts.forEach((p, i) => {
      s[asgn[i]].x += p.x;
      s[asgn[i]].y += p.y;
      s[asgn[i]].n++;
    });
    cs = s.map((s, ki) => s.n > 0 ? {x: s.x / s.n, y: s.y / s.n} : cs[ki]);
  }
  return {asgn, cs};
};

window.topWords = function(idxs) {
  const stop = new Set(['the', 'a', 'an', 'and', 'or', 'of', 'in', 'to', 'is', 'are', 'you', 'your', 'for',
    'with', 'by', 'that', 'this', 'its', 'as', 'be', 'it', 'my', 'no', 'one', 'have', 'love', 'beauty']);
  const freq = {};
  idxs.forEach(i => {
    ((window.flowers[i].english_meanings || '').toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/))
      .filter(w => w.length > 3 && !stop.has(w))
      .forEach(w => {
        freq[w] = (freq[w] || 0) + 1;
      });
  });
  return Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([w]) => w).join(' · ');
};

window.computeClusters = function() {
  const pts = window.flowers.map(f => ({x: f.meaning_x || 0, y: f.meaning_y || 0}));
  const {asgn, cs} = window.kmeans(pts, window.N_CLUST);
  window.clusterOf = asgn;
  window.clusterData = cs.map((c, ki) => ({
    centroid: c,
    label: window.topWords(asgn.map((a, i) => a === ki ? i : -1).filter(i => i >= 0))
  }));
  window.buildClabelEls();
};

window.buildClabelEls = function() {
  const cont = document.getElementById('clabels');
  cont.innerHTML = '';
  window.clabelEls = [];
  window.clusterData.forEach((cd, ki) => {
    const el = document.createElement('div');
    el.className = 'clbl';
    el.textContent = cd.label;
    el.onclick = () => window.zoomToCluster(ki);
    cont.appendChild(el);
    window.clabelEls.push(el);
  });
};

window.updateClabelPositions = function() {
  if (window.curLayout !== 'meaning') return;
  window.clusterData.forEach((cd, ki) => {
    const el = window.clabelEls[ki];
    if (!el) return;
    const mbrs = window.clusterOf.map((c, i) => c === ki ? i : -1).filter(i => i >= 0);
    if (!mbrs.length) return;
    const wx = mbrs.reduce((s, i) => s + window.sprites[i].position.x, 0) / mbrs.length;
    const wy = mbrs.reduce((s, i) => s + window.sprites[i].position.y, 0) / mbrs.length;
    const sc = window.worldToScreen(wx, wy);
    el.style.left = sc.x + 'px';
    el.style.top = (sc.y - 36) + 'px';
  });
};

window.updateClabelStyles = function() {
  if (window.curLayout !== 'meaning') return;
  const z = window.camera.zoom;
  // Bold red when zoomed out, sage when zoomed in
  const fs = z < 0.45 ? '26px' : z < 0.9 ? '18px' : '13px';
  const col = z < 0.45 ? '#c03030' : z < 0.9 ? '#4d7a53' : '#7a9e7e';
  const fw = z < 0.45 ? '800' : z < 0.9 ? '700' : '500';
  const op = z < 0.45 ? '0.96' : z < 0.9 ? '0.80' : '0.60';
  window.clabelEls.forEach(el => {
    el.style.fontSize = fs;
    el.style.color = col;
    el.style.fontWeight = fw;
    el.style.opacity = op;
  });
};

window.zoomToCluster = function(ki) {
  const mbrs = window.clusterOf.map((c, i) => c === ki ? i : -1).filter(i => i >= 0);
  if (!mbrs.length || !window._meanPos) return;
  const xs = mbrs.map(i => window._meanPos[i].x);
  const ys = mbrs.map(i => window._meanPos[i].y);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const spread = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  window.animCam(cx, cy, Math.min(3.2, Math.min(window.innerWidth, window.innerHeight) / (spread + 120)));
};
