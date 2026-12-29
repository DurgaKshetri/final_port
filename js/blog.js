/* =========================================================================
   blog.js — renders only approved blog posts in the Blog section of index.html
   ========================================================================= */

let ALL_POSTS = [];
let activeCategory = 'All';
let lastFocus = null;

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

  grid.innerHTML = filtered.map(post => `
    <article class="edu-row">
      <p>${formatDate(post.date)}</p>
      <div>
        <h3>${post.title}</h3>
        <p class="muted">${post.category}</p>
        <p class="detail">${post.description}</p>
        <button class="text-link post-more" onclick="openPost(${post.id})">Read more</button>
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
    <h2>${post.title}</h2>
    <p class="muted">${formatDate(post.date)} · ${post.category}</p>
    <p class="post-content">${post.content}</p>
  `;
  overlay.classList.add('open');
  lastFocus = document.activeElement;
  overlay.querySelector('.modal-close').focus();
}

function closePost(){
  const overlay = document.getElementById('post-modal');
  if(!overlay || !overlay.classList.contains('open')) return;
  overlay.classList.remove('open');
  if(lastFocus) lastFocus.focus();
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
    if(e.target === overlay || e.target.closest('.modal-close')) closePost();
  });
  document.addEventListener('keydown', e => { if(e.key === 'Escape') closePost(); });
});
