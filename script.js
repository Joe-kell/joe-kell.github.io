/* A small, dependency-free theme and optional asset loader. */
(function () {
  'use strict';
  const root = document.documentElement;
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
  let preference = null;
  try { preference = localStorage.getItem('jk-theme'); } catch (_) {}
  if (preference !== 'light' && preference !== 'dark') preference = null;
  function applyTheme() {
    const theme = preference || (systemTheme.matches ? 'dark' : 'light');
    root.dataset.theme = theme;
    const button = document.querySelector('[data-theme-toggle]');
    if (button) {
      const action = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
      button.setAttribute('aria-label', action);
      button.setAttribute('title', action);
    }
  }
  applyTheme();
  function initialise() {
    const button = document.querySelector('[data-theme-toggle]');
    if (button) button.addEventListener('click', () => {
      preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('jk-theme', preference); } catch (_) {}
      applyTheme();
    });
    if (systemTheme.addEventListener) systemTheme.addEventListener('change', applyTheme);
    else if (systemTheme.addListener) systemTheme.addListener(applyTheme);
    applyTheme();
    document.querySelectorAll('[data-optional-image]').forEach(img => {
      const host = img.closest('[data-image-container]');
      const fallback = host && host.querySelector('[data-image-fallback]');
      const figure = host && host.closest('figure');
      const caption = figure && figure.querySelector('[data-image-caption]');
      const reveal = () => {
        if (fallback) fallback.hidden = true;
        img.hidden = false;
        if (host) host.classList.add('has-image');
        if (caption && caption.dataset.imageCaption) caption.textContent = caption.dataset.imageCaption;
      };
      img.addEventListener('load', reveal, {once:true});
      img.addEventListener('error', () => { img.hidden = true; }, {once:true});
      img.src = img.dataset.optionalImage;
      if (img.complete && img.naturalWidth > 0) reveal();
    });
    const print = document.querySelector('[data-print-cv]');
    if (print) print.addEventListener('click', () => window.print());
    // The PDF link is shown only if an approved PDF has actually been uploaded.
    const pdf = document.querySelector('[data-cv-pdf]');
    if (pdf && /^https?:$/.test(location.protocol)) {
      fetch(pdf.href, {method:'HEAD'}).then(response => {
        if (response.ok && /pdf/i.test(response.headers.get('content-type') || '')) pdf.hidden = false;
      }).catch(() => {});
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialise);
  else initialise();
})();
