/**
 * POPUP MODULE
 * Manages flower detail popup
 */

window.openPopup = function(fi) {
  window.popupIdx = fi;
  const f = window.flowers[fi];
  
  document.getElementById('popup-img').src = f.wikipedia_image || f.image_url || '';
  document.getElementById('popup-eng').textContent = f.english_name || 'Unnamed';
  document.getElementById('popup-jpn').textContent = f.japanese_name || '';
  document.getElementById('popup-sci').textContent = f.scientific_name || '';

  const rawMean = (f.english_meanings || '').replace(/["""'']/g, '').trim();
  document.getElementById('popup-meanings').innerHTML = rawMean
    ? `<div class="psect">Meanings</div><div class="pmeans">${rawMean}</div>`
    : '';

  const taxPills = [
    f.taxonomy_order && `<span class="ptpill" onclick="showNodeTip('${f.taxonomy_order.replace(/['"]/g, '')}')">${f.taxonomy_order}</span>`,
    f.taxonomy_family && `<span class="ptpill" onclick="showNodeTip('${f.taxonomy_family.replace(/['"]/g, '')}')">${f.taxonomy_family}</span>`,
    f.genus && `<span class="ptpill">${f.genus}</span>`,
  ].filter(Boolean);
  
  document.getElementById('popup-taxonomy').innerHTML = taxPills.length
    ? `<div class="psect">Taxonomy</div><div class="ptax">${taxPills.join('')}</div>`
    : '';

  const bf = [
    ['Plant Type', f.plant_type],
    ['Colors', f.colors],
    ['Season', f.season],
    ['Origin', f.origin],
    ['Height', f.plant_height],
    ['Flower Size', f.flower_size],
    ['Petals', f.num_petals],
    ['Shape', f.flower_shape]
  ].filter(([, v]) => v);
  
  document.getElementById('popup-botanical').innerHTML = bf.length
    ? `<div class="psect">Botanical</div><div class="pinfo-grid">${
        bf.map(([k, v]) => `<div class="pinf"><span>${k}</span>${v}</div>`).join('')
      }</div>`
    : '';

  const aes = window.scoreVal(f.aesthetics);
  const sen = window.scoreVal(f.sentiment);
  document.getElementById('popup-scores').innerHTML = `
    <div class="psect">Scores</div>
    <div class="pbar-wrap"><div class="pbar-lbl"><span>✦ Aesthetics</span><b>${aes.toFixed(1)}/10</b></div>
      <div class="pbar"><div class="pbar-fill" style="width:${aes*10}%"></div></div></div>
    <div class="pbar-wrap"><div class="pbar-lbl"><span>♡ Sentiment</span><b>${sen.toFixed(1)}/10</b></div>
      <div class="pbar"><div class="pbar-fill" style="width:${sen*10}%"></div></div></div>`;

  const links = [
    f.wikipedia_url && `<a class="plink" href="${f.wikipedia_url}" target="_blank">Wikipedia ↗</a>`,
    f.source_url && `<a class="plink" href="${f.source_url}" target="_blank">Hanakotoba ↗</a>`,
  ].filter(Boolean);
  
  document.getElementById('popup-links').innerHTML = links.length
    ? `<div class="plinks">${links.join('')}</div>`
    : '';

  document.getElementById('popup').style.display = 'block';
  window.hideHover();
};

window.closePopup = function() {
  document.getElementById('popup').style.display = 'none';
  window.popupIdx = -1;
};

window.openEditorFromPopup = function() {
  if (window.popupIdx >= 0) {
    window.openEditor(window.popupIdx);
  }
};
