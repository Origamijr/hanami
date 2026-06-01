/**
 * SEARCH MODULE
 * Search filtering and matching
 */

window.onSearch = function(q) {
  window.curSearch = q.toLowerCase().trim();
  const baseOp = window.curLayout === 'meaning' ? 0.35 : 1;
  let vis = 0;
  
  window.sprites.forEach((sp, i) => {
    const f = window.flowers[i];
    const match = !window.curSearch
      || (f.english_name || '').toLowerCase().includes(window.curSearch)
      || (f.japanese_name || '').toLowerCase().includes(window.curSearch)
      || (f.scientific_name || '').toLowerCase().includes(window.curSearch)
      || (f.english_meanings || '').toLowerCase().includes(window.curSearch)
      || (f.taxonomy_family || '').toLowerCase().includes(window.curSearch)
      || (f.taxonomy_order || '').toLowerCase().includes(window.curSearch);
    
    sp.material.opacity = match ? baseOp : 0.07;
    sp.renderOrder = match ? 13 : 8;
    if (match) vis++;
    sp.material.needsUpdate = true;
  });
  
  document.getElementById('badge').textContent = window.curSearch
    ? `${vis} of ${window.flowers.length} flowers`
    : `${window.flowers.length} flowers`;
};

window.isMatch = function(i) {
  if (!window.curSearch) return true;
  const f = window.flowers[i];
  return (f.english_name || '').toLowerCase().includes(window.curSearch)
    || (f.japanese_name || '').toLowerCase().includes(window.curSearch)
    || (f.scientific_name || '').toLowerCase().includes(window.curSearch)
    || (f.english_meanings || '').toLowerCase().includes(window.curSearch);
};
