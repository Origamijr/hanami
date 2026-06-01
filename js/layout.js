/**
 * LAYOUT MODULE
 * Layout switcher - taxonomy, meaning, tier modes
 */

window.setLayout = function(name) {
  window.curLayout = name;
  window.closePopup();
  window.closeNodeTip();

  let pos;
  if (name === 'taxonomy') {
    window.ensureTree();
    pos = window.treeData.positions.map(p => p || {x: 0, y: 0});
  } else if (name === 'meaning') {
    window._meanPos = window.meaningPositions();
    pos = window._meanPos;
  } else {
    pos = window.tierPositions();
  }
  pos.forEach((p, i) => {
    if (p) window.targetPos[i] = p;
  });

  // Meaning view: dim sprites so text overlays dominate
  const baseOp = name === 'meaning' ? 0.35 : 1.0;
  window.sprites.forEach(sp => {
    if (sp.material.opacity > 0.14) {
      sp.material.opacity = baseOp;
      sp.material.needsUpdate = true;
    }
  });

  window.treeGroup.visible = (name === 'taxonomy');
  if (window.tierGrid) window.tierGrid.visible = (name === 'tier');
  window.clabelEls.forEach(el => el.style.display = name === 'meaning' ? 'block' : 'none');
  document.querySelectorAll('.axlbl').forEach(el => el.style.display = name === 'tier' ? 'block' : 'none');
  document.getElementById('tier-ticks').style.display = name === 'tier' ? 'block' : 'none';
  document.querySelectorAll('.vbtn').forEach(b => b.classList.remove('active'));
  document.getElementById('btn-' + name).classList.add('active');
  window.updateLegend(name);
  window.hideHover();

  const cfg = window.LAYOUT_CAM[name];
  window.animCam(cfg.x, cfg.y, cfg.zoom);
};
