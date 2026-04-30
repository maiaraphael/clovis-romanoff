/**
 * ════════════════════════════════════════════════════════════════
 *  CLOVIS ROMANOFF ARQUITETURA — projeto.js
 *  Script exclusivo da página de detalhe de projeto.
 *  Lê URL param ?id=N, popula o DOM e anima a entrada.
 * ════════════════════════════════════════════════════════════════
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {

  gsap.registerPlugin(ScrollTrigger);

  /* ── Lenis ─────────────────────────────────────────────────── */
  const lenis = new Lenis({
    duration: 1.4,
    easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(time => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  /* ── Cursor ─────────────────────────────────────────────────── */
  const cursor   = document.getElementById('cursor');
  const follower = document.getElementById('cursor-follower');
  let mx = 0, my = 0, fx = 0, fy = 0;
  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    gsap.set(cursor, { x: mx, y: my });
  });
  (function loop() {
    fx += (mx - fx) * 0.1;
    fy += (my - fy) * 0.1;
    gsap.set(follower, { x: fx, y: fy });
    requestAnimationFrame(loop);
  })();
  document.querySelectorAll('a, button').forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-grow'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-grow'));
  });

  /* ── Transição de entrada (overlay sai para cima) ──────────── */
  const overlay = document.getElementById('page-transition');
  if (overlay) {
    gsap.to(overlay, { yPercent: -100, duration: 0.9, ease: 'power4.inOut', delay: 0.15 });
  }

  /* ── Transição de saída (links com data-transition) ────────── */
  document.querySelectorAll('[data-transition]').forEach(link => {
    link.addEventListener('click', e => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;
      e.preventDefault();
      if (overlay) {
        gsap.set(overlay, { yPercent: 100 });
        gsap.to(overlay, {
          yPercent: 0,
          duration: 0.7,
          ease: 'power4.inOut',
          onComplete: () => { window.location.href = href; }
        });
      } else {
        window.location.href = href;
      }
    });
  });

  /* ── Nav scroll ─────────────────────────────────────────────── */
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    nav?.classList.toggle('scrolled', window.scrollY > 80);
  }, { passive: true });

  /* ══════════════════════════════════════════════════════════════
     CARGA DOS DADOS DO PROJETO
     ══════════════════════════════════════════════════════════════ */
  const params  = new URLSearchParams(window.location.search);
  const id      = parseInt(params.get('id'), 10) || 1;
  const project = (window.PROJECTS || []).find(p => p.id === id);

  if (!project) {
    document.body.insertAdjacentHTML('afterbegin',
      '<p style="padding:8rem 3rem;font-family:\'Cormorant Garamond\',serif;font-size:2rem;color:var(--muted)">Projeto não encontrado.</p>'
    );
    return;
  }

  /* ── SEO dinâmico ───────────────────────────────────────────── */
  document.title = `${project.name} — Clovis Romanoff Arquitetura`;

  const metaDesc = document.querySelector('meta[name="description"]') || document.createElement('meta');
  metaDesc.setAttribute('name', 'description');
  metaDesc.setAttribute('content', project.description.substring(0, 155));
  document.head.appendChild(metaDesc);

  /* ── Populando o DOM ────────────────────────────────────────── */
  document.getElementById('proj-cat').textContent      = project.category;
  document.getElementById('proj-title').textContent    = project.name;
  document.getElementById('proj-year').textContent     = project.year;
  document.getElementById('proj-location').textContent = project.location;
  document.getElementById('proj-area').textContent     = project.area;
  document.getElementById('proj-program').textContent  = project.program;
  document.getElementById('proj-status').textContent   = project.status;
  document.getElementById('proj-desc-text').textContent = project.description;

  /* ── Hero image ─────────────────────────────────────────────── */
  const heroImg = document.getElementById('proj-hero-img');
  if (project.images && project.images.length > 0) {
    const img = document.createElement('img');
    img.src   = project.images[0];
    img.alt   = project.name;
    img.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';
    heroImg.appendChild(img);
  } else {
    heroImg.classList.add(project.placeholder || 'img-placeholder-1');
  }

  /* ── Galeria ────────────────────────────────────────────────── */
  const gallery   = document.getElementById('proj-gallery-grid');
  const galleryImgs = project.images && project.images.length > 1
    ? project.images.slice(1)
    : null;

  if (galleryImgs) {
    galleryImgs.forEach(src => {
      gallery.insertAdjacentHTML('beforeend', `
        <div class="proj-gallery-item img-reveal" data-lightbox-src="${src}" data-lightbox-title="${project.name}">
          <img src="${src}" alt="${project.name}" loading="lazy" class="w-full h-full object-cover">
        </div>`);
    });
  } else {
    /* Placeholders quando não há imagens ainda */
    ['img-placeholder-2','img-placeholder-4','img-placeholder-6'].forEach((cls, i) => {
      gallery.insertAdjacentHTML('beforeend',
        `<div class="proj-gallery-item ${cls}"
              data-lightbox-title="${project.name}"
              data-lightbox-index="${i}"></div>`);
    });
  }

  /* ── Prêmios ────────────────────────────────────────────────── */
  const awardsWrap = document.getElementById('proj-awards-wrap');
  const awardsList = document.getElementById('proj-awards-list');
  if (project.awards && project.awards.length > 0) {
    project.awards.forEach(a => {
      awardsList.insertAdjacentHTML('beforeend', `<li class="proj-award-item">${a}</li>`);
    });
    awardsWrap.style.display = 'block';
  }

  /* ── Próximo projeto ────────────────────────────────────────── */
  const all     = window.PROJECTS || [];
  const nextIdx = (all.indexOf(project) + 1) % all.length;
  const next    = all[nextIdx];
  if (next) {
    document.getElementById('proj-next-name').textContent = next.name;
    document.getElementById('proj-next-link').href = `./projeto.html?id=${next.id}`;
  }

  /* ══════════════════════════════════════════════════════════════
     LIGHTBOX
     ══════════════════════════════════════════════════════════════ */
  const lb          = document.getElementById('lightbox');
  const lbImg       = document.getElementById('lb-img');
  const lbPlaceholder = document.getElementById('lb-placeholder');
  const lbTitle     = document.getElementById('lb-title');
  const lbInfo      = document.getElementById('lb-info');
  const lbCounter   = document.getElementById('lb-counter');
  const lbClose     = document.getElementById('lb-close');
  const lbPrev      = document.getElementById('lb-prev');
  const lbNext      = document.getElementById('lb-next');

  const lbItems = Array.from(document.querySelectorAll('[data-lightbox-src], [data-lightbox-index]'));
  let lbCurrent = 0;

  function lbOpen(i) {
    lbCurrent = i;
    lbRender();
    lb.setAttribute('aria-hidden', 'false');
    gsap.fromTo(lb, { opacity: 0 }, { opacity: 1, duration: 0.35, pointerEvents: 'all' });
    lenis.stop();
  }
  function lbClose_() {
    gsap.to(lb, { opacity: 0, duration: 0.25,
      onComplete() {
        lb.setAttribute('aria-hidden', 'true');
        lb.style.pointerEvents = 'none';
        lenis.start();
      }
    });
  }
  function lbRender() {
    const el  = lbItems[lbCurrent];
    const src = el?.dataset.lightboxSrc;
    if (src) {
      lbImg.src          = src;
      lbImg.style.display = 'block';
      lbPlaceholder.style.display = 'none';
    } else {
      lbImg.style.display = 'none';
      lbPlaceholder.className = '';
      lbPlaceholder.classList.add('lb-placeholder-box', el?.classList[1] || 'img-placeholder-1');
      lbPlaceholder.style.display = 'block';
    }
    lbTitle.textContent   = el?.dataset.lightboxTitle || project.name;
    lbInfo.textContent    = `${project.category} · ${project.year} · ${project.location}`;
    lbCounter.textContent = `${String(lbCurrent + 1).padStart(2,'0')} / ${String(lbItems.length).padStart(2,'0')}`;
  }

  lbItems.forEach((el, i) => el.addEventListener('click', () => lbOpen(i)));
  lbClose.addEventListener('click', lbClose_);
  lbPrev.addEventListener('click', () => { lbCurrent = (lbCurrent - 1 + lbItems.length) % lbItems.length; lbRender(); });
  lbNext.addEventListener('click', () => { lbCurrent = (lbCurrent + 1) % lbItems.length; lbRender(); });
  lb.addEventListener('click', e => { if (e.target === lb) lbClose_(); });
  document.addEventListener('keydown', e => {
    if (lb.getAttribute('aria-hidden') === 'false') {
      if (e.key === 'Escape')     lbClose_();
      if (e.key === 'ArrowLeft')  { lbCurrent = (lbCurrent - 1 + lbItems.length) % lbItems.length; lbRender(); }
      if (e.key === 'ArrowRight') { lbCurrent = (lbCurrent + 1) % lbItems.length; lbRender(); }
    }
  });
  let touchStartX = 0;
  lb.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
  lb.addEventListener('touchend',   e => {
    const dx = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(dx) > 50) {
      dx > 0
        ? (lbCurrent = (lbCurrent - 1 + lbItems.length) % lbItems.length)
        : (lbCurrent = (lbCurrent + 1) % lbItems.length);
      lbRender();
    }
  });

  /* ══════════════════════════════════════════════════════════════
     ANIMAÇÕES DE SCROLL
     ══════════════════════════════════════════════════════════════ */

  /* Hero */
  gsap.from('#proj-hero-content', {
    opacity: 0, y: 50, duration: 1.2, ease: 'power4.out', delay: 0.85
  });

  /* Ficha técnica */
  gsap.from('.proj-info-item', {
    opacity: 0, y: 30, duration: 0.9, stagger: 0.1, ease: 'power3.out',
    scrollTrigger: { trigger: '#proj-info', start: 'top 85%' }
  });

  /* Descrição */
  gsap.from('#proj-desc-text', {
    opacity: 0, y: 40, duration: 1, ease: 'power3.out',
    scrollTrigger: { trigger: '#proj-description', start: 'top 80%' }
  });

  /* Galeria */
  gsap.utils.toArray('.proj-gallery-item').forEach((item, i) => {
    gsap.from(item, {
      clipPath: 'inset(100% 0 0 0)', duration: 1.4, ease: 'power4.inOut', delay: i * 0.1,
      scrollTrigger: { trigger: item, start: 'top 90%' }
    });
  });

  /* Prêmios */
  gsap.from('.proj-award-item', {
    opacity: 0, x: -30, duration: 0.8, stagger: 0.1, ease: 'power3.out',
    scrollTrigger: { trigger: '#proj-awards', start: 'top 85%' }
  });

  /* Próximo projeto */
  gsap.from('#proj-next-link', {
    opacity: 0, y: 40, duration: 1.1, ease: 'power3.out',
    scrollTrigger: { trigger: '#proj-next', start: 'top 85%' }
  });
});
