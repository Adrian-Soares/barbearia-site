/* ------------------------------------------------------------------
   ATELIER NAVALHA · MAIN.JS
------------------------------------------------------------------ */
(function () {
  'use strict';

  /* ----------------------------------------------------------------
     LOADER w/ counter
  ---------------------------------------------------------------- */
  const loader = document.getElementById('loader');
  const counterEl = document.getElementById('loaderCounter');
  let progress = 0;
  const counterInterval = setInterval(() => {
    progress += Math.floor(Math.random() * 8) + 4;
    if (progress >= 100) {
      progress = 100;
      clearInterval(counterInterval);
      setTimeout(() => loader.classList.add('is-done'), 320);
    }
    counterEl.textContent = String(progress).padStart(2, '0');
  }, 90);

  /* ----------------------------------------------------------------
     CUSTOM CURSOR
  ---------------------------------------------------------------- */
  const cursor = document.getElementById('cursor');
  const cursorDot = document.getElementById('cursorDot');
  let mx = window.innerWidth / 2;
  let my = window.innerHeight / 2;
  let cx = mx;
  let cy = my;

  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (hasFinePointer) {
    window.addEventListener(
      'mousemove',
      (e) => {
        mx = e.clientX;
        my = e.clientY;
        cursorDot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
      },
      { passive: true }
    );

    const animateCursor = () => {
      cx += (mx - cx) * 0.18;
      cy += (my - cy) * 0.18;
      cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
      requestAnimationFrame(animateCursor);
    };
    animateCursor();

    document.querySelectorAll('a, button, .gallery__item, .service, input, select').forEach((el) => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });
  } else {
    cursor.style.display = 'none';
    cursorDot.style.display = 'none';
    document.body.style.cursor = 'auto';
  }

  /* ----------------------------------------------------------------
     HEADER SCROLL STATE
  ---------------------------------------------------------------- */
  const header = document.getElementById('header');
  const onScroll = () => {
    if (window.scrollY > 40) header.classList.add('is-scrolled');
    else header.classList.remove('is-scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ----------------------------------------------------------------
     MOBILE MENU
  ---------------------------------------------------------------- */
  const toggle = document.getElementById('menuToggle');
  const mobile = document.getElementById('mobileMenu');
  toggle.addEventListener('click', () => {
    const open = mobile.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    document.body.style.overflow = open ? 'hidden' : '';
  });
  mobile.querySelectorAll('a').forEach((a) =>
    a.addEventListener('click', () => {
      mobile.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    })
  );

  /* ----------------------------------------------------------------
     REVEAL ON SCROLL (IntersectionObserver)
  ---------------------------------------------------------------- */
  const revealEls = document.querySelectorAll('[data-reveal]');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          // Stagger siblings
          const delay = i * 60;
          setTimeout(() => entry.target.classList.add('is-revealed'), delay);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
  );
  revealEls.forEach((el) => observer.observe(el));

  /* ----------------------------------------------------------------
     ANIMATED COUNTERS
  ---------------------------------------------------------------- */
  const counters = document.querySelectorAll('[data-count]');
  const counterObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.getAttribute('data-count'), 10);
        const duration = 1600;
        const start = performance.now();
        const startVal = 0;

        const tick = (now) => {
          const p = Math.min((now - start) / duration, 1);
          // ease-out cubic
          const eased = 1 - Math.pow(1 - p, 3);
          const val = Math.floor(startVal + (target - startVal) * eased);
          el.textContent = val.toLocaleString('pt-BR');
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        counterObs.unobserve(el);
      });
    },
    { threshold: 0.4 }
  );
  counters.forEach((c) => counterObs.observe(c));

  /* ----------------------------------------------------------------
     HERO PARALLAX (subtle)
  ---------------------------------------------------------------- */
  const heroImg = document.querySelector('.hero__img');
  if (heroImg) {
    window.addEventListener(
      'scroll',
      () => {
        const y = window.scrollY;
        if (y < window.innerHeight) {
          heroImg.style.transform = `translateY(${y * 0.15}px) scale(${1 + y * 0.0002})`;
        }
      },
      { passive: true }
    );
  }

  /* ----------------------------------------------------------------
     SERVICE CARDS — bg reveal on scroll (touch devices only)
  ---------------------------------------------------------------- */
  if (window.matchMedia('(hover: none)').matches) {
    const svcCards = document.querySelectorAll('.svc-card');
    const svcObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle('is-in-view', entry.isIntersecting);
        });
      },
      { threshold: 0.5 }
    );
    svcCards.forEach((card) => svcObs.observe(card));
  }

  /* ----------------------------------------------------------------
     SMOOTH ANCHORS
  ---------------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 60;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
  /* ----------------------------------------------------------------
     GALLERY MODAL (PREMIUM LIGHTBOX)
  ---------------------------------------------------------------- */
  const modal      = document.getElementById('galleryModal');
  const modalBg    = document.getElementById('galleryModalBg');
  const modalClose = document.getElementById('galleryModalClose');
  const modalImg   = document.getElementById('galleryModalImg');
  const modalTitle = document.getElementById('galleryModalTitle');
  const modalSvc   = document.getElementById('galleryModalService');
  const modalNum   = document.getElementById('galleryModalNum');
  const modalCur   = document.getElementById('galleryModalCurrent');
  const modalTotal = document.getElementById('galleryModalTotal');
  const modalBar   = document.getElementById('galleryModalBar');
  const modalPrev  = document.getElementById('galleryModalPrev');
  const modalNext  = document.getElementById('galleryModalNext');

  const galleryData = [
    { img: 'img/cut-1.png', title: 'Fade Côncavo',    service: 'Corte de Autor',      num: 'N° 01' },
    { img: 'img/cut-2.png', title: 'Navalha à Vapor', service: 'Barba à Navalha',     num: 'N° 02' },
    { img: 'img/cut-3.png', title: 'Textura Bruta',   service: 'Tratamento Capilar',  num: 'N° 03' },
    { img: 'img/cut-4.png', title: 'Cavalheiro',      service: 'Barba à Navalha',     num: 'N° 04' }
  ];

  const modalTotal_n = galleryData.length;
  let currentIdx = 0;

  const updateModal = (idx, animate) => {
    currentIdx = idx;
    const data = galleryData[idx];

    if (animate) {
      modalImg.classList.add('is-switching');
      setTimeout(() => {
        modalImg.src = data.img;
        modalImg.alt = data.title;
        modalImg.classList.remove('is-switching');
      }, 180);
    } else {
      modalImg.src = data.img;
      modalImg.alt = data.title;
    }

    modalTitle.textContent = data.title;
    if (modalSvc)   modalSvc.textContent  = data.service;
    if (modalNum)   modalNum.textContent  = data.num;
    if (modalCur)   modalCur.textContent  = String(idx + 1).padStart(2, '0');
    if (modalTotal) modalTotal.textContent = String(modalTotal_n).padStart(2, '0');
    if (modalBar)   modalBar.style.width  = `${((idx + 1) / modalTotal_n) * 100}%`;
  };

  const openModal = (idx) => {
    updateModal(idx, false);
    modal.classList.add('is-active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    modal.classList.remove('is-active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  document.querySelectorAll('.gallery__trigger').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal(parseInt(btn.getAttribute('data-idx'), 10));
    });
  });

  modalClose.addEventListener('click', closeModal);
  modalBg.addEventListener('click', closeModal);

  modalPrev.addEventListener('click', () => {
    updateModal((currentIdx - 1 + modalTotal_n) % modalTotal_n, true);
  });
  modalNext.addEventListener('click', () => {
    updateModal((currentIdx + 1) % modalTotal_n, true);
  });

  // Swipe touch no lightbox
  let lbxTouchX = 0;
  modal.addEventListener('touchstart', (e) => { lbxTouchX = e.touches[0].clientX; }, { passive: true });
  modal.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - lbxTouchX;
    if (Math.abs(dx) > 40) updateModal(dx < 0 ? (currentIdx + 1) % modalTotal_n : (currentIdx - 1 + modalTotal_n) % modalTotal_n, true);
  }, { passive: true });

  document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('is-active')) return;
    if (e.key === 'Escape')     closeModal();
    if (e.key === 'ArrowLeft')  updateModal((currentIdx - 1 + modalTotal_n) % modalTotal_n, true);
    if (e.key === 'ArrowRight') updateModal((currentIdx + 1) % modalTotal_n, true);
  });

  /* ----------------------------------------------------------------
     GALLERY SLIDER
  ---------------------------------------------------------------- */
  const slides      = document.querySelectorAll('.gallery__slide');
  const thumbBtns   = document.querySelectorAll('.gallery__thumb');
  const sliderPrev  = document.getElementById('sliderPrev');
  const sliderNext  = document.getElementById('sliderNext');
  const sliderSvc   = document.getElementById('sliderService');
  const sliderTtl   = document.getElementById('sliderTitle');
  const sliderCur   = document.getElementById('sliderCurrent');
  const sliderBar   = document.getElementById('sliderBar');
  const total       = galleryData.length;
  let   sliderIdx   = 0;

  const goTo = (idx) => {
    slides[sliderIdx].classList.remove('is-active');
    thumbBtns[sliderIdx].classList.remove('is-active');

    sliderIdx = (idx + total) % total;

    slides[sliderIdx].classList.add('is-active');
    thumbBtns[sliderIdx].classList.add('is-active');

    // Fade texto
    sliderSvc.classList.add('is-fading');
    sliderTtl.classList.add('is-fading');
    setTimeout(() => {
      sliderSvc.textContent = galleryData[sliderIdx].service;
      sliderTtl.textContent = galleryData[sliderIdx].title;
      sliderSvc.classList.remove('is-fading');
      sliderTtl.classList.remove('is-fading');
    }, 220);

    sliderCur.textContent = String(sliderIdx + 1).padStart(2, '0');
    sliderBar.style.width = `${((sliderIdx + 1) / total) * 100}%`;
  };

  if (sliderPrev) {
    sliderPrev.addEventListener('click', () => goTo(sliderIdx - 1));
    sliderNext.addEventListener('click',  () => goTo(sliderIdx + 1));

    thumbBtns.forEach((btn) =>
      btn.addEventListener('click', () => goTo(parseInt(btn.dataset.idx, 10)))
    );

    // Teclado (quando modal fechado)
    document.addEventListener('keydown', (e) => {
      if (modal && modal.classList.contains('is-active')) return;
      if (e.key === 'ArrowLeft')  goTo(sliderIdx - 1);
      if (e.key === 'ArrowRight') goTo(sliderIdx + 1);
    });

    // Swipe touch
    const stage = document.querySelector('.gallery__stage');
    let touchX = 0;
    stage.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend',   (e) => {
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 40) goTo(dx < 0 ? sliderIdx + 1 : sliderIdx - 1);
    }, { passive: true });
  }

})();
