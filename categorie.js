// Category pages (php/categorie-page.php).
// Reading aids (always on):
//   - sticky sommaire: the part on screen is highlighted, a bar shows how far the page has been read;
//   - keys: ← → previous / next category, 1–4 go to a part of the page;
//   - "↑" button once the page has been scrolled.
// Animations (off with reduced motion or in an old browser, everything is then shown at once):
//   - the hero ([data-anim]) comes in step by step; blocks and cards (.cat-reveal) rise in when they reach
//     the screen; the figures count up; a link to a card glides to it and lights it up.
// Loaded in the <head>: the animation class is set before the first paint, so nothing flashes.
(() => {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animate = !reduce && 'IntersectionObserver' in window;
  if (animate) {
    root.classList.add('cat-js');
    // safety: whatever happens, the content is never left hidden
    setTimeout(() => root.classList.add('cat-ready', 'cat-all'), 4000);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const nav = document.querySelector('body > nav');
    const subnav = document.querySelector('.cat-subnav');
    const setOffsets = () => {
      root.style.setProperty('--nav-h', `${nav?.offsetHeight || 0}px`);
      root.style.setProperty('--subnav-h', `${subnav?.offsetHeight || 0}px`);
    };
    setOffsets();
    window.addEventListener('resize', setOffsets, { passive: true });

    // ---------- animations ----------
    const reveal = el => el?.classList.add('is-visible');
    if (animate) {
      document.querySelectorAll('[data-anim]').forEach((el, i) => el.style.setProperty('--a', i));
      requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('cat-ready')));
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          reveal(entry.target);
          observer.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
      document.querySelectorAll('.cat-reveal').forEach(el => observer.observe(el));
      document.querySelectorAll('[data-count]').forEach(el => {
        const target = Number(el.dataset.count) || 0;
        const start = performance.now() + 250;
        const step = now => {
          const t = Math.min(1, Math.max(0, (now - start) / 700));
          el.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
          if (t < 1) requestAnimationFrame(step);
        };
        el.textContent = '0';
        requestAnimationFrame(step);
      });
    }

    // ---------- going to a part or a card: below the two sticky bars, shown at once, card lit up ----------
    const goTo = (target, hash) => {
      if (!target) return;
      reveal(target);
      target.querySelectorAll('.cat-reveal').forEach(reveal);
      const offset = (nav?.offsetHeight || 0) + (subnav?.offsetHeight || 0) + 12;
      window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - offset, behavior: reduce ? 'auto' : 'smooth' });
      history.replaceState(null, '', hash);
      if (target.classList.contains('cat-card')) {
        target.classList.remove('is-target');
        void target.offsetWidth;
        target.classList.add('is-target');
      }
    };
    document.addEventListener('click', event => {
      const link = event.target.closest('a[href^="#cat-"], a[href^="#art-"]');
      if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const target = document.getElementById(link.getAttribute('href').slice(1));
      if (!target) return;
      event.preventDefault();
      goTo(target, link.getAttribute('href'));
    });
    if (/^#(cat|art)-/.test(location.hash)) setTimeout(() => goTo(document.getElementById(location.hash.slice(1)), location.hash), 300);

    // ---------- sticky sommaire: active part and reading progress ----------
    const links = [...document.querySelectorAll('.cat-subnav a[href^="#cat-"]')];
    const parts = links.map(a => document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
    const bar = document.querySelector('.cat-subnav-progress span');
    const topButton = document.querySelector('.cat-top-btn');
    let ticking = false;
    const update = () => {
      ticking = false;
      const line = (nav?.offsetHeight || 0) + (subnav?.offsetHeight || 0) + window.innerHeight * 0.25;
      let active = -1;
      parts.forEach((part, i) => { if (part.getBoundingClientRect().top <= line) active = i; });
      links.forEach((a, i) => {
        if (i === active) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
      subnav?.classList.toggle('is-stuck', subnav.getBoundingClientRect().top <= (nav?.offsetHeight || 0) + 1);
      topButton?.classList.toggle('is-shown', window.scrollY > window.innerHeight * 0.8);
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();

    // ---------- keys: ← → category, 1–4 part ----------
    document.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
      if (event.target.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (document.querySelector('dialog[open]') || root.classList.contains('menu-open')) return;
      if (event.key === 'ArrowLeft' && document.body.dataset.prev) location.href = document.body.dataset.prev;
      else if (event.key === 'ArrowRight' && document.body.dataset.next) location.href = document.body.dataset.next;
      else {
        const digit = /^(?:Digit|Numpad)([1-9])$/.exec(event.code);
        const link = digit && links[Number(digit[1]) - 1];
        if (!link) return;
        event.preventDefault();
        goTo(document.getElementById(link.getAttribute('href').slice(1)), link.getAttribute('href'));
      }
    });
  });
})();
