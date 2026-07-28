/* =========================================================================
   certificates.js — renders only approved certificates on certificates.html
   ========================================================================= */
document.addEventListener('DOMContentLoaded', async () => {
  const grid = document.getElementById('cert-grid');
  if(!grid) return;
  const all = await loadData('data/certificates.json');
  const approved = all.filter(c => c.status === 'approved');

  if(!approved.length){
    grid.innerHTML = `<div class="empty-state">Certificates are being reviewed — check back soon.</div>`;
    return;
  }

  grid.innerHTML = approved.map(c => `
    <article class="glass cert-card reveal in">
      <div class="cert-thumb"><img src="${c.image}" alt="${c.title}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=500&h=380&fit=crop'"></div>
      <div class="cert-body">
        <h3>${c.title}</h3>
        <a class="btn btn-outline btn-sm" href="${c.url}" target="_blank" rel="noopener">View</a>
      </div>
    </article>
  `).join('');
});
