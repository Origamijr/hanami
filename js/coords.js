/**
 * COORDINATE TRANSFORMATION MODULE
 * Helpers for converting between world and screen space
 */

window.worldToScreen = function(wx, wy) {
  const v = new THREE.Vector3(wx, wy, 0).project(window.camera);
  return {
    x: (v.x + 1) / 2 * window.innerWidth,
    y: (-v.y + 1) / 2 * window.innerHeight
  };
};

window.screenToWorld = function(cx, cy) {
  const v = new THREE.Vector3(
    (cx / window.innerWidth) * 2 - 1,
    -(cy / window.innerHeight) * 2 + 1,
    0
  ).unproject(window.camera);
  return {x: v.x, y: v.y};
};

window.animCam = function(tx, ty, tz) {
  window.camTX = tx;
  window.camTY = ty;
  window.camTZ = tz;
  window.camAnim = true;
};

window.resetView = function() {
  const c = window.LAYOUT_CAM[window.curLayout] || {zoom: 0.65, x: 0, y: 0};
  window.animCam(c.x, c.y, c.zoom);
};
