/**
 * RAYCASTING MODULE
 * Flower and tree node hit detection (flowers take priority)
 */

window.raycast = function(cx, cy) {
  window.mNDC.set((cx / window.innerWidth) * 2 - 1, -(cy / window.innerHeight) * 2 + 1);
  window.raycaster.setFromCamera(window.mNDC, window.camera);
  const fHits = window.raycaster.intersectObjects(window.sprites);
  
  if (fHits.length > 1) {
    fHits.sort((a, b) => {
      const am = window.isMatch(a.object.userData.idx) ? 1 : 0;
      const bm = window.isMatch(b.object.userData.idx) ? 1 : 0;
      if (am !== bm) return bm - am;
      return b.object.renderOrder - a.object.renderOrder;
    });
  }
  
  const flowerHit = fHits.length && fHits[0].object.material.opacity > 0.14;
  const flowerIdx = flowerHit ? fHits[0].object.userData.idx : -1;

  // Only check tree nodes if no flower was hit
  let nodeData = null;
  if (!flowerHit && window.curLayout === 'taxonomy') {
    const treeSprites = window.treeGroup.children.filter(o => o instanceof THREE.Sprite);
    const nHits = treeSprites.length ? window.raycaster.intersectObjects(treeSprites) : [];
    if (nHits.length) nodeData = nHits[0].object.userData;
  }
  
  return {flowerIdx, nodeData};
};
