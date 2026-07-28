/* =========================================================================
   admin.js — dashboard behaviour
   IMPORTANT: this is a front-end-only demo. There is no backend, so:
   - Login is a client-side check (see login.html) — not secure, demo only.
   - All content edits happen in memory for the current page session.
   - "Export JSON" produces the updated file contents so the admin can
     paste them into data/blogs.json, data/projects.json, or
     data/certificates.json to actually publish changes. A real deployment
     would replace this with authenticated API calls to a server.
   ========================================================================= */

let STATE = { blogs: [], projects: [], certificates: [] };
let editingContext = null; // {type, id} or null when adding

/* ---------- Auth guard ---------- */
(function guard(){
  const params = new URLSearchParams(window.location.search);
  if(params.get('auth') !== '1'){
    window.location.href = 'login.html';
  }
})();

document.getElementById('logout-link')?.addEventListener('click', (e) => {
  // Nothing to clear (no storage used) — this simply returns to the login screen.
});

/* ---------- Load data ---------- */
async function loadAll(){
  const [blogs, projects, certificates] = await Promise.all([
    fetch('../data/blogs.json').then(r => r.json()).catch(() => []),
    fetch('../data/projects.json').then(r => r.json()).catch(() => []),
    fetch('../data/certificates.json').then(r => r.json()).catch(() => [])
  ]);
  STATE.blogs = blogs;
  STATE.projects = projects;
  STATE.certificates = certificates;
  renderAll();
}

function renderAll(){
  renderStats();
  renderBlogs();
  renderProjects();
  renderCertificates();
}

function renderStats(){
  document.getElementById('stat-blogs').textContent = STATE.blogs.length;
  document.getElementById('stat-projects').textContent = STATE.projects.length;
  document.getElementById('stat-certs').textContent = STATE.certificates.length;
  document.getElementById('stat-messages').textContent = '0';
  const pending = STATE.blogs.filter(b => b.status === 'pending').length
    + STATE.projects.filter(p => p.status === 'pending').length
    + STATE.certificates.filter(c => c.status === 'pending').length;
  document.getElementById('stat-pending').textContent = pending;
}

/* ---------- Sidebar panel switching ---------- */
function switchPanel(name){
  document.querySelectorAll('.admin-panel').forEach(p => p.classList.remove('active'));
  document.getElementById(`panel-${name}`)?.classList.add('active');
  document.querySelectorAll('.sidebar .nav-item').forEach(b => b.classList.toggle('active', b.dataset.panel === name));
}
document.querySelectorAll('.sidebar .nav-item[data-panel]').forEach(btn => {
  btn.addEventListener('click', () => switchPanel(btn.dataset.panel));
});

/* ---------- Badge helper ---------- */
function badge(status){
  return `<span class="status-badge ${status}">${status}</span>`;
}

/* ---------- Render tables ---------- */
function renderBlogs(){
  const tbody = document.getElementById('blogs-tbody');
  if(!STATE.blogs.length){
    tbody.innerHTML = `<tr><td colspan="5" style="color:var(--text-muted);">No blog posts yet.</td></tr>`;
    return;
  }
  tbody.innerHTML = STATE.blogs.map(b => `
    <tr>
      <td>${b.title}</td>
      <td>${b.category}</td>
      <td class="mono" style="font-size:.8rem;color:var(--text-muted);">${b.date}</td>
      <td>${badge(b.status)}</td>
      <td class="row-actions">
        ${b.status !== 'approved' ? `<button class="btn btn-sm btn-outline" onclick="setStatus('blogs',${b.id},'approved')">Approve</button>` : ''}
        ${b.status !== 'rejected' ? `<button class="btn btn-sm btn-ghost" onclick="setStatus('blogs',${b.id},'rejected')">Reject</button>` : ''}
        <button class="btn btn-sm btn-outline" onclick="editItem('blog',${b.id})">Edit</button>
        <button class="btn btn-sm btn-danger" onclick="deleteItem('blogs',${b.id})">Delete</button>
      </td>
    </tr>
  `).join('');
}

function renderProjects(){
  const tbody = document.getElementById('projects-tbody');
  if(!STATE.projects.length){
    tbody.innerHTML = `<tr><td colspan="4" style="color:var(--text-muted);">No projects yet.</td></tr>`;
    return;
  }
  tbody.innerHTML = STATE.projects.map(p => `
    <tr>
      <td>${p.title}</td>
      <td>${p.category}</td>
      <td>${badge(p.status)}</td>
      <td class="row-actions">
        ${p.status !== 'approved' ? `<button class="btn btn-sm btn-outline" onclick="setStatus('projects',${p.id},'approved')">Approve</button>` : ''}
        ${p.status !== 'rejected' ? `<button class="btn btn-sm btn-ghost" onclick="setStatus('projects',${p.id},'rejected')">Reject</button>` : ''}
        <button class="btn btn-sm btn-outline" onclick="editItem('project',${p.id})">Edit</button>
        <button class="btn btn-sm btn-danger" onclick="deleteItem('projects',${p.id})">Delete</button>
      </td>
    </tr>
  `).join('');
}

