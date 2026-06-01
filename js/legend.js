/**
 * LEGEND MODULE
 * Manages legend panel showing orders or clusters
 */

window.updateLegend = function(layout) {
  const panel = document.getElementById('legend');
  const list = document.getElementById('leg-list');
  const title = document.getElementById('leg-title');
  
  list.innerHTML = '';
  
  if (layout === 'meaning') {
    title.textContent = 'Clusters';
    window.clusterData.forEach((cd, ki) => {
      const d = document.createElement('div');
      d.className = 'li';
      d.innerHTML = `<span class="ld" style="background:${window.PALETTE[ki % window.PALETTE.length]}"></span>${cd.label || '—'}`;
      d.onclick = () => window.zoomToCluster(ki);
      list.appendChild(d);
    });
  } else {
    title.textContent = 'Order';
    const counts = {};
    window.flowers.forEach(f => {
      const o = f.taxonomy_order || 'Unknown';
      counts[o] = (counts[o] || 0) + 1;
    });
    
    Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .forEach(([o, n]) => {
        const d = document.createElement('div');
        d.className = 'li';
        d.innerHTML = `<span class="ld" style="background:${window.orderColors[o] || window.PALETTE[0]}"></span>${o}<span class="ln">${n}</span>`;
        d.onclick = () => window.flashOrder(o);
        list.appendChild(d);
      });
  }
  
  panel.style.display = 'block';
};

window.flashOrder = function(order) {
  const baseOp = window.curLayout === 'meaning' ? 0.35 : 1;
  window.sprites.forEach((sp, i) => {
    sp.material.opacity = (window.flowers[i].taxonomy_order || 'Unknown') === order ? 1 : 0.08;
    sp.material.needsUpdate = true;
  });
  setTimeout(() => {
    window.sprites.forEach(sp => {
      sp.material.opacity = baseOp;
      sp.material.needsUpdate = true;
    });
  }, 1800);
};
