// ── Theme toggle (light / dark) ──────────────────────────────
const themeToggleBtn = document.getElementById('theme-toggle');

if (themeToggleBtn) {
  themeToggleBtn.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('theme', 'light');
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('theme', 'dark');
    }
  });
}

// ── Navigation ────────────────────────────────────────────────
const navLinks = document.querySelectorAll('.nav-links a');
const pages    = document.querySelectorAll('.page');

// target can be a page id ("cv") or the id of anything inside a page ("pub-wcnps26").
// For the latter, the page that contains it opens and the entry is scrolled into view.
function navigate(target) {
  const el   = document.getElementById(target);
  const page = el ? (el.classList.contains('page') ? el : el.closest('.page')) : null;
  const pageId = page ? page.id : 'home';

  // Drop any leftover highlight, otherwise it replays whenever its page is shown again
  document.querySelectorAll('.is-target').forEach(n => n.classList.remove('is-target'));

  pages.forEach(p => p.classList.toggle('active', p.id === pageId));
  navLinks.forEach(a => a.classList.toggle('active', a.dataset.page === pageId));
  history.replaceState(null, '', '#' + (page ? target : pageId));

  // Close the mobile nav menu (if open) whenever navigation happens
  const navToggle = document.getElementById('nav-toggle');
  if (navToggle) navToggle.checked = false;

  if (el && el !== page) {
    // If a filter is hiding the entry, reset that section to "All" first
    if (el.style.display === 'none') {
      const list = el.closest('.pub-list');
      const all  = list && list.previousElementSibling?.querySelector('[data-filter="all"]');
      if (all) all.click();
    }
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    void el.offsetWidth;            // restart the highlight animation
    el.classList.add('is-target');
    // One flash only: remove the class once it has played
    el.addEventListener('animationend', () => el.classList.remove('is-target'), { once: true });
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

// Any in-page link (nav, or "#pub-…" links in the text) goes through navigate().
// Plain "#" placeholders are left alone; external links behave normally.
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute('href').slice(1);
  if (!id || !document.getElementById(id)) return;
  e.preventDefault();
  navigate(id);
});

// Load from URL hash on first visit
const hash = location.hash.replace('#', '');
navigate(hash && document.getElementById(hash) ? hash : 'home');

// ── Publication filters ────────────────────────────────────────
// Each .pub-filters bar only controls the .pub-list right after it,
// so the Publications and Projects/Theses sections filter independently.
document.querySelectorAll('.pub-filters').forEach(bar => {
  const list = bar.nextElementSibling;
  if (!list || !list.classList.contains('pub-list')) return;
  const btns  = bar.querySelectorAll('.filter-btn');
  const items = list.querySelectorAll('.pub-item');
  const empty = list.querySelector('.pub-empty');

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.filter;
      let shown = 0;
      items.forEach(item => {
        const match = f === 'all' || item.dataset.type === f;
        item.style.display = match ? '' : 'none';
        if (match) shown++;
      });
      if (empty) {
        // "No journals yet", "No theses yet", ... named after the selected button
        const label = f === 'all' ? 'entries' : btn.textContent.trim().toLowerCase();
        empty.textContent = `No ${label} yet`;
        empty.hidden = shown > 0;
      }
    });
  });
});

// ── Other cards (accordion) ───────────────────────────────────
function toggleCard(card) {
  card.classList.toggle('open');
}