function renderCertificates(){
  const tbody = document.getElementById('certificates-tbody');
  if(!STATE.certificates.length){
    tbody.innerHTML = `<tr><td colspan="3" style="color:var(--text-muted);">No certificates yet.</td></tr>`;
    return;
  }
  tbody.innerHTML = STATE.certificates.map(c => `
    <tr>
      <td>${c.title}</td>
      <td>${badge(c.status)}</td>
      <td class="row-actions">
        ${c.status !== 'approved' ? `<button class="btn btn-sm btn-outline" onclick="setStatus('certificates',${c.id},'approved')">Approve</button>` : ''}
        ${c.status !== 'rejected' ? `<button class="btn btn-sm btn-ghost" onclick="setStatus('certificates',${c.id},'rejected')">Reject</button>` : ''}
        <button class="btn btn-sm btn-outline" onclick="editItem('certificate',${c.id})">Edit</button>
        <button class="btn btn-sm btn-danger" onclick="deleteItem('certificates',${c.id})">Delete</button>
      </td>
    </tr>
  `).join('');
}

/* ---------- Status / delete ---------- */
function setStatus(collection, id, status){
  const item = STATE[collection].find(x => x.id === id);
  if(item){ item.status = status; renderAll(); toast(`Marked "${item.title}" as ${status}`, 'success'); }
}
function deleteItem(collection, id){
  const item = STATE[collection].find(x => x.id === id);
  if(!item) return;
  if(!confirm(`Delete "${item.title}"? This can't be undone in this session.`)) return;
  STATE[collection] = STATE[collection].filter(x => x.id !== id);
  renderAll();
  toast('Item deleted', 'success');
}

/* ---------- Add / edit form ---------- */
const FORM_FIELDS = {
  blog: [
    {key:'title', label:'Title', type:'text'},
    {key:'category', label:'Category', type:'text'},
    {key:'date', label:'Date', type:'date'},
    {key:'image', label:'Image URL', type:'text'},
    {key:'description', label:'Short description', type:'textarea'},
    {key:'content', label:'Full content', type:'textarea'}
  ],
  project: [
    {key:'title', label:'Title', type:'text'},
    {key:'category', label:'Category', type:'text'},
    {key:'image', label:'Image URL', type:'text'},
    {key:'github', label:'GitHub URL', type:'text'},
    {key:'demo', label:'Live demo URL', type:'text'},
    {key:'tech', label:'Technologies (comma separated)', type:'text'},
    {key:'description', label:'Description', type:'textarea'}
  ],
  certificate: [
    {key:'title', label:'Title', type:'text'},
    {key:'image', label:'Image URL', type:'text'},
    {key:'url', label:'Certificate link', type:'text'}
  ]
};
const COLLECTION_MAP = {blog:'blogs', project:'projects', certificate:'certificates'};

function openForm(type, id = null){
  editingContext = {type, id};
  const item = id ? STATE[COLLECTION_MAP[type]].find(x => x.id === id) : null;
  document.getElementById('form-title').textContent = item ? `Edit ${type}` : `Add ${type}`;

  const fields = FORM_FIELDS[type];
  const form = document.getElementById('item-form');
  form.innerHTML = fields.map(f => {
    let value = item ? (item[f.key] ?? '') : '';
    if(f.key === 'tech' && Array.isArray(value)) value = value.join(', ');
    if(f.type === 'textarea'){
      return `<div class="field"><label>${f.label}</label><textarea data-key="${f.key}">${value}</textarea></div>`;
    }
    return `<div class="field"><label>${f.label}</label><input type="${f.type}" data-key="${f.key}" value="${value}"></div>`;
  }).join('') + `<button type="submit" class="btn btn-primary btn-block">${item ? 'Save changes' : 'Add item (as pending)'}</button>`;

  document.getElementById('form-modal').classList.add('open');
}

function closeForm(){
  document.getElementById('form-modal').classList.remove('open');
  editingContext = null;
}

function editItem(type, id){ openForm(type, id); }

document.getElementById('item-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const { type, id } = editingContext;
  const collection = COLLECTION_MAP[type];
  const inputs = e.target.querySelectorAll('[data-key]');
  const data = {};
  inputs.forEach(inp => {
    data[inp.dataset.key] = inp.value;
  });
  if(data.tech !== undefined) data.tech = data.tech.split(',').map(t => t.trim()).filter(Boolean);

  if(id){
    const item = STATE[collection].find(x => x.id === id);
    Object.assign(item, data);
    toast('Changes saved', 'success');
  } else {
    const nextId = STATE[collection].length ? Math.max(...STATE[collection].map(x => x.id)) + 1 : 1;
    STATE[collection].push({ id: nextId, status: 'pending', ...data });
    toast('Item added as pending — approve it to publish', 'success');
  }
  closeForm();
  renderAll();
});

document.getElementById('form-modal').addEventListener('click', (e) => {
  if(e.target.id === 'form-modal') closeForm();
});

/* ---------- Export ---------- */
function toggleExport(type){
  const collection = COLLECTION_MAP[type];
  const box = document.getElementById(`export-${type}`);
  const textarea = document.getElementById(`export-${type}-text`);
  const isHidden = box.style.display === 'none';
  box.style.display = isHidden ? 'block' : 'none';
  if(isHidden) textarea.value = JSON.stringify(STATE[collection], null, 2);
}
function copyExport(type){
  const textarea = document.getElementById(`export-${type}-text`);
  textarea.select();
  navigator.clipboard?.writeText(textarea.value).then(() => toast('Copied to clipboard', 'success'))
    .catch(() => toast('Select the text and copy manually', 'error'));
}

document.addEventListener('DOMContentLoaded', loadAll);
