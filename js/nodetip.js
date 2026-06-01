/**
 * NODE TIP MODULE
 * Manages Wikipedia lookup and display for taxonomy nodes
 */

window.showNodeTip = function(name) {
  const tip = document.getElementById('nodetip');
  document.getElementById('nodetip-name').textContent = name;
  document.getElementById('nodetip-extract').textContent = 'Loading…';
  
  const nimg = document.getElementById('nodetip-img');
  nimg.style.display = 'none';
  
  const wurl = `https://en.wikipedia.org/wiki/${encodeURIComponent(name.replace(/ /g, '_'))}`;
  document.getElementById('nodetip-link').href = wurl;
  
  tip.style.display = 'block';
  
  fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(name)}`)
    .then(r => r.json())
    .then(d => {
      document.getElementById('nodetip-extract').textContent = 
        (d.extract || 'No summary available.').slice(0, 260) + 
        ((d.extract || '').length > 260 ? '…' : '');
      
      if (d.thumbnail && d.thumbnail.source) {
        nimg.src = d.thumbnail.source;
        nimg.style.display = 'block';
      }
    })
    .catch(() => {
      document.getElementById('nodetip-extract').textContent = 'Could not load summary.';
    });
};

window.closeNodeTip = function() {
  document.getElementById('nodetip').style.display = 'none';
};
