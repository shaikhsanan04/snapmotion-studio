import './index.css';

// Shared behaviour for the static content pages (about, contact, legal, 404).
// Keep this bundle tiny: no React, just progressive enhancements.

function currentYear() {
  document.querySelectorAll<HTMLElement>('[data-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
}

function markActiveNav() {
  const path = (window.location.pathname.replace(/\/+$/, '') || '/').toLowerCase();
  const key = path.startsWith('/about')
    ? 'about'
    : path.startsWith('/contact')
      ? 'contact'
      : path === '/' || path === '/index.html'
        ? 'studio'
        : '';

  if (!key) return;

  document.querySelectorAll<HTMLAnchorElement>(`a[data-nav="${key}"]`).forEach((link) => {
    link.setAttribute('aria-current', 'page');
    link.className =
      'rounded-field bg-hairline-soft px-2.5 py-1.5 text-[12px] font-medium text-ink';
  });

  document.querySelectorAll<HTMLAnchorElement>(`a[data-nav-mobile="${key}"]`).forEach((link) => {
    link.setAttribute('aria-current', 'page');
    link.classList.add('bg-hairline-soft', 'text-ink');
  });
}

/**
 * Contact page: the email address is a plain mailto link, so there is no form
 * handler and nothing to submit.
 */
function init() {
  currentYear();
  markActiveNav();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}

export {};
