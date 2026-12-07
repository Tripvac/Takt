/* ТЕМА САЙТА. Загружается в <head> до CSS, чтобы при открытии не мигала светлая тема.
 * Палитры находятся в styles/tokens.css. Выбор light / dark / system хранится локально.
 */
(() => {
  'use strict';
  const storageKey = 'campus:theme';
  const root = document.documentElement;
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  let preference = 'light';

  try {
    const saved = localStorage.getItem(storageKey);
    if (['light', 'dark', 'system'].includes(saved)) preference = saved;
  } catch { /* Тема работает и при недоступном localStorage. */ }

  function apply() {
    const dark = preference === 'dark' || preference === 'system' && system.matches;
    root.dataset.theme = dark ? 'dark' : 'light';
    root.dataset.themePreference = preference;
    root.style.colorScheme = root.dataset.theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#16191e' : '#ffffff');
    document.querySelectorAll('[data-action="theme-toggle"]').forEach(button => {
      button.setAttribute('aria-label', dark ? 'Включить светлую тему' : 'Включить тёмную тему');
      button.setAttribute('aria-pressed', String(dark));
      button.title = dark ? 'Светлая тема' : 'Тёмная тема';
    });
    document.querySelectorAll('[data-theme-select]').forEach(select => { select.value = preference; });
  }

  function choose(value) {
    if (!['light', 'dark', 'system'].includes(value)) return;
    preference = value;
    try { localStorage.setItem(storageKey, value); } catch {}
    apply();
  }

  apply();
  document.addEventListener('DOMContentLoaded', apply);
  document.addEventListener('click', event => {
    if (event.target.closest('[data-action="theme-toggle"]')) choose(root.dataset.theme === 'dark' ? 'light' : 'dark');
  });
  document.addEventListener('change', event => {
    if (event.target.matches('[data-theme-select]')) choose(event.target.value);
  });
  system.addEventListener('change', () => { if (preference === 'system') apply(); });
  window.addEventListener('storage', event => {
    if (event.key !== storageKey) return;
    preference = ['light', 'dark', 'system'].includes(event.newValue) ? event.newValue : 'system';
    apply();
  });
})();
