// Theme toggle (persisted) and project card flips. The initial theme is set by an inline script in <head>.
(() => {
  const root = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  const toggle = document.querySelector('.theme-toggle');
  const navToggle = document.querySelector('.nav-menu-toggle');
  const navLinks = document.querySelector('.nav-links');
  const navBackdrop = document.querySelector('.nav-backdrop');

  if (navToggle && navLinks && navBackdrop) {
    const mobileMenuQuery = window.matchMedia('(max-width: 599.98px)');
    const isMenuOpen = () => navToggle.getAttribute('aria-expanded') === 'true';
    const setMenuOpen = (open, restoreFocus = false) => {
      const shouldOpen = open && mobileMenuQuery.matches;
      navToggle.setAttribute('aria-expanded', String(shouldOpen));
      navToggle.setAttribute('aria-label', shouldOpen ? 'Close navigation' : 'Open navigation');
      navLinks.classList.toggle('is-open', shouldOpen);
      navLinks.inert = mobileMenuQuery.matches && !shouldOpen;
      navLinks.setAttribute('aria-hidden', String(mobileMenuQuery.matches && !shouldOpen));
      navBackdrop.classList.toggle('is-open', shouldOpen);
      navBackdrop.inert = !shouldOpen;
      navBackdrop.setAttribute('aria-hidden', String(!shouldOpen));
      root.classList.toggle('nav-menu-open', shouldOpen);
      if (shouldOpen) {
        const activeLink = navLinks.querySelector('a[aria-current="page"]') || navLinks.querySelector('a');
        activeLink.focus();
      } else if (restoreFocus) navToggle.focus();
    };

    navToggle.addEventListener('click', () => setMenuOpen(!isMenuOpen()));
    navBackdrop.addEventListener('click', () => setMenuOpen(false, true));
    navLinks.addEventListener('click', (event) => {
      if (event.target.closest('a')) setMenuOpen(false);
    });
    document.addEventListener('keydown', (event) => {
      if (!isMenuOpen()) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        setMenuOpen(false, true);
        return;
      }
      if (event.key === 'Tab') {
        const focusable = [navToggle, ...navLinks.querySelectorAll('a')];
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
    mobileMenuQuery.addEventListener('change', () => setMenuOpen(false));
    setMenuOpen(false);
  }

  const sync = () => {
    const light = root.classList.contains('light');
    if (toggle) {
      toggle.setAttribute('aria-pressed', String(light));
      toggle.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
    }
    if (meta) meta.setAttribute('content', light ? '#eceef2' : '#0d0e12');
  };

  toggle?.addEventListener('click', () => {
    const light = root.classList.toggle('light');
    try { localStorage.setItem('theme', light ? 'light' : 'dark'); } catch { /* storage unavailable */ }
    sync();
  });
  sync();

  document.querySelectorAll('.flip').forEach((card) => {
    const front = card.querySelector('.flip-front');
    const back = card.querySelector('.flip-back');
    const openBtn = front.querySelector('.flip-btn');
    const closeBtn = back.querySelector('.flip-btn');
    back.inert = true;

    const flip = (show, moveFocus = true) => {
      card.classList.toggle('is-flipped', show);
      front.inert = show;
      back.inert = !show;
      openBtn.setAttribute('aria-expanded', String(show));
      if (moveFocus) (show ? closeBtn : openBtn).focus({ preventScroll: true });
      else (show ? openBtn : closeBtn).blur();
    };

    openBtn.addEventListener('click', (e) => { e.stopPropagation(); flip(true, e.detail === 0); });
    closeBtn.addEventListener('click', (e) => flip(false, e.detail === 0));
    front.addEventListener('click', (e) => flip(true, e.detail === 0));
    back.addEventListener('click', (e) => { if (!e.target.closest('a, button')) flip(false, e.detail === 0); });
    card.addEventListener('keydown', (e) => { if (e.key === 'Escape' && card.classList.contains('is-flipped')) flip(false); });
  });
  document.querySelectorAll('.timeline').forEach((timeline) => {
    const lastLogo = () => [...timeline.lastElementChild.querySelectorAll('.tl-logo')].find((el) => el.offsetParent);
    const setTraceHeight = () => {
      const logo = lastLogo();
      if (logo) timeline.style.setProperty('--tl-h', `${logo.getBoundingClientRect().bottom - timeline.getBoundingClientRect().top}px`);
    };
    setTraceHeight();
    if ('ResizeObserver' in window) new ResizeObserver(setTraceHeight).observe(timeline);
    window.addEventListener('resize', setTraceHeight);

    if (!('IntersectionObserver' in window)) {
      timeline.classList.add('is-traced');
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      timeline.classList.toggle('is-traced', entries.some((entry) => entry.isIntersecting));
    }, { threshold: 0.1 });
    observer.observe(timeline);
  });
})();
