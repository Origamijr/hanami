/**
 * HOVER CARDS MODULE
 * Manages hover card display for flowers and tier view
 */

window.showHover = function(fi, mx, my) {
  const f = window.flowers[fi];
  
  if (window.curLayout === 'tier') {
    document.getElementById('hcard').style.display = 'none';
    document.getElementById('hcard').classList.remove('show');
    
    const c = document.getElementById('thcard');
    document.getElementById('thcard-img').src = f.wikipedia_image || f.image_url || '';
    document.getElementById('thcard-name').textContent = f.english_name || '';
    document.getElementById('thcard-aes').textContent = window.scoreVal(f.aesthetics).toFixed(1);
    document.getElementById('thcard-sen').textContent = window.scoreVal(f.sentiment).toFixed(1);
    
    c.style.display = 'block';
    requestAnimationFrame(() => c.classList.add('show'));
    window.placeCard('thcard', mx, my, 158);
  } else {
    document.getElementById('thcard').style.display = 'none';
    document.getElementById('thcard').classList.remove('show');
    
    const c = document.getElementById('hcard');
    const isMeaning = window.curLayout === 'meaning';
    
    document.getElementById('hcard-img').src = f.wikipedia_image || f.image_url || '';
    document.getElementById('hcard-img').style.opacity = isMeaning ? '0.42' : '1';
    document.getElementById('hcard-name').textContent = f.english_name || '';
    document.getElementById('hcard-sub').textContent = [
      f.japanese_name,
      f.scientific_name ? `(${f.scientific_name})` : ''
    ].filter(Boolean).join(' ');
    
    const rawMean = (f.english_meanings || '').replace(/["""'']/g, '').trim();
    const mEl = document.getElementById('hcard-mean');
    if (rawMean) {
      mEl.textContent = rawMean.slice(0, 120) + (rawMean.length > 120 ? '…' : '');
      mEl.style.display = 'block';
    } else {
      mEl.style.display = 'none';
    }
    
    const pills = [f.taxonomy_family, f.plant_type, f.season].filter(Boolean);
    document.getElementById('hcard-pills').innerHTML = pills
      .map(p => `<span class="hpill">${p}</span>`)
      .join('');
    
    document.getElementById('hcard-aes').textContent = window.scoreVal(f.aesthetics).toFixed(1);
    document.getElementById('hcard-sen').textContent = window.scoreVal(f.sentiment).toFixed(1);
    
    c.style.display = 'block';
    requestAnimationFrame(() => c.classList.add('show'));
    window.placeCard('hcard', mx, my, 196);
  }
};

window.placeCard = function(id, mx, my, cw) {
  const c = document.getElementById(id);
  const ch = c.offsetHeight || 200;
  const M = 16;
  
  let l = mx + M, t = my + M;
  if (l + cw > window.innerWidth - 10) l = mx - cw - M;
  if (t + ch > window.innerHeight - 10) t = my - ch - M;
  
  c.style.left = l + 'px';
  c.style.top = t + 'px';
};

window.moveHover = function(mx, my) {
  if (document.getElementById('hcard').classList.contains('show')) {
    window.placeCard('hcard', mx, my, 196);
  }
  if (document.getElementById('thcard').classList.contains('show')) {
    window.placeCard('thcard', mx, my, 158);
  }
};

window.hideHover = function() {
  ['hcard', 'thcard'].forEach(id => {
    const c = document.getElementById(id);
    c.classList.remove('show');
    setTimeout(() => {
      if (!c.classList.contains('show')) {
        c.style.display = 'none';
      }
    }, 130);
  });
};
