/**
 * TREE MODULE
 * Taxonomy tree building, pruning, layout, and rendering
 */

window.buildRawTrie = function() {
  // 'Angiosperms' is the common root. We start each flower's path from
  // the name immediately AFTER 'Angiosperms', building subtrees under it.
  const root = {name: 'Plantae', depth: 0, children: new Map(), flowers: []};
  window.flowers.forEach((f, fi) => {
    let cur = root;
    try {
      const d = JSON.parse(f.clades || '{}');
      const names = Array.isArray(d.names) ? d.names : [];
      if (!names.length) return;
      // Find Angiosperms; start trie from the name after it
      let start = 1//names.indexOf('Angiosperms');
      //if (start >= 0) start++;
      //else start = names[0] === 'Plantae' ? 0 : 0;
      for (let k = start; k < names.length; k++) {
        const nm = names[k];
        if (!cur.children.has(nm)) cur.children.set(nm, {name: nm, depth: k, children: new Map(), flowers: []});
        cur = cur.children.get(nm);
      }
    } catch (e) {}
    cur.flowers.push(fi);
  });
  return root;
};

window.rotateTrie = function(node, rootName) {
    let targetNode = null;
    let pathToTarget = [];
    
    function findPath(n, path) {
        path.push(n);
        if (n.name === rootName) {
            targetNode = n;
            pathToTarget = [...path];
            return true;
        }
        for (const child of n.children.values()) {
            if (findPath(child, path)) return true;
        }
        path.pop();
        return false;
    }
    findPath(node, []);
    if (!targetNode) return node; // Target not found

    function copySubtree(n) {
        const c = {
            name: n.name,
            depth: n.depth,
            flowers: [...n.flowers],
            children: new Map()
        };
        n.children.forEach((child, name) => {
            c.children.set(name, copySubtree(child));
        });
        return c;
    }
  
    const newRoot = copySubtree(targetNode)
  
    // Reattach ancestors as inverted children
    let lastNode = newRoot;
    console.log(pathToTarget)
    for (let i = pathToTarget.length - 2; i >= 0; i--) {
        console.log(pathToTarget[i].name)
        const ancestor = pathToTarget[i];
        const newChild = {
            name: ancestor.name,
            depth: ancestor.depth,
            flowers: [...ancestor.flowers],
            children: new Map()
        };
        
        // Add siblings of ancestor that aren't on path to target
        ancestor.children.forEach((sibling, sibName) => {
            if (sibling.name !== pathToTarget[i + 1].name) {
                const rotated = copySubtree(sibling);
                newChild.children.set(sibName, rotated);
            }
        });
    
        // This ancestor becomes a child of the previous ancestor in chain
        lastNode.children.set(ancestor.name, newChild);
        lastNode = newChild;
    }
  
    return newRoot;
};// Advance through single-child, flower-less nodes until we reach a fork or leaf
window.skipToFork = function(node) {
  while (node.children.size === 1 && node.flowers.length === 0 && node.name !== 'Plantae') {
    node = [...node.children.values()][0];
  }
  return node;
};

// Build pruned trie: each child is resolved to its first visible descendant
window.pruneTrie = function(node) {
  const p = {name: node.name, depth:node.depth, flowers: [...node.flowers], children: new Map()};
  node.children.forEach(child => {
    const resolved = window.skipToFork(child);
    const pruned = window.pruneTrie(resolved);
    p.children.set(pruned.name, pruned);
  });
  return p;
};

window.computeLC = function(node) {
  node._lc = node.flowers.length;
  node.children.forEach(ch => {
    window.computeLC(ch);
    node._lc += ch._lc;
  });
  node._lc = Math.max(node._lc, 1);
};

window.layoutTree = function(root) {
  window.computeLC(root);
  const positions = new Array(window.flowers.length);
  const nodeList = [];
  const edgePts = [];
  const edgeDirections = []; // Track which edges point inward vs outward

  function visit(node, depth, aMin, aMax, px, py, pDepth) {
    const mid = (aMin + aMax) / 2;
    // Root (depth=0) sits at origin; deeper nodes radiate outward
    const nx = depth === 0 ? 0 : Math.cos(mid) * depth * window.STEP;
    const ny = depth === 0 ? 0 : Math.sin(mid) * depth * window.STEP;

    // Approximate text width for hit-area sizing (7.5px per char + padding)
    const wl = Math.max(60, node.name.length * 7.5 + 20);
    
    
    // Track whether this edge points outward (depth increasing) or inward (depth decreasing)
    if (depth > 0) {
      edgePts.push(px, py, -5, nx, ny, -5);
      // Compare original depths: if node.depth > pDepth, edge goes outward; otherwise inward
      edgeDirections.push(node.depth > pDepth ? 1 : -1);
    }

    const total = node._lc;
    const range = aMax - aMin;
    const hasF = node.flowers.length > 0;
    // n = number of "slots" competing for sector space
    const n = (hasF ? 1 : 0) + node.children.size;
    //if (n === 0) return;

    let a = aMin;

    // Sector for direct flowers at this node (if any)
    if (hasF) {
      const fc = node.flowers.length;
      const frac = window.ALPHA / n + (1 - window.ALPHA) * (fc / total);
      const sector = frac * range;
      node.flowers.forEach((fi, j) => {
        positions[fi] = {x: nx, y: ny};
      });
      a += sector;
    } else {
        nodeList.push({name: node.name, x: nx, y: ny, worldW: wl, worldH: 22, col: window.hashCol(node.name)});
    }

    // Sectors for child subtrees
    node.children.forEach(ch => {
      const frac = window.ALPHA / n + (1 - window.ALPHA) * (ch._lc / total);
      const sw = frac * range;
      visit(ch, depth + 1, a, a + sw, nx, ny, node.depth);
      a += sw;
    });
  }

  visit(root, 0, -Math.PI / 2, Math.PI * 1.5, 0, 0, root.depth);
  return {positions, nodeList, edgePts, edgeDirections};
};

