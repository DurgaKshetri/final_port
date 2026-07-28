/* =========================================================================
   projects.js — renders only approved projects on projects.html
   ========================================================================= */

let ALL_PROJECTS = [];
let activeProjectCategory = 'All';

function renderProjects() {
    const grid = document.getElementById('projects-grid');
    if (!grid) return;
    const query = (document.getElementById('project-search') ? .value || '').toLowerCase();

    const approved = ALL_PROJECTS.filter(p => p.status === 'approved');
    const filtered = approved.filter(p => {
        const matchesCategory = activeProjectCategory === 'All' || p.category === activeProjectCategory;
        const matchesQuery = p.title.toLowerCase().includes(query) || p.description.toLowerCase().includes(query);
        return matchesCategory && matchesQuery;
    });

    if (!filtered.length) {
        grid.innerHTML = `<div class="empty-state">No projects match that search. Try a different keyword or category.</div>`;
        return;
    }

    grid.innerHTML = filtered.map(p => `
    <article class="glass project-card reveal in">
      <div class="project-thumb"><img src="${p.image}" alt="${p.title}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&h=380&fit=crop'"></div>
      <div class="project-body">
        <div class="cat">${p.category}</div>
        <h3>${p.title}</h3>
        <p>${p.description}</p>
        <div class="tag-list">${p.tech.map(t => `<span class="tag">${t}</span>`).join('')}</div>
        <div class="project-actions mt-24">
          <button class="btn btn-outline btn-sm" onclick="openProject(${p.id})">Details</button>
          ${p.github ? `<a class="btn btn-ghost btn-sm" href="${p.github}" target="_blank" rel="noopener">GitHub</a>` : ''}
        </div>
      </div>
    </article>
  `).join('');
}

function renderProjectCategories(){
  const chipRow = document.getElementById('project-categories');
  if(!chipRow) return;
  const cats = ['All', ...new Set(ALL_PROJECTS.filter(p => p.status === 'approved').map(p => p.category))];
  chipRow.innerHTML = cats.map(c => `<button class="chip ${c === activeProjectCategory ? 'active' : ''}" data-cat="${c}">${c}</button>`).join('');
  chipRow.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => {
      activeProjectCategory = chip.dataset.cat;
      renderProjectCategories();
      renderProjects();
    });
  });
}

function openProject(id){
  const p = ALL_PROJECTS.find(x => x.id === id);
  if(!p) return;
  const overlay = document.getElementById('project-modal');
  overlay.querySelector('.modal-content').innerHTML = `
    <img src="${p.image}" alt="${p.title}" onerror="this.src='https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&h=450&fit=crop'">
    <div class="modal-content">
      <div class="cat">${p.category}</div>
      <h2 style="margin-bottom:14px;">${p.title}</h2>
      <p style="color:var(--text-muted);margin-bottom:18px;">${p.description}</p>
      <div class="tag-list" style="margin-bottom:22px;">${p.tech.map(t => `<span class="tag">${t}</span>`).join('')}</div>
      <div class="project-actions">
        ${p.github ? `<a class="btn btn-outline btn-sm" href="${p.github}" target="_blank" rel="noopener">View on GitHub</a>` : ''}
        ${p.demo ? `<a class="btn btn-primary btn-sm" href="${p.demo}" target="_blank" rel="noopener">${p.demo === 'index.html' ? 'View Portfolio' : 'Live demo'}</a>` : ''}
      </div>
    </div>
  `;
  overlay.classList.add('open');
}

document.addEventListener('DOMContentLoaded', async () => {
  const grid = document.getElementById('projects-grid');
  if(!grid) return;
  ALL_PROJECTS = await loadData('data/projects.json');
  renderProjectCategories();
  renderProjects();

  document.getElementById('project-search')?.addEventListener('input', renderProjects);

  const overlay = document.getElementById('project-modal');
  overlay?.addEventListener('click', (e) => {
    if(e.target === overlay || e.target.closest('.modal-close')) overlay.classList.remove('open');
  });
});