/**
 * MAIN MODULE
 * CSV loading and application initialization
 */

window.initializeApp = function() {
  // Build tier layout structures
  window.buildTierGrid();
  window.buildTierTicks();
  
  // Initialize events
  window.initializeEvents();
  
  // Load flowers from CSV
  Papa.parse('flowers.csv', {
    download: true,
    header: true,
    skipEmptyLines: true,
    complete({data}) {
      window.flowers = data.map(r => ({
        ...r,
        meaning_x: parseFloat(r.meaning_x) || ((Math.random() - 0.5) * 400),
        meaning_y: parseFloat(r.meaning_y) || ((Math.random() - 0.5) * 400),
        // Use scoreVal() not ||5 to avoid operator precedence bug (5||5-5 = 5, not 0)
        aesthetics: window.scoreVal(r.aesthetics),
        sentiment: window.scoreVal(r.sentiment),
      }));
      
      const orders = [...new Set(window.flowers.map(f => f.taxonomy_order || 'Unknown'))];
      window.orderColors = window.buildOrderColors(orders);
      
      window.createFlowerSprites();
      window.computeClusters();
      window.setLayout('taxonomy');
      window.animate();
      
      document.getElementById('badge').textContent = `${window.flowers.length} flowers`;
    },
    error() {
      document.getElementById('badge').textContent = 'flowers.csv not found — run create_ui_data.py then: python -m http.server 8080';
    }
  });
};

// Start the app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', window.initializeApp);
} else {
  window.initializeApp();
}
