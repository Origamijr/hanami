/**
 * EVENTS MODULE
 * Mouse and keyboard interactions, window resize
 */

window.initializeEvents = function() {
  const CC = document.getElementById('cc');
  
  // Wheel: zoom
  CC.addEventListener('wheel', e => {
    e.preventDefault();
    window.camAnim = false;
    window.camera.zoom = Math.max(0.15, Math.min(8, window.camera.zoom * (e.deltaY > 0 ? 0.90 : 1.11)));
    window.camera.updateProjectionMatrix();
  }, {passive: false});

  // Mousedown: start pan or drag flower
  CC.addEventListener('mousedown', e => {
    if (e.button !== 0) return;
    window.camAnim = false;
    const {flowerIdx} = window.raycast(e.clientX, e.clientY);
    
    if (window.curLayout === 'tier' && flowerIdx >= 0) {
      window.dragIdx = flowerIdx;
      window.dragStart = {x: e.clientX, y: e.clientY};
      CC.classList.add('dragging');
      window.hideHover();
      e.preventDefault();
      return;
    }
    
    window.isPanning = true;
    window.panStart = {x: e.clientX, y: e.clientY};
    window.camStart = {x: window.camera.position.x, y: window.camera.position.y};
    CC.classList.add('panning');
  });

  // Mousemove: pan camera or drag flower or hover
  CC.addEventListener('mousemove', e => {
    if (window.isPanning) {
      window.camera.position.x = window.camStart.x - (e.clientX - window.panStart.x) / window.camera.zoom;
      window.camera.position.y = window.camStart.y + (e.clientY - window.panStart.y) / window.camera.zoom;
      window.camera.updateProjectionMatrix();
      return;
    }
    
    if (window.dragIdx >= 0 && window.curLayout === 'tier') {
      const wp = window.screenToWorld(e.clientX, e.clientY);
      const aes = window.worldToScore(wp.x);
      const sen = window.worldToScore(wp.y);
      const cx = window.scoreToWorld(aes);
      const cy = window.scoreToWorld(sen);
      window.flowers[window.dragIdx].aesthetics = aes.toFixed(2);
      window.flowers[window.dragIdx].sentiment = sen.toFixed(2);
      window.sprites[window.dragIdx].position.x = cx;
      window.sprites[window.dragIdx].position.y = cy;
      window.targetPos[window.dragIdx] = {x: cx, y: cy};
      window.showHover(window.dragIdx, e.clientX, e.clientY);
      return;
    }
    
    const {flowerIdx, nodeData} = window.raycast(e.clientX, e.clientY);
    if (flowerIdx >= 0) {
      if (flowerIdx !== window.hovIdx) {
        if (window.hovIdx >= 0) window.sprites[window.hovIdx].scale.setScalar(Math.min(window.SP_BASE, window.SP_MAX_PX / window.camera.zoom));
        window.hovIdx = flowerIdx;
        window.showHover(flowerIdx, e.clientX, e.clientY);
        window.sprites[flowerIdx].scale.setScalar(Math.min(window.SP_BASE, window.SP_MAX_PX / window.camera.zoom) * window.HVR_SCL);
      } else {
        window.moveHover(e.clientX, e.clientY);
      }
      CC.style.cursor = 'pointer';
    } else if (nodeData && window.curLayout === 'taxonomy') {
      if (window.hovIdx >= 0) {
        window.sprites[window.hovIdx].scale.setScalar(Math.min(window.SP_BASE, window.SP_MAX_PX / window.camera.zoom));
        window.hovIdx = -1;
        window.hideHover();
      }
      CC.style.cursor = 'pointer';
    } else {
      if (window.hovIdx >= 0) {
        window.sprites[window.hovIdx].scale.setScalar(Math.min(window.SP_BASE, window.SP_MAX_PX / window.camera.zoom));
        window.hovIdx = -1;
        window.hideHover();
      }
      CC.style.cursor = window.isPanning ? 'grabbing' : 'grab';
    }
  });

  // Mouseup: end pan/drag, or click to open popup/tip
  CC.addEventListener('mouseup', e => {
    if (window.dragIdx >= 0) {
      const moved = Math.hypot(e.clientX - window.dragStart.x, e.clientY - window.dragStart.y);
      if (moved < 5) window.openPopup(window.dragIdx);
      window.dragIdx = -1;
      CC.classList.remove('dragging');
      return;
    }
    
    if (window.isPanning) {
      window.isPanning = false;
      CC.classList.remove('panning');
      const moved = Math.hypot(e.clientX - window.panStart.x, e.clientY - window.panStart.y);
      if (moved < 5 && e.button === 0) {
        const {flowerIdx, nodeData} = window.raycast(e.clientX, e.clientY);
        if (flowerIdx >= 0) window.openPopup(flowerIdx);
        else if (nodeData && window.curLayout === 'taxonomy') window.showNodeTip(nodeData.name);
      }
    }
  });

  // Context menu
  CC.addEventListener('contextmenu', e => e.preventDefault());
  document.getElementById('popup').addEventListener('click', e => e.stopPropagation());

  // Window resize
  window.addEventListener('resize', () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    window.renderer.setSize(w, h);
    window.camera.left = -w / 2;
    window.camera.right = w / 2;
    window.camera.top = h / 2;
    window.camera.bottom = -h / 2;
    window.camera.updateProjectionMatrix();
    window.initCanvases();
  });
};
