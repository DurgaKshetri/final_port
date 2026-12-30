(() => {
  const storageKey = 'portfolio-theme';
  const systemTheme = window.matchMedia('(prefers-color-scheme: light)');

  function getTheme() {
    const saved = localStorage.getItem(storageKey);
    return saved === 'light' || saved === 'dark'
      ? saved
      : (systemTheme.matches ? 'light' : 'dark');
  }

  function applyTheme(theme, persist = false) {
    document.documentElement.setAttribute('data-theme', theme);
    if (persist) localStorage.setItem(storageKey, theme);

    const toggle = document.querySelector('.theme-toggle');
    if (!toggle) return;

    const isLight = theme === 'light';
    toggle.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
    toggle.setAttribute('title', isLight ? 'Switch to dark mode' : 'Switch to light mode');
    toggle.setAttribute('aria-pressed', isLight ? 'true' : 'false');
    toggle.innerHTML = isLight
      ? '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"/></svg>'
      : '<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42"/></svg>';
  }

  applyTheme(getTheme());

  window.addEventListener('DOMContentLoaded', () => {
    const navRight = document.querySelector('#navbar .nav-right');
    if (!navRight) return;

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'theme-toggle';
    toggle.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next, true);
    });
    navRight.prepend(toggle);

    applyTheme(getTheme());

    systemTheme.addEventListener?.('change', event => {
      if (!localStorage.getItem(storageKey)) {
        applyTheme(event.matches ? 'light' : 'dark');
      }
    });
  });
})();
