/* =========================================================================
   blog.js — renders only approved blog posts on blog.html
   ========================================================================= */

let ALL_POSTS = [];
let activeCategory = 'All';

function formatDate(iso){
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', {year:'numeric', month:'short', day:'numeric'});
}

function renderPosts(){
  const grid = document.getElementById('blog-grid');
  if(!grid) return;
  const query = (document.getElementById('blog-search')?.value || '').toLowerCase();

  const approved = ALL_POSTS.filter(p => p.status === 'approved');
  const filtered = approved.filter(p => {
    const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
    const matchesQuery = p.title.toLowerCase().includes(query) || p.description.toLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  });

  if(!filtered.length){
    grid.innerHTML = `<div class="empty-state">No posts match your search yet — try a different keyword or category.</div>`;
    return;
  }

  grid.innerHTML = filtered.map(post => `
    <article class="glass blog-card reveal in">
      <div class="blog-thumb"><img src="${post.image}" alt="${post.title}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&h=340&fit=crop'"></div>
      <div class="project-body">
        <div class="blog-meta"><span>${formatDate(post.date)}</span><span>·</span><span>${post.category}</span></div>
        <h3>${post.title}</h3>
        <p>${post.description}</p>
        <button class="btn btn-outline btn-sm" onclick="openPost(${post.id})">Read more</button>
      </div>
    </article>
  `).join('');
}

function renderCategories(){
  const chipRow = document.getElementById('blog-categories');
  if(!chipRow) return;
  const cats = ['All', ...new Set(ALL_POSTS.filter(p => p.status === 'approved').map(p => p.category))];
  chipRow.innerHTML = cats.map(c => `<button class="chip ${c === activeCategory ? 'active' : ''}" data-cat="${c}">${c}</button>`).join('');
  chipRow.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => {
      activeCategory = chip.dataset.cat;
      renderCategories();
      renderPosts();
    });
  });
}

function openPost(id){
  const post = ALL_POSTS.find(p => p.id === id);
  if(!post) return;
  const overlay = document.getElementById('post-modal');
  overlay.querySelector('.modal-content').innerHTML = `
    <img src="${post.image}" alt="${post.title}" onerror="this.src='https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=450&fit=crop'">
    <div class="modal-content">
      <div class="blog-meta"><span>${formatDate(post.date)}</span><span>·</span><span>${post.category}</span></div>
      <h2 style="margin-bottom:16px;">${post.title}</h2>
      <p style="color:var(--text-muted);">${post.content}</p>
    </div>
  `;
  overlay.classList.add('open');
}

document.addEventListener('DOMContentLoaded', async () => {
  const grid = document.getElementById('blog-grid');
  if(!grid) return;
  ALL_POSTS = await loadData('data/blogs.json');
  renderCategories();
  renderPosts();

  document.getElementById('blog-search')?.addEventListener('input', renderPosts);

  const overlay = document.getElementById('post-modal');
  overlay?.addEventListener('click', (e) => {
    if(e.target === overlay || e.target.closest('.modal-close')) overlay.classList.remove('open');
  });
});
