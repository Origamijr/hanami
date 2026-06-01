/**
 * EDITOR MODULE
 * Manages flower editing modal
 */

const FIELDS = [
  ['m-eng','english_name'],
  ['m-jpn','japanese_name'],
  ['m-sci','scientific_name'],
  ['m-other','other_names'],
  ['m-mean','english_meanings'],
  ['m-jmean','japanese_meanings'],
  ['m-type','plant_type'],
  ['m-colors','colors'],
  ['m-season','season'],
  ['m-origin','origin'],
  ['m-height','plant_height'],
  ['m-fsize','flower_size'],
  ['m-petals','num_petals'],
  ['m-shape','flower_shape'],
  ['m-wimg','wikipedia_image'],
  ['m-simg','image_url'],
  ['m-wurl','wikipedia_url']
];

window.openEditor = function(idx) {
  window.editIdx = idx;
  const f = idx !== null ? window.flowers[idx] : {};
  
  document.getElementById('m-title').textContent = idx !== null ? 'Edit Flower' : 'Add Flower';
  document.getElementById('m-sub').textContent = f.scientific_name || '';
  
  FIELDS.forEach(([id, key]) => {
    document.getElementById(id).value = f[key] || '';
  });
  
  const aes = window.scoreVal(f.aesthetics);
  const sen = window.scoreVal(f.sentiment);
  document.getElementById('ra').value = aes;
  document.getElementById('ra-v').textContent = aes.toFixed(1);
  document.getElementById('rs').value = sen;
  document.getElementById('rs-v').textContent = sen.toFixed(1);
  
  document.getElementById('overlay').classList.add('open');
};

window.closeEditor = function() {
  document.getElementById('overlay').classList.remove('open');
  window.editIdx = null;
};

window.saveEditor = function() {
  const data = {};
  FIELDS.forEach(([id, key]) => {
    data[key] = document.getElementById(id).value;
  });
  data.aesthetics = parseFloat(document.getElementById('ra').value);
  data.sentiment = parseFloat(document.getElementById('rs').value);

  if (window.editIdx !== null) {
    Object.assign(window.flowers[window.editIdx], data);
    if (window.popupIdx === window.editIdx) window.openPopup(window.popupIdx);
    window.paintFlower(
      window.sprites[window.editIdx].material.map.image,
      data.wikipedia_image || data.image_url || '',
      window.sprites[window.editIdx].material,
      window.editIdx
    );
    if (window.curLayout === 'tier') {
      window.targetPos[window.editIdx] = {
        x: window.scoreToWorld(data.aesthetics),
        y: window.scoreToWorld(data.sentiment)
      };
    }
  } else {
    const nf = {
      ...data,
      meaning_x: 0,
      meaning_y: 0,
      taxonomy_order: '',
      taxonomy_family: '',
      clades: '{"names":[]}',
      source_url: '',
      genus: '',
      species: ''
    };
    window.flowers.push(nf);
    
    const col = window.PALETTE[window.flowers.length % window.PALETTE.length];
    window.flowerColors.push(col);
    
    const canvas = window.makeFlowerCanvas(col);
    const mat = new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(canvas),
      transparent: true,
      depthWrite: false,
      depthTest: false
    });
    const sp = new THREE.Sprite(mat);
    sp.scale.set(window.SP_BASE, window.SP_BASE, 1);
    sp.renderOrder = 12;
    sp.userData = {type: 'flower', idx: window.flowers.length - 1};
    
    window.scene.add(sp);
    window.sprites.push(sp);
    window.targetPos.push({x: 0, y: 0});
    
    window.paintFlower(canvas, data.wikipedia_image || data.image_url || '', mat, window.flowers.length - 1);
    window.setLayout(window.curLayout);
    document.getElementById('badge').textContent = `${window.flowers.length} flowers`;
  }
  
  window.closeEditor();
};
