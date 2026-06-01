/**
 * ANIMATION MODULE
 * Main render loop and animation logic
 */

window.drawNodeLabels = function() {
  const nlc = document.getElementById('nlc');
  const dpr = devicePixelRatio || 1;
  const ctx = nlc.getContext('2d');
  ctx.clearRect(0, 0, nlc.width, nlc.height);
  
  if (window.curLayout !== 'taxonomy' || !window.treeData) return;
  
  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  
  const W = window.innerWidth;
  const H = window.innerHeight;
  const MIN_H = 12;
  const MAX_H = 22;
  
  window.treeData.nodeList.forEach(nd => {
    const sc = window.worldToScreen(nd.x, nd.y);
    if (sc.x < -200 || sc.x > W + 200 || sc.y < -20 || sc.y > H + 20) return;
    
    const screenH = Math.max(MIN_H, Math.min(MAX_H, nd.worldH * window.camera.zoom));
    const scale = screenH / nd.worldH;
    const dw = nd.worldW * scale;
    const dh = screenH;
    
    ctx.fillStyle = nd.col;
    window.rRect(ctx, sc.x - dw / 2, sc.y - dh / 2, dw, dh, 5);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.45)';
    ctx.lineWidth = 1;
    ctx.stroke();
    
    const fs = Math.max(8, Math.min(13, dh * 0.60));
    ctx.font = `500 ${fs}px Jost,sans-serif`;
    ctx.fillStyle = 'rgba(255,255,255,0.97)';
    const label = nd.name.length > 18 ? nd.name.slice(0, 17) + '…' : nd.name;
    ctx.fillText(label, sc.x, sc.y + 0.5);
  });
  
  ctx.restore();
};

window.drawSubGrid = function(ctx, W, H) {
  const a05 = Math.min(0.40, (window.camera.zoom - 1.2) * 0.38);
  if (a05 > 0.01) {
    ctx.strokeStyle = `rgba(122,158,126,${a05.toFixed(2)})`;
    ctx.lineWidth = 0.7;
    for (let i = 1; i <= 19; i += 2) {
      const wp = (i * 0.5 - 5) * (window.TIER_R / 5);
      const sx = window.worldToScreen(wp, 0).x;
      const sy = window.worldToScreen(0, wp).y;
      if (sx > 2 && sx < W - 2) {
        ctx.beginPath();
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx, H);
        ctx.stroke();
      }
      if (sy > 2 && sy < H - 2) {
        ctx.beginPath();
        ctx.moveTo(0, sy);
        ctx.lineTo(W, sy);
        ctx.stroke();
      }
    }
  }
  
  if (window.camera.zoom > 4) {
    const a01 = Math.min(0.22, (window.camera.zoom - 4) * 0.08);
    if (a01 > 0.01) {
      ctx.strokeStyle = `rgba(122,158,126,${a01.toFixed(2)})`;
      ctx.lineWidth = 0.35;
      for (let i = 0; i < 100; i++) {
        const frac = i * 0.1;
        if (Math.abs((frac * 10) % 5) < 0.01) continue;
        const wp = (frac - 5) * (window.TIER_R / 5);
        const sx = window.worldToScreen(wp, 0).x;
        const sy = window.worldToScreen(0, wp).y;
        if (sx > 5 && sx < W - 5) {
          ctx.beginPath();
          ctx.moveTo(sx, 0);
          ctx.lineTo(sx, H);
          ctx.stroke();
        }
        if (sy > 5 && sy < H - 5) {
          ctx.beginPath();
          ctx.moveTo(0, sy);
          ctx.lineTo(W, sy);
          ctx.stroke();
        }
      }
    }
  }
};

