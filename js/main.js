/* =========================================================================
   main.js — shared behaviour for every public page
   Reusable, small, dependency-free functions. Comments explain intent.
   ========================================================================= */

/* ---------- Mobile nav ---------- */
function initNav(){
  const burger = document.getElementById('nav-burger');
  const links = document.getElementById('nav-links');
  if(burger && links){
    burger.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      burger.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open);
    });
    links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      burger.classList.remove('open');
      links.classList.remove('open');
      burger.setAttribute('aria-expanded', false);
    }));
  }

  // underline the menu link for the section on screen (home page),
  // or for the page itself (about.html -> About)
  const menu = [...document.querySelectorAll('.nav-links a')];
  const sections = menu.map(a => document.getElementById(a.hash.slice(1)));
  const page = location.pathname.split('/').pop().replace('.html', '');
  const setActive = id => menu.forEach(a => a.classList.toggle('active', a.hash === '#' + id));

  const onScroll = () => {
    const btt = document.getElementById('back-to-top');
    if(btt) btt.classList.toggle('show', window.scrollY > 500);
    if(!sections[0]) return setActive(page);
    document.getElementById('navbar').classList.toggle('over-home', window.scrollY < 10);
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    const line = window.innerHeight * 0.35;
    const passed = sections.filter(s => s.getBoundingClientRect().top <= line);
    setActive((atEnd ? sections[sections.length - 1] : passed[passed.length - 1] || sections[0]).id);
  };
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();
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
  const targets = new Set(document.querySelectorAll(
    '.reveal, .reveal-stagger, .hero-grid, .hero-cta, .section > .wrap > h2, .page-head .wrap > *, .page-body .wrap > :not(.project)'
  ));
  targets.forEach(target => target.classList.add('reveal'));
  if(!targets.size) return;

  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  if(!('IntersectionObserver' in window) || motionPreference.matches){
    targets.forEach(target => target.classList.add('in'));
    return;
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, {threshold:0.1, rootMargin:'0px 0px -40px 0px'});
  const observe = target => {
    if(!target.classList.contains('in')) io.observe(target);
  };
  targets.forEach(observe);

  document.querySelectorAll('#blog-grid, #projects-grid, #cert-grid').forEach(grid => {
    const observeItems = () => [...grid.children].forEach(item => {
      item.classList.add('reveal');
      observe(item);
    });
    new MutationObserver(observeItems).observe(grid, {childList:true});
    observeItems();
  });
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
