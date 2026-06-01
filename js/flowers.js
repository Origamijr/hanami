/**
 * FLOWERS MODULE
 * Flower sprite creation, image loading, and canvas painting
 */

window.makeFlowerCanvas = function(hex) {
  const c = document.createElement('canvas');
  c.width = c.height = window.TEX_SZ;
  const ctx = c.getContext('2d');
  ctx.beginPath();
  ctx.arc(window.TEX_SZ / 2, window.TEX_SZ / 2, window.TEX_SZ / 2 - 2, 0, Math.PI * 2);
  ctx.fillStyle = hex;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.55)';
  ctx.lineWidth = 3;
  ctx.stroke();
  return c;
};

window.paintFlower = function(canvas, url, mat, fi) {
  if (!url) return;
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.beginPath();
    ctx.arc(window.TEX_SZ / 2, window.TEX_SZ / 2, window.TEX_SZ / 2 - 2, 0, Math.PI * 2);
    ctx.clip();
    const a = img.width / img.height;
    let sx = 0, sy = 0, sw = img.width, sh = img.height;
    if (a > 1) {
      sx = (img.width - img.height) / 2;
      sw = img.height;
    } else {
      sy = (img.height - img.width) / 2;
      sh = img.width;
    }
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, window.TEX_SZ, window.TEX_SZ);
    ctx.restore();
    ctx.beginPath();
    ctx.arc(window.TEX_SZ / 2, window.TEX_SZ / 2, window.TEX_SZ / 2 - 2, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,.65)';
    ctx.lineWidth = 3;
    ctx.stroke();
    mat.map.needsUpdate = true;
    
    // Sample dominant color from image center
    try {
      const d = canvas.getContext('2d').getImageData(window.TEX_SZ / 2, window.TEX_SZ / 2, 1, 1).data;
      window.flowerColors[fi] = `#${d[0].toString(16).padStart(2, '0')}${d[1].toString(16).padStart(2, '0')}${d[2].toString(16).padStart(2, '0')}`;
    } catch (e) {}
  };
  img.src = url;
};

window.batchLoad = function(s, n) {
  const e = Math.min(s + n, window.flowers.length);
  for (let i = s; i < e; i++) {
    window.paintFlower(
      window.sprites[i].material.map.image,
      window.flowers[i].wikipedia_image || window.flowers[i].image_url || '',
      window.sprites[i].material,
      i
    );
  }
  if (e < window.flowers.length) setTimeout(() => window.batchLoad(e, n), 140);
};

window.createFlowerSprites = function() {
  window.flowers.forEach((f, i) => {
    const col = window.orderColors[f.taxonomy_order || 'Unknown'] || window.PALETTE[0];
    window.flowerColors[i] = col;
    const canvas = window.makeFlowerCanvas(col);
    const mat = new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(canvas),
      transparent: true,
      depthWrite: false,
      depthTest: false
    });
    const sp = new THREE.Sprite(mat);
    sp.scale.set(window.SP_BASE, window.SP_BASE, 1);
    sp.position.set((Math.random() - 0.5) * 80, (Math.random() - 0.5) * 80, 0);
    sp.renderOrder = 12;  // ABOVE tree nodes (renderOrder=4) and edges (renderOrder=1)
    sp.userData = {type: 'flower', idx: i};
    window.scene.add(sp);
    window.sprites.push(sp);
    window.targetPos.push({x: 0, y: 0});
  });
  window.batchLoad(0, 12);
};