window.drawFlowerLabels = function() {
  const flc = document.getElementById('flc');
  const dpr = devicePixelRatio || 1;
  const ctx = flc.getContext('2d');
  ctx.clearRect(0, 0, flc.width, flc.height);
  ctx.save();
  ctx.scale(dpr, dpr);
  
  const W = window.innerWidth;
  const H = window.innerHeight;
  const isMeaning = window.curLayout === 'meaning';

  if (window.curLayout === 'tier' && window.camera.zoom > 1.2) {
    window.drawSubGrid(ctx, W, H);
  }

  if (!isMeaning && window.camera.zoom < 0.42) {
    ctx.restore();
    return;
  }

  window.sprites.forEach((sp, i) => {
    if (sp.material.opacity < 0.14) return;
    const sc = window.worldToScreen(sp.position.x, sp.position.y);
    if (sc.x < -110 || sc.x > W + 110 || sc.y < -22 || sc.y > H + 22) return;
    
    const sprPx = Math.min(window.SP_BASE * window.camera.zoom, window.SP_MAX_PX);

    if (isMeaning) {
      const txt = window.firstMeaning(window.flowers[i]);
      const fs = Math.max(9, Math.min(13, sprPx * 0.22));
      ctx.font = `italic ${fs}px Cormorant Garamond,serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const tw = ctx.measureText(txt).width;
      const pad = 5;
      const th = fs + 7;
      const bg = window.flowerColors[i] || window.orderColors[window.flowers[i].taxonomy_order || ''] || '#7a9e7e';
      ctx.fillStyle = window.hexRgba(bg, 0.84);
      window.rRect(ctx, sc.x - tw / 2 - pad, sc.y - th / 2, tw + pad * 2, th, 4);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.97)';
      ctx.fillText(txt, sc.x, sc.y + 1);
    } else {
      const name = (window.flowers[i].english_name || '').split(',')[0].trim();
      const fs = 9;
      ctx.font = `400 ${fs}px Jost,sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const tw = ctx.measureText(name).width;
      const py = sc.y + sprPx / 2 + 3;
      ctx.fillStyle = 'rgba(246,241,231,0.84)';
      window.rRect(ctx, sc.x - tw / 2 - 3, py - 1, tw + 6, fs + 5, 3);
      ctx.fill();
      ctx.fillStyle = 'rgba(74,56,40,0.90)';
      ctx.fillText(name, sc.x, py + 1);
    }
  });
  
  ctx.restore();
};

window.animate = function() {
  requestAnimationFrame(window.animate);

  // Flower sprite position lerp + screen-size cap
  window.sprites.forEach((sp, i) => {
    if (!window.targetPos[i]) return;
    sp.position.x += (window.targetPos[i].x - sp.position.x) * window.ANIM_K;
    sp.position.y += (window.targetPos[i].y - sp.position.y) * window.ANIM_K;
    const s = Math.min(window.SP_BASE, window.SP_MAX_PX / window.camera.zoom);
    if (Math.abs(sp.scale.x - s) > 0.3) sp.scale.set(s, s, 1);
  });

  // Tree node hit-sprite sizes track the canvas label sizes
  if (window.curLayout === 'taxonomy' && window.treeData) {
    const MIN_H = 12;
    const MAX_H = 22;
    window.treeData.nodeList.forEach(nd => {
      if (!nd.hitSprite) return;
      const screenH = Math.max(MIN_H, Math.min(MAX_H, nd.worldH * window.camera.zoom));
      const worldH = screenH / window.camera.zoom;
      nd.hitSprite.scale.set(nd.worldW * (worldH / nd.worldH), worldH, 1);
    });
  }

  // Camera lerp (for resetView + cluster zoom)
  if (window.camAnim) {
    window.camera.position.x += (window.camTX - window.camera.position.x) * 0.08;
    window.camera.position.y += (window.camTY - window.camera.position.y) * 0.08;
    window.camera.zoom += (window.camTZ - window.camera.zoom) * 0.08;
    window.camera.updateProjectionMatrix();
    if (Math.abs(window.camTX - window.camera.position.x) < 0.5 &&
        Math.abs(window.camTY - window.camera.position.y) < 0.5 &&
        Math.abs(window.camTZ - window.camera.zoom) < 0.003) {
      window.camAnim = false;
    }
  }

  window.updateClabelPositions();
  window.updateClabelStyles();
  window.updateTierTicks();
  window.drawNodeLabels();
  window.drawFlowerLabels();
  window.renderer.render(window.scene, window.camera);
};