window.buildTreeGroup = function() {
  window.treeGroup.children.slice().forEach(c => window.treeGroup.remove(c));
  if (!window.treeData) return;

  // Draw directed edges with arrows
  const edgePts = window.treeData.edgePts;
  const edgeDirections = window.treeData.edgeDirections;
  
  for (let i = 0; i < edgePts.length; i += 6) {
    const x1 = edgePts[i];
    const y1 = edgePts[i + 1];
    const z1 = edgePts[i + 2];
    const x2 = edgePts[i + 3];
    const y2 = edgePts[i + 4];
    const z2 = edgePts[i + 5];
    
    const edgeIdx = i / 6;
    const direction = edgeDirections[edgeIdx]; // 1 = outward, -1 = inward

    // Line segment
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute([x1, y1, z1, x2, y2, z2], 3));
    const line = new THREE.LineSegments(lineGeo,
      new THREE.LineBasicMaterial({color: 0xb0c4b2, transparent: true, opacity: 0.40}));
    line.renderOrder = 1;
    window.treeGroup.add(line);

    // Direction vector from point 1 to point 2
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.sqrt(dx * dx + dy * dy);
    
    if (len > 0.1) {
      // Determine arrow placement based on direction
      // If direction = 1 (outward), arrow points from p1 toward p2
      // If direction = -1 (inward), arrow points from p2 toward p1
      let arrowBaseX, arrowBaseY, arrowTipX, arrowTipY;
      
      if (direction === 1) {
        // Outward: arrow at 70% toward p2
        const t = 0.7;
        arrowBaseX = x1 + dx * t;
        arrowBaseY = y1 + dy * t;
        arrowTipX = arrowBaseX + (dx / len) * 6;
        arrowTipY = arrowBaseY + (dy / len) * 6;
      } else {
        // Inward: arrow at 30% toward p1 (i.e., 70% toward p2 but pointing back)
        const t = 0.3;
        arrowBaseX = x1 + dx * t;
        arrowBaseY = y1 + dy * t;
        arrowTipX = arrowBaseX - (dx / len) * 6;
        arrowTipY = arrowBaseY - (dy / len) * 6;
      }

      const ux = (arrowTipX - arrowBaseX) / Math.sqrt((arrowTipX - arrowBaseX) ** 2 + (arrowTipY - arrowBaseY) ** 2);
      const uy = (arrowTipY - arrowBaseY) / Math.sqrt((arrowTipX - arrowBaseX) ** 2 + (arrowTipY - arrowBaseY) ** 2);
      
      // Perpendicular vector (rotated 90°)
      const px = -uy;
      const py = ux;
      
      // Arrow head sizing
      const arrowSize = 8;
      
      // Arrow base corners
      const base1X = arrowBaseX + px * (arrowSize / 2);
      const base1Y = arrowBaseY + py * (arrowSize / 2);
      const base2X = arrowBaseX - px * (arrowSize / 2);
      const base2Y = arrowBaseY - py * (arrowSize / 2);
      
      // Create arrow head geometry
      const arrowGeo = new THREE.BufferGeometry();
      arrowGeo.setAttribute('position', new THREE.Float32BufferAttribute([
        arrowTipX, arrowTipY, z1,
        base1X, base1Y, z1,
        base2X, base2Y, z1
      ], 3));
      arrowGeo.setIndex([0, 1, 2]);
      
      const arrowMat = new THREE.MeshBasicMaterial({
        color: 0xb0c4b2,
        transparent: true,
        opacity: 0.50,
        side: THREE.DoubleSide
      });
      const arrow = new THREE.Mesh(arrowGeo, arrowMat);
      arrow.renderOrder = 1;
      window.treeGroup.add(arrow);
    }
  }

  // Invisible hit sprites for each internal node (renderOrder=4, below flowers at 12)
  window.treeData.nodeList.forEach(nd => {
    const c = document.createElement('canvas');
    c.width = c.height = 4;
    const mat = new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(c), transparent: true, opacity: 0.001, depthWrite: false
    });
    const sp = new THREE.Sprite(mat);
    sp.scale.set(nd.worldW, nd.worldH, 1);
    sp.position.set(nd.x, nd.y, -0.5);
    sp.renderOrder = 4;
    sp.userData = {type: 'treenode', name: nd.name};
    window.treeGroup.add(sp);
    nd.hitSprite = sp;
  });
};

window.ensureTree = function() {
  if (!window.treeData) {
    const raw = window.buildRawTrie();
    const rotated = window.rotateTrie(raw, 'Angiosperms');
    const pruned = window.pruneTrie(rotated);
    window.treeData = window.layoutTree(pruned);
    window.buildTreeGroup();
  }
};
