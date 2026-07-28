/* =========================================================================
   main.js — shared behaviour for every public page
   Reusable, small, dependency-free functions. Comments explain intent.
   ========================================================================= */

/* ---------- Theme (dark/light) ----------
   Persisted with localStorage so a returning visitor keeps their choice.
   This is a real, hosted static site (not a Claude.ai artifact preview),
   so standard browser storage is the correct tool here. */
(function initTheme(){
  const saved = localStorage.getItem('dbk-theme');
  const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
  const theme = saved || (prefersLight ? 'light' : 'dark');
  document.documentElement.setAttribute('data-theme', theme);
})();

function toggleTheme(){
  const root = document.documentElement;
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  localStorage.setItem('dbk-theme', next);
}

/* ---------- Loader ---------- */
window.addEventListener('load', () => {
  const loader = document.getElementById('loader');
  if(!loader) return;
  setTimeout(() => loader.classList.add('hidden'), 350);
});

/* ---------- Mobile nav ---------- */
function initNav(){
  const burger = document.getElementById('nav-burger');
  const links = document.getElementById('nav-links');
  if(burger && links){
    burger.addEventListener('click', () => {
      burger.classList.toggle('open');
      links.classList.toggle('open');
    });
    links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      burger.classList.remove('open');
      links.classList.remove('open');
    }));
  }

  const nav = document.getElementById('navbar');
  const onScroll = () => {
    if(!nav) return;
    nav.classList.toggle('scrolled', window.scrollY > 30);
    const btt = document.getElementById('back-to-top');
    if(btt) btt.classList.toggle('show', window.scrollY > 500);
  };
  window.addEventListener('scroll', onScroll);
  onScroll();

  // highlight current page link
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    if(a.getAttribute('href') === path) a.classList.add('active');
  });
}

/* ---------- Back to top ---------- */
function initBackToTop(){
  const btt = document.getElementById('back-to-top');
  if(!btt) return;
  btt.addEventListener('click', () => window.scrollTo({top:0, behavior:'smooth'}));
}

/* ---------- Typing animation (hero) ---------- */
function initTyping(){
  const el = document.getElementById('typing-target');
  if(!el) return;
  const roles = JSON.parse(el.dataset.roles || '[]');
  let roleIndex = 0, charIndex = 0, deleting = false;

  function tick(){
    const current = roles[roleIndex];
    if(!deleting){
      charIndex++;
      el.textContent = current.slice(0, charIndex);
      if(charIndex === current.length){
        deleting = true;
        setTimeout(tick, 1400);
        return;
      }
    } else {
      charIndex--;
      el.textContent = current.slice(0, charIndex);
      if(charIndex === 0){
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
      }
    }
    setTimeout(tick, deleting ? 40 : 70);
  }
  tick();
}

/* ---------- Scroll reveal ---------- */
function initReveal(){
  const targets = document.querySelectorAll('.reveal, .reveal-stagger');
  if(!targets.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, {threshold:0.15});
  targets.forEach(t => io.observe(t));
}

/* ---------- Animated skill bars ---------- */
function initSkillBars(){
  const bars = document.querySelectorAll('.skill-fill');
  if(!bars.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        const el = entry.target;
        el.style.width = el.dataset.value + '%';
        io.unobserve(el);
      }
    });
  }, {threshold:0.3});
  bars.forEach(b => io.observe(b));
}

/* ---------- Animated counters ---------- */
function initCounters(){
  const counters = document.querySelectorAll('.stat .num[data-count]');
  if(!counters.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.count, 10);
      const duration = 1200;
      const start = performance.now();
      function step(now){
        const p = Math.min((now - start) / duration, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
        if(p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
      io.unobserve(el);
    });
  }, {threshold:0.5});
  counters.forEach(c => io.observe(c));
}

/* ---------- Toast notifications ---------- */
function toast(message, type = 'success'){
  let stack = document.getElementById('toast-stack');
  if(!stack){
    stack = document.createElement('div');
    stack.id = 'toast-stack';
    document.body.appendChild(stack);
  }
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<span class="dot"></span><span>${message}</span>`;
  stack.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 350);
  }, 3200);
}

/* ---------- Contact form (demo — no backend wired up) ---------- */
function initContactForm(){
  const form = document.getElementById('contact-form');
  if(!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    toast('Message sent — thanks for reaching out!', 'success');
    form.reset();
  });
}

/* ---------- Helper: fetch JSON data file ---------- */
async function loadData(path){
  try{
    const res = await fetch(path);
    if(!res.ok) throw new Error('Network response was not ok');
    return await res.json();
  }catch(err){
    console.error('Could not load', path, err);
    return [];
  }
}

/* ---------- Boot ---------- */
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initBackToTop();
  initTyping();
  initReveal();
  initSkillBars();
  initCounters();
  initContactForm();
});
