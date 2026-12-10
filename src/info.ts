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
 * Contact form without a backend: composes a mailto: draft from the fields.
 * Nothing is submitted anywhere; the visitor's own mail client takes over.
 */
function initMailtoForms() {
  document.querySelectorAll<HTMLFormElement>('form[data-mailto]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();

      const email = form.dataset.email ?? '';
      const status = form.querySelector<HTMLElement>('[data-mailto-status]');
      if (!email) return;

      const data = new FormData(form);
      const name = String(data.get('name') ?? '').trim();
      const replyTo = String(data.get('email') ?? '').trim();
      const topic = String(data.get('topic') ?? 'Website enquiry').trim();
      const message = String(data.get('message') ?? '').trim();

      const subject = `[SnapMotion] ${topic}${name ? ` — ${name}` : ''}`;
      const body = [message, '', '—', name ? `From: ${name}` : '', replyTo ? `Reply to: ${replyTo}` : '']
        .filter(Boolean)
        .join('\n');

      const href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      if (status) {
        status.textContent = 'Opening your email app… If nothing happens, copy the address below.';
      }

      window.location.href = href;
    });
  });
}

function init() {
  currentYear();
  markActiveNav();
  initMailtoForms();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}

export {};
