/* ==========================================================================
   MANUEL BUSSU — Portfolio Interactions
   - IT / EN Bilingual Switcher
   - Sticky Header & Scroll-Spy Navigation
   - Mobile Drawer Menu
   - Scroll Ink-Reveal Animations
   - Interactive Project Screenshot Switchers (InariGo & Itinera)
   - Photography RAW ↔ EDIT Comparison Sliders & Expandable Gallery
   - Accessible Lightbox (Screenshots & RAW/EDIT Comparisons)
   ========================================================================== */

(() => {
  'use strict';

  let currentLang = 'it';

  /* ---------- 0. Theme Toggle (Light Washi / Dark Yoru Sumi-e) ---------- */
  const themeButtons = document.querySelectorAll('[data-theme-toggle]');

  function isDarkTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark';
  }

  function syncThemeButtons() {
    const dark = isDarkTheme();
    const label = dark
      ? (currentLang === 'it' ? 'Passa alla modalità chiara' : 'Switch to light mode')
      : (currentLang === 'it' ? 'Passa alla modalità scura' : 'Switch to dark mode');

    themeButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(dark));
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', label);
    });
  }

  function setTheme(theme) {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    try {
      localStorage.setItem('mb-theme', theme);
    } catch (_) {}
    syncThemeButtons();
  }

  themeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      setTheme(isDarkTheme() ? 'light' : 'dark');
    });
  });

  syncThemeButtons();

  /* ---------- 1. Bilingual IT / EN Switcher ---------- */
  const langButtons = document.querySelectorAll('.lang-switch button');
  const i18nNodes = document.querySelectorAll('[data-i18n-it][data-i18n-en]');
  const toggleGalleryBtn = document.getElementById('toggleGalleryBtn');

  function updateGalleryButtonLabel() {
    if (!toggleGalleryBtn) return;
    const expanded = toggleGalleryBtn.dataset.expanded === 'true';
    const key = expanded
      ? (currentLang === 'it' ? 'lessIt' : 'lessEn')
      : (currentLang === 'it' ? 'moreIt' : 'moreEn');
    toggleGalleryBtn.textContent = toggleGalleryBtn.dataset[key] || toggleGalleryBtn.textContent;
  }

  function applyLanguage(lang) {
    currentLang = lang;
    document.documentElement.lang = lang;

    langButtons.forEach((btn) => {
      const active = btn.dataset.lang === lang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    i18nNodes.forEach((el) => {
      const value = lang === 'it' ? el.dataset.i18nIt : el.dataset.i18nEn;
      if (value !== undefined) {
        el.innerHTML = value;
      }
    });

    // Update active project screenshot captions
    document.querySelectorAll('[data-project-gallery]').forEach((gallery) => {
      const activeTab = gallery.querySelector('.screen-tab.is-active');
      const caption = gallery.querySelector('.screen-caption');
      if (activeTab && caption) {
        caption.textContent = lang === 'it' ? activeTab.dataset.capIt : activeTab.dataset.capEn;
      }
    });

    updateGalleryButtonLabel();
    syncThemeButtons();
  }

  langButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.lang && btn.dataset.lang !== currentLang) {
        applyLanguage(btn.dataset.lang);
      }
    });
  });

  /* ---------- 2. Sticky Header & Scroll-Spy ---------- */
  const header = document.getElementById('siteHeader');
  const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
  const trackedSections = Array.from(navLinks)
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  function onScroll() {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 28);

    // Highlight active section
    let currentId = '';
    const offset = window.innerHeight * 0.32;
    for (const sec of trackedSections) {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= offset && rect.bottom > 100) {
        currentId = sec.id;
      }
    }

    navLinks.forEach((link) => {
      const isActive = link.getAttribute('href') === `#${currentId}`;
      link.classList.toggle('is-active', isActive);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 3. Mobile Drawer Menu ---------- */
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');

  function setDrawerOpen(open) {
    menuToggle.classList.toggle('is-open', open);
    mobileDrawer.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  menuToggle.addEventListener('click', () => {
    const isOpen = mobileDrawer.classList.contains('is-open');
    setDrawerOpen(!isOpen);
  });

  mobileDrawer.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => setDrawerOpen(false));
  });

  /* ---------- 4. Scroll Ink-Reveal Observer ---------- */
  const revealEls = document.querySelectorAll('.reveal');

  function revealInViewport() {
    const vh = window.innerHeight || 900;
    revealEls.forEach((el) => {
      if (el.classList.contains('is-visible')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < vh + 60) {
        el.classList.add('is-visible');
      }
    });
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '60px 0px 60px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
    revealInViewport();
    window.addEventListener('scroll', revealInViewport, { passive: true });
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- 5. Project Screenshot Switchers ---------- */
  document.querySelectorAll('[data-project-gallery]').forEach((gallery) => {
    const frame = gallery.querySelector('.device-frame');
    const img = frame.querySelector('img');
    const caption = gallery.querySelector('.screen-caption');
    const tabs = gallery.querySelectorAll('.screen-tab');

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        tabs.forEach((t) => {
          t.classList.remove('is-active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('is-active');
        tab.setAttribute('aria-selected', 'true');

        // Smooth fade swap
        img.style.opacity = '0.2';
        const nextSrc = tab.dataset.src;
        const nextMode = tab.dataset.mode || 'phone';
        const nextAlt = tab.dataset.alt || '';

        frame.classList.toggle('device-frame--tablet', nextMode === 'tablet');
        frame.classList.toggle('device-frame--phone', nextMode !== 'tablet');

        const loader = new Image();
        loader.onload = () => {
          img.src = nextSrc;
          img.alt = nextAlt;
          img.style.opacity = '1';
        };
        loader.onerror = () => {
          img.src = nextSrc;
          img.style.opacity = '1';
        };
        loader.src = nextSrc;

        if (caption) {
          caption.textContent = currentLang === 'it' ? tab.dataset.capIt : tab.dataset.capEn;
        }
      });
    });

    // Click device frame to zoom in Lightbox
    frame.addEventListener('click', () => {
      openImageLightbox(img.src, img.alt, caption ? caption.textContent : '');
    });
  });

  /* ---------- 6. Photography RAW ↔ EDIT Comparison Sliders ---------- */
  function initCompare(el) {
    const after = el.querySelector('.after');
    const handle = el.querySelector('.handle');
    if (!after || !handle) return;

    let dragging = false;
    let pct = Number(el.dataset.position || 50);

    function apply() {
      after.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
      handle.style.left = `${pct}%`;
      el.dataset.position = String(pct);
    }

    function updateFromClientX(clientX) {
      const rect = el.getBoundingClientRect();
      pct = ((clientX - rect.left) / rect.width) * 100;
      pct = Math.max(0, Math.min(100, pct));
      apply();
    }

    handle.addEventListener('pointerdown', (e) => {
      dragging = true;
      handle.setPointerCapture(e.pointerId);
      handle.focus();
      e.preventDefault();
      e.stopPropagation();
    });

    handle.addEventListener('pointermove', (e) => {
      if (dragging) updateFromClientX(e.clientX);
    });

    const stopDrag = () => {
      dragging = false;
    };
    handle.addEventListener('pointerup', stopDrag);
    handle.addEventListener('pointercancel', stopDrag);

    handle.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        pct = Math.max(0, pct - 4);
        apply();
        e.preventDefault();
      } else if (e.key === 'ArrowRight') {
        pct = Math.min(100, pct + 4);
        apply();
        e.preventDefault();
      } else if (e.key === 'Home') {
        pct = 0;
        apply();
        e.preventDefault();
      } else if (e.key === 'End') {
        pct = 100;
        apply();
        e.preventDefault();
      }
    });

    apply();
  }

  document.querySelectorAll('#photoGallery .compare').forEach((el) => {
    initCompare(el);
    el.addEventListener('click', (e) => {
      if (e.target.closest('.handle')) return;
      openCompareLightbox(el);
    });
  });

  // Expand / collapse extra 6 photographs (shows 4 initially -> 10 total)
  if (toggleGalleryBtn) {
    const extraPhotos = document.querySelectorAll('[data-extra-photo]');
    toggleGalleryBtn.addEventListener('click', () => {
      const willExpand = toggleGalleryBtn.dataset.expanded !== 'true';
      toggleGalleryBtn.dataset.expanded = String(willExpand);

      extraPhotos.forEach((card) => {
        card.classList.toggle('is-hidden', !willExpand);
      });

      updateGalleryButtonLabel();
    });
  }

  /* ---------- 7. Lightbox Modal ---------- */
  const lightbox = document.getElementById('lightbox');
  const lightboxContent = document.getElementById('lightboxContent');
  const lightboxClose = document.getElementById('lightboxClose');
  let lastFocused = null;

  function openLightboxShell() {
    lastFocused = document.activeElement;
    lightbox.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    lightboxClose.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove('is-open');
    lightboxContent.replaceChildren();
    document.body.style.overflow = '';
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  function openImageLightbox(src, alt, captionText) {
    lightboxContent.replaceChildren();
    const img = document.createElement('img');
    img.className = 'lightbox-single';
    img.src = src;
    img.alt = alt;
    lightboxContent.appendChild(img);

    if (captionText) {
      const cap = document.createElement('p');
      cap.className = 'lightbox-caption';
      cap.textContent = captionText;
      lightboxContent.appendChild(cap);
    }

    openLightboxShell();
  }

  function openCompareLightbox(sourceCompare) {
    lightboxContent.replaceChildren();
    const clone = sourceCompare.cloneNode(true);
    lightboxContent.appendChild(clone);
    initCompare(clone);

    const cap = document.createElement('p');
    cap.className = 'lightbox-caption';
    cap.textContent =
      currentLang === 'it'
        ? `Fotografia ${sourceCompare.dataset.name} — Trascina per confrontare Edit e RAW`
        : `Photograph ${sourceCompare.dataset.name} — Drag to compare Edit and RAW`;
    lightboxContent.appendChild(cap);

    openLightboxShell();
  }

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lightbox.classList.contains('is-open')) closeLightbox();
      if (mobileDrawer.classList.contains('is-open')) setDrawerOpen(false);
    }
  });
})();
