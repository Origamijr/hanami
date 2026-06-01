/**
 * EXPORT MODULE
 * CSV export functionality
 */

window.exportCSV = function() {
  // Sync tier drag positions back to flower data
  if (window.curLayout === 'tier') {
    window.flowers.forEach((f, i) => {
      f.aesthetics = window.worldToScore(window.sprites[i].position.x).toFixed(2);
      f.sentiment = window.worldToScore(window.sprites[i].position.y).toFixed(2);
    });
  }
  
  const keys = Object.keys(window.flowers[0] || {});
  const rows = [keys.join(',')];
  
  window.flowers.forEach(f => {
    rows.push(keys.map(k => {
      const v = String(f[k] ?? '');
      return (v.includes(',') || v.includes('"') || v.includes('\n'))
        ? '"' + v.replace(/"/g, '""') + '"'
        : v;
    }).join(','));
  });
  
  const a = Object.assign(document.createElement('a'), {
    href: URL.createObjectURL(new Blob([rows.join('\n')], {type: 'text/csv'})),
    download: 'flowers.csv'
  });
  a.click();
};
