/**
 * ════════════════════════════════════════════════════════════════
 *  CLOVIS ROMANOFF ARQUITETURA — main.js
 *  Antinomy Studio, Amsterdam — Senior Frontend / Motion Design
 *
 *  Stack: GSAP 3.12 · ScrollTrigger · Lenis Smooth Scroll
 *
 *  Índice:
 *  1. Utilities
 *  2. Lenis — Smooth Scroll
 *  3. Preloader
 *  4. Custom Cursor
 *  5. Navegação (nav + menu overlay)
 *  6. Hero — Animação de entrada
 *  7. Reveals genéricos (scroll-triggered)
 *  8. Projetos — Scroll Horizontal
 *  9. Galeria Destaque — Image Reveal
 * 10. Contadores de estatísticas
 * 11. Botões magnéticos
 * 12. Init
 * ════════════════════════════════════════════════════════════════
 */

'use strict';

/* ──────────────────────────────────────────────────────────────
   1. UTILITIES
   ────────────────────────────────────────────────────────────── */

/**
 * Divide o conteúdo de texto de um elemento em <span> individuais
 * por linha, retornando os wrappers externos (para animação de clip).
 *
 * Estratégia: quebra o texto nos espaços e mede a posição Y de
 * cada palavra para detectar quebras de linha sem depender de
 * plugins pagos como GSAP SplitText.
 *
 * @param {HTMLElement} el - Elemento cujo texto será dividido
 * @returns {HTMLElement[]} Array de divs ".split-line" (linha externa)
 */
function splitTextIntoLines(el) {
  const original = el.innerHTML;
  const words = original.split(/\s+/);

  // Renderiza palavras em spans para detectar posições
  el.innerHTML = words
    .map(w => `<span class="split-word" style="display:inline-block; white-space:pre">${w} </span>`)
    .join('');

  const wordSpans = Array.from(el.querySelectorAll('.split-word'));
  const lines = [];
  let currentLine = [];
  let currentY = null;

  wordSpans.forEach(span => {
    const y = span.getBoundingClientRect().top;
    if (currentY === null) currentY = y;

    if (Math.abs(y - currentY) > 4) {
      lines.push(currentLine);
      currentLine = [];
      currentY = y;
    }
    currentLine.push(span.textContent);
  });
  if (currentLine.length) lines.push(currentLine);

  // Reconstrói com wrappers de linha para clip-path animation
  el.innerHTML = lines
    .map(words => `
      <div class="split-line" style="overflow:hidden; display:block; line-height:inherit;">
        <div class="split-line-inner" style="display:block; transform:translateY(110%);">
          ${words.join('')}
        </div>
      </div>`)
    .join('');

  return Array.from(el.querySelectorAll('.split-line-inner'));
}

/**
 * Formata número com zero à esquerda para 2 dígitos.
 * @param {number} n
 * @returns {string}
 */
function pad2(n) { return String(n).padStart(2, '0'); }


/* ──────────────────────────────────────────────────────────────
   2. LENIS — SMOOTH SCROLL
   ──────────────────────────────────────────────────────────────
   Lenis é a biblioteca de smooth scroll usada por studios como
   Locomotive, Resn e Active Theory. Ela intercepta o scroll
   nativo e entrega uma curva de easing suave.

   Docs: https://github.com/studio-freight/lenis
   ────────────────────────────────────────────────────────────── */

let lenis;

function initLenis() {
  lenis = new Lenis({
    duration:   1.4,
    easing:     t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // expo
    direction:  'vertical',
    gestureDirection: 'vertical',
    smooth:     true,
    smoothTouch: false,
    touchMultiplier: 2,
  });

  // Integra Lenis com GSAP ScrollTrigger
  lenis.on('scroll', ScrollTrigger.update);

  gsap.ticker.add(time => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}


/* ──────────────────────────────────────────────────────────────
   3. PRELOADER
   ──────────────────────────────────────────────────────────────
   Sequência:
   a) Contador de 0 → 100 (duração ~1.8s)
   b) Barra de progresso preenche de 0 → 100%
   c) Preloader sobe e sai da tela (clip-path)
   d) Hero anima dentro (initHero é chamado no callback)
   ────────────────────────────────────────────────────────────── */

function initPreloader() {
  const preloader = document.getElementById('preloader');
  const counter   = document.getElementById('preloader-counter');
  const bar       = document.getElementById('preloader-bar');

  // Bloqueia o scroll durante o preloader
  if (lenis) lenis.stop();

  const obj = { val: 0 };

  gsap.to(obj, {
    val:      100,
    duration: 2,
    ease:     'power2.inOut',
    onUpdate() {
      const v = Math.floor(obj.val);
      counter.textContent = v;
      bar.style.width     = v + '%';
    },
    onComplete() {
      // Slide o preloader para fora
      gsap.to(preloader, {
        yPercent:  -100,
        duration:  1,
        ease:      'power4.inOut',
        delay:     0.2,
        onComplete() {
          preloader.style.display = 'none';
          if (lenis) lenis.start();
          // Dispara animações do hero após o preloader sair
          initHero();
          initRevealObserver();
          initHorizontalScroll();
          initFeaturedReveal();
          initCounters();
          initMagnetic();
          // Módulos adicionais
          initLightbox();
          initProjectFilter();
          initCursorSections();
          initContactForm();
        }
      });
    }
  });
}


/* ──────────────────────────────────────────────────────────────
   4. CUSTOM CURSOR
   ──────────────────────────────────────────────────────────────
   Ponto central (#cursor) segue o mouse com latência quase zero.
   Círculo externo (#cursor-follower) segue com delay (lerp).
   Hovering em links/botões expande o círculo externo.
   ────────────────────────────────────────────────────────────── */

function initCursor() {
  const cursor   = document.getElementById('cursor');
  const follower = document.getElementById('cursor-follower');

  if (!cursor || !follower) return;

  // Oculta cursor nativo globalmente
  document.body.style.cursor = 'none';

  let mouseX = 0, mouseY = 0;
  let followerX = 0, followerY = 0;

  // Atualiza posição do ponto (instantâneo)
  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    gsap.set(cursor, { x: mouseX, y: mouseY });
  });

  // Loop para o follower com interpolação (lerp)
  function animateFollower() {
    followerX += (mouseX - followerX) * 0.1;
    followerY += (mouseY - followerY) * 0.1;
    gsap.set(follower, { x: followerX, y: followerY });
    requestAnimationFrame(animateFollower);
  }
  animateFollower();

  // Interações de hover
  const hoverTargets = document.querySelectorAll(
    'a, button, .project-card, .featured-item, [data-magnetic]'
  );

  hoverTargets.forEach(el => {
    el.addEventListener('mouseenter', () => {
      document.body.classList.add('cursor-grow');
    });
    el.addEventListener('mouseleave', () => {
      document.body.classList.remove('cursor-grow');
    });
    // Cursor desaparece ao sair da janela
    document.addEventListener('mouseleave', () => {
      gsap.to([cursor, follower], { opacity: 0, duration: 0.3 });
    });
    document.addEventListener('mouseenter', () => {
      gsap.to([cursor, follower], { opacity: 1, duration: 0.3 });
    });
  });
}


/* ──────────────────────────────────────────────────────────────
   5. NAVEGAÇÃO
   ──────────────────────────────────────────────────────────────
   - Nav encolhe ao scroll
   - Botão hamburguer abre/fecha o menu overlay
   - Links do menu fecham o overlay e navegam
   ────────────────────────────────────────────────────────────── */

function initNav() {
  const nav     = document.getElementById('nav');
  const menuBtn = document.getElementById('menu-btn');
  const overlay = document.getElementById('menu-overlay');
  const links   = overlay.querySelectorAll('.menu-link');

  let menuOpen = false;

  // Nav comprimida no scroll
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 80);
  }, { passive: true });

  // Abrir / fechar menu
  function toggleMenu() {
    menuOpen = !menuOpen;
    menuBtn.classList.toggle('open', menuOpen);
    overlay.classList.toggle('open', menuOpen);
    overlay.setAttribute('aria-hidden', String(!menuOpen));
    menuBtn.setAttribute('aria-expanded', String(menuOpen));

    // Bloqueia/libera scroll do Lenis
    if (lenis) menuOpen ? lenis.stop() : lenis.start();
  }

  menuBtn.addEventListener('click', toggleMenu);

  // Fechar ao clicar nos links
  links.forEach(link => {
    link.addEventListener('click', () => {
      if (menuOpen) toggleMenu();
    });
  });

  // Fechar com ESC
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menuOpen) toggleMenu();
  });
}


/* ──────────────────────────────────────────────────────────────
   6. HERO — ANIMAÇÃO DE ENTRADA
   ──────────────────────────────────────────────────────────────
   Chamado após o preloader sair.
   Sequência:
   a) Rótulo (hero-label) sobe e aparece
   b) Linhas do título revelam-se uma a uma (stagger)
   c) Subtítulo e CTA surgem
   d) Indicador de scroll aparece
   ────────────────────────────────────────────────────────────── */

function initHero() {
  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

  // Linhas do título (já posicionadas no HTML com translateY(110%))
  const lines = document.querySelectorAll('.hero-title .line-inner');

  tl
    .to('.hero-label', {
      opacity: 1,
      y: 0,
      duration: 1,
      from: { opacity: 0, y: 20 },
    }, 0)
    .from(lines, {
      yPercent: 110,
      duration: 1.2,
      stagger: 0.1,
    }, 0.1)
    .from('.hero-subtitle', {
      opacity: 0,
      y: 30,
      duration: 1,
    }, 0.5)
    .from('.hero-scroll-indicator', {
      opacity: 0,
      y: 20,
      duration: 0.8,
    }, 0.8);
}


/* ──────────────────────────────────────────────────────────────
   7. REVEALS GENÉRICOS (scroll-triggered)
   ──────────────────────────────────────────────────────────────
   Elementos com .reveal-up aparecem ao entrar no viewport.
   A seção #about tem tratamento especial com stagger.
   ────────────────────────────────────────────────────────────── */

function initRevealObserver() {
  gsap.registerPlugin(ScrollTrigger);

  // ── .reveal-up — fade + slide genérico ──────────────────────
  gsap.utils.toArray('.reveal-up').forEach(el => {
    gsap.from(el, {
      opacity: 0,
      y: 60,
      duration: 1.2,
      ease: 'power4.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
      }
    });
  });

  // ── About section ────────────────────────────────────────────
  const aboutHeading = document.querySelector('.about-heading');
  if (aboutHeading) {
    const innerLines = splitTextIntoLines(aboutHeading);
    gsap.from(innerLines, {
      yPercent: 110,
      duration: 1.1,
      stagger:  0.08,
      ease:     'power4.out',
      scrollTrigger: { trigger: '#about', start: 'top 75%' }
    });
  }

  gsap.from('.about-tag', {
    opacity: 0, x: -20, duration: 0.8,
    scrollTrigger: { trigger: '#about', start: 'top 75%' }
  });

  gsap.from('.about-body', {
    opacity: 0, y: 30, duration: 1,
    scrollTrigger: { trigger: '.about-body', start: 'top 85%' }
  });

  gsap.from('.stat-item', {
    opacity: 0, y: 40, duration: 0.9, stagger: 0.12,
    scrollTrigger: { trigger: '.about-stats', start: 'top 88%' }
  });

  // ── About image reveal ───────────────────────────────────────
  gsap.from('.about-img-wrapper', {
    clipPath: 'inset(100% 0 0 0)',
    duration: 1.4,
    ease: 'power4.inOut',
    scrollTrigger: { trigger: '.about-img-wrapper', start: 'top 80%' }
  });

  // ── Philosophy quote ─────────────────────────────────────────
  const philQ = document.querySelector('.philosophy-quote');
  if (philQ) {
    const qLines = splitTextIntoLines(philQ);
    gsap.from(qLines, {
      yPercent: 110,
      duration: 1.1,
      stagger: 0.07,
      ease: 'power4.out',
      scrollTrigger: { trigger: '#philosophy', start: 'top 75%' }
    });
  }

  gsap.from('.philosophy-tag', {
    opacity: 0, x: -20, duration: 0.8,
    scrollTrigger: { trigger: '#philosophy', start: 'top 80%' }
  });

  gsap.from('.philosophy-author', {
    opacity: 0, y: 20, duration: 0.8, delay: 0.4,
    scrollTrigger: { trigger: '.philosophy-author', start: 'top 90%' }
  });

  // ── Contact heading ──────────────────────────────────────────
  const contactH = document.querySelector('.contact-heading');
  if (contactH) {
    const cLines = splitTextIntoLines(contactH);
    gsap.from(cLines, {
      yPercent: 110,
      duration: 1.2,
      stagger: 0.1,
      ease: 'power4.out',
      scrollTrigger: { trigger: '#contact', start: 'top 80%' }
    });
  }

  gsap.from('.contact-group', {
    opacity: 0, y: 30, duration: 0.9, stagger: 0.1,
    scrollTrigger: { trigger: '.contact-details', start: 'top 85%' }
  });
}


/* ──────────────────────────────────────────────────────────────
   8. PROJETOS — SCROLL HORIZONTAL
   ──────────────────────────────────────────────────────────────
   A seção #projects ocupa 500vh de altura.
   O conteúdo fica "pinned" (sticky) no topo.
   GSAP ScrollTrigger move o #projects-track horizontalmente
   enquanto o usuário rola verticalmente.

   ┌─ Como ajustar ──────────────────────────────────────────┐
   │ Velocidade: altere o scrub (padrão: 1)                  │
   │ Qtd projetos: adicione .project-card no HTML            │
   │ Tamanho cards: --card-width no CSS (.project-card)      │
   └─────────────────────────────────────────────────────────┘
   ────────────────────────────────────────────────────────── */

function initHorizontalScroll() {
  const section = document.getElementById('projects');
  const track   = document.getElementById('projects-track');
  const cards   = document.querySelectorAll('.project-card');
  const counter = document.getElementById('proj-current');

  if (!section || !track) return;

  // Calcula a distância de scroll necessária para mostrar todos os cards
  function getScrollDistance() {
    return track.scrollWidth - window.innerWidth + 96; // 96 = padding lateral
  }

  let scrollTween;

  function buildHorizontalScroll() {
    if (scrollTween) scrollTween.kill();

    scrollTween = gsap.to(track, {
      x:           () => -getScrollDistance(),
      ease:        'none',
      scrollTrigger: {
        trigger:  section,
        start:    'top top',
        end:      () => `+=${getScrollDistance() + window.innerHeight}`,
        pin:      '#projects-sticky',
        scrub:    1.2,             // suavidade do scrub (1 = 1s de lag)
        anticipatePin: 1,
        invalidateOnRefresh: true,

        // Atualiza o contador do card ativo
        onUpdate(self) {
          if (!counter) return;
          const progress  = self.progress;
          const cardIndex = Math.min(
            Math.round(progress * (cards.length - 1)) + 1,
            cards.length
          );
          counter.textContent = pad2(cardIndex);
        }
      }
    });
  }

  buildHorizontalScroll();

  // Recalcula no resize
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 200);
  });
}


/* ──────────────────────────────────────────────────────────────
   9. GALERIA DESTAQUE — IMAGE REVEAL
   ──────────────────────────────────────────────────────────────
   Cada .featured-item revela sua imagem com clip-path animado.
   Efeito: "cortina" que sobe revelando a imagem de baixo para cima.
   ────────────────────────────────────────────────────────────── */

function initFeaturedReveal() {
  const items = document.querySelectorAll('.featured-item');

  items.forEach((item, i) => {
    gsap.from(item, {
      clipPath: 'inset(100% 0 0 0)',
      duration: 1.4,
      ease:     'power4.inOut',
      delay:    i * 0.12,
      scrollTrigger: {
        trigger: item,
        start:   'top 85%',
      }
    });

    // Zoom sutil na imagem ao revelar
    const img = item.querySelector('.featured-img');
    if (img) {
      gsap.from(img, {
        scale:    1.15,
        duration: 1.8,
        ease:     'power4.out',
        delay:    i * 0.12,
        scrollTrigger: {
          trigger: item,
          start:   'top 85%',
        }
      });
    }
  });
}


/* ──────────────────────────────────────────────────────────────
   10. CONTADORES DE ESTATÍSTICAS
   ──────────────────────────────────────────────────────────────
   Elementos com [data-count] animam de 0 até o valor do atributo
   quando entram no viewport. Sufixo "+" é adicionado.

   Para usar: <span data-count="25">0</span>
   ────────────────────────────────────────────────────────────── */

function initCounters() {
  document.querySelectorAll('[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count, 10);

    ScrollTrigger.create({
      trigger: el,
      start:   'top 85%',
      once:    true,
      onEnter() {
        gsap.to({ val: 0 }, {
          val:      target,
          duration: 2,
          ease:     'power2.out',
          onUpdate() {
            el.textContent = Math.floor(this.targets()[0].val) + '+';
          },
          onComplete() {
            el.textContent = target + '+';
          }
        });
      }
    });
  });
}


/* ──────────────────────────────────────────────────────────────
   11. BOTÕES MAGNÉTICOS
   ──────────────────────────────────────────────────────────────
   Botões com [data-magnetic] atraem-se levemente em direção
   ao cursor quando este está próximo — efeito "magnético".
   Cria sensação de interatividade premium.

   Para ativar em qualquer elemento: adicione data-magnetic
   ────────────────────────────────────────────────────────────── */

function initMagnetic() {
  const magnets = document.querySelectorAll('[data-magnetic]');

  magnets.forEach(magnet => {
    const strength = 0.4; // 0 = sem magnetismo, 1 = forte

    magnet.addEventListener('mousemove', e => {
      const rect   = magnet.getBoundingClientRect();
      const cx     = rect.left + rect.width / 2;
      const cy     = rect.top  + rect.height / 2;
      const dx     = (e.clientX - cx) * strength;
      const dy     = (e.clientY - cy) * strength;

      gsap.to(magnet, {
        x:        dx,
        y:        dy,
        duration: 0.4,
        ease:     'power2.out',
      });
    });

    magnet.addEventListener('mouseleave', () => {
      gsap.to(magnet, {
        x: 0, y: 0,
        duration: 0.6,
        ease: 'elastic.out(1, 0.4)',
      });
    });
  });
}


/* ──────────────────────────────────────────────────────────────
   12. PARALLAX NA IMAGEM DO BG DO HERO
   ──────────────────────────────────────────────────────────────
   O fundo do hero se move mais lento que o scroll
   criando profundidade visual.
   ────────────────────────────────────────────────────────────── */

function initHeroParallax() {
  const heroBg = document.getElementById('hero-bg');
  if (!heroBg) return;

  gsap.to(heroBg, {
    yPercent: 30,
    ease: 'none',
    scrollTrigger: {
      trigger: '#hero',
      start:   'top top',
      end:     'bottom top',
      scrub:   true,
    }
  });
}


/* ──────────────────────────────────────────────────────────────
   13. MARQUEE — Pausa ao hover (já feito via CSS)
       Aqui aplicamos velocidade dinâmica baseada no scroll
   ────────────────────────────────────────────────────────────── */

function initMarqueeVelocity() {
  const track = document.getElementById('marquee-track');
  if (!track) return;

  // Desativa a animação CSS — GSAP assume o controle
  track.style.animation = 'none';

  const BASE_SPEED = 1.4; // px por frame (60fps ≈ ~84px/s)
  let x            = 0;
  let speed        = BASE_SPEED;
  let targetSpeed  = BASE_SPEED;
  let halfWidth    = 0;

  // Calcula a metade (temos itens duplicados no HTML)
  function measure() {
    halfWidth = track.scrollWidth / 2;
  }
  measure();
  window.addEventListener('resize', measure, { passive: true });

  // Acelera levemente com o scroll do Lenis
  if (typeof lenis !== 'undefined' && lenis) {
    lenis.on('scroll', ({ velocity }) => {
      const absV = Math.abs(velocity || 0);
      targetSpeed = Math.min(BASE_SPEED + absV * 0.4, BASE_SPEED * 4);
    });
  }

  gsap.ticker.add(() => {
    speed       += (targetSpeed - speed)      * 0.08;
    targetSpeed += (BASE_SPEED - targetSpeed) * 0.04;
    x           -= speed;
    if (halfWidth > 0 && x <= -halfWidth) x += halfWidth;
    gsap.set(track, { x });
  });
}


/* ──────────────────────────────────────────────────────────────
   14. INIT — Ponto de entrada principal
   ──────────────────────────────────────────────────────────────
   A ordem importa:
   1. Lenis primeiro (para que ScrollTrigger use o scroll suave)
   2. GSAP plugins registrados
   3. Nav e cursor (não dependem do preloader)
   4. Preloader (dispara o resto em onComplete)
   ────────────────────────────────────────────────────────────── */

function init() {
  // Registra plugins GSAP
  gsap.registerPlugin(ScrollTrigger);

  // Inicia smooth scroll
  initLenis();

  // Interações imediatas (independentes do preloader)
  initCursor();
  initNav();
  initMarqueeVelocity();
  initHeroParallax();
  initPageTransitions();

  // Preloader → em onComplete dispara todas as animações de scroll
  initPreloader();
}

// Aguarda o DOM estar pronto
document.addEventListener('DOMContentLoaded', init);


/* ══════════════════════════════════════════════════════════════════
   MÓDULOS ADICIONAIS
   Lightbox · Filtro · Cursor por seção · Transições · Formulário
   ══════════════════════════════════════════════════════════════════ */

/* ──────────────────────────────────────────────────────────────
   A. LIGHTBOX
   ──────────────────────────────────────────────────────────────
   Abre ao clicar em .project-card ou .featured-item.
   Suporta teclado (ESC, ←→) e swipe touch.
   ────────────────────────────────────────────────────────────── */

function initLightbox() {
  const lb          = document.getElementById('lightbox');
  const lbImg       = document.getElementById('lb-img');
  const lbPlaceholder = document.getElementById('lb-placeholder');
  const lbTitle     = document.getElementById('lb-title');
  const lbInfo      = document.getElementById('lb-info');
  const lbCounter   = document.getElementById('lb-counter');
  const lbCloseBtn  = document.getElementById('lb-close');
  const lbPrev      = document.getElementById('lb-prev');
  const lbNext      = document.getElementById('lb-next');

  if (!lb) return;

  // Coletar itens: cards de projeto primeiro, depois featured
  const projCards = Array.from(document.querySelectorAll('.project-card'));
  const featItems = Array.from(document.querySelectorAll('.featured-item'));

  const sources = [
    ...projCards.map(card => ({
      src:   card.querySelector('.project-img img')?.src || null,
      cls:   card.querySelector('.project-img')?.className || 'img-placeholder-1',
      title: card.querySelector('.project-name')?.textContent || '',
      info:  [
        card.querySelector('.project-category-tag')?.textContent?.trim(),
        card.querySelector('.project-year')?.textContent?.trim()
      ].filter(Boolean).join(' · ')
    })),
    ...featItems.map(item => ({
      src:   item.querySelector('.featured-img img')?.src || null,
      cls:   item.querySelector('.featured-img')?.className || 'img-placeholder-1',
      title: item.querySelector('.featured-caption h3')?.textContent || '',
      info:  item.querySelector('.featured-caption p')?.textContent  || ''
    }))
  ];

  let current = 0;

  function lbOpen(i) {
    current = i;
    lbRender();
    lb.setAttribute('aria-hidden', 'false');
    gsap.fromTo(lb,
      { opacity: 0 },
      { opacity: 1, duration: 0.35, ease: 'power2.out', pointerEvents: 'all' }
    );
    if (lenis) lenis.stop();
  }

  function lbClose() {
    gsap.to(lb, {
      opacity: 0, duration: 0.25, ease: 'power2.in',
      onComplete() {
        lb.setAttribute('aria-hidden', 'true');
        lb.style.pointerEvents = 'none';
        if (lenis) lenis.start();
      }
    });
  }

  function lbRender() {
    const item = sources[current];
    if (item?.src) {
      lbImg.src = item.src;
      lbImg.style.display = 'block';
      if (lbPlaceholder) lbPlaceholder.style.display = 'none';
    } else {
      lbImg.style.display = 'none';
      if (lbPlaceholder) {
        lbPlaceholder.className = '';
        // Extrai a classe placeholder correta
        const cls = (item?.cls || '').split(' ').find(c => c.startsWith('img-placeholder')) || 'img-placeholder-1';
        lbPlaceholder.classList.add('lb-placeholder-box', cls);
        lbPlaceholder.style.display = 'block';
      }
    }
    lbTitle.textContent   = item?.title || '';
    lbInfo.textContent    = item?.info  || '';
    lbCounter.textContent = `${pad2(current + 1)} / ${pad2(sources.length)}`;
  }

  function goTo(dir) {
    current = (current + dir + sources.length) % sources.length;
    lbRender();
  }

  // Bind dos cliques nos cards
  projCards.forEach((card, i)  => card.addEventListener('click', () => lbOpen(i)));
  featItems.forEach((item, i)  => item.addEventListener('click', () => lbOpen(projCards.length + i)));

  // Controles do lightbox
  lbCloseBtn.addEventListener('click', lbClose);
  lbPrev.addEventListener('click', () => goTo(-1));
  lbNext.addEventListener('click', () => goTo(+1));
  lb.addEventListener('click', e => { if (e.target === lb) lbClose(); });

  // Teclado
  document.addEventListener('keydown', e => {
    if (lb.getAttribute('aria-hidden') === 'false') {
      if (e.key === 'Escape')     lbClose();
      if (e.key === 'ArrowLeft')  goTo(-1);
      if (e.key === 'ArrowRight') goTo(+1);
    }
  });

  // Swipe touch
  let txStart = 0;
  lb.addEventListener('touchstart', e => { txStart = e.changedTouches[0].screenX; }, { passive: true });
  lb.addEventListener('touchend',   e => {
    const dx = e.changedTouches[0].screenX - txStart;
    if (Math.abs(dx) > 50) goTo(dx > 0 ? -1 : 1);
  });
}


/* ──────────────────────────────────────────────────────────────
   B. FILTRO DE PROJETOS
   ──────────────────────────────────────────────────────────────
   Botões .filter-btn com data-filter filtram os .project-card
   pelo texto da .project-category-tag via fade + scale.
   Também injeta o link "Ver projeto →" em cada card.
   ────────────────────────────────────────────────────────────── */

function initProjectFilter() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const cards      = document.querySelectorAll('.project-card');
  const totalEl    = document.getElementById('proj-total');

  if (!filterBtns.length) return;

  // Injeta link "Ver projeto →" em cada card
  cards.forEach(card => {
    const id  = card.getAttribute('data-project-index') || '1';
    const info = card.querySelector('.project-info');
    if (info) {
      const link = document.createElement('a');
      link.href      = `./projeto.html?id=${id}`;
      link.className = 'proj-card-link';
      link.setAttribute('data-transition', '');
      link.innerHTML = 'Ver projeto <span>→</span>';
      info.appendChild(link);
    }
  });

  // Registra transições nos links injetados (precisa de re-bind)
  // initPageTransitions já usa delegação então funciona automaticamente

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      // Atualiza botão ativo
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      let visible = 0;
      cards.forEach(card => {
        const cat  = card.querySelector('.project-category-tag')?.textContent?.trim();
        const show = filter === 'all' || cat === filter;

        gsap.to(card, {
          opacity:       show ? 1 : 0.15,
          scale:         show ? 1 : 0.96,
          duration:      0.45,
          ease:          'power2.out',
          pointerEvents: show ? 'auto' : 'none',
        });

        if (show) visible++;
      });

      if (totalEl) totalEl.textContent = pad2(visible);
    });
  });
}


/* ──────────────────────────────────────────────────────────────
   C. CURSOR — LABEL POR SEÇÃO
   ──────────────────────────────────────────────────────────────
   Seções com data-cursor-label="Texto" exibem o texto no follower
   do cursor quando o mouse entra nelas.
   ────────────────────────────────────────────────────────────── */

function initCursorSections() {
  const follower = document.getElementById('cursor-follower');
  if (!follower) return;

  document.querySelectorAll('[data-cursor-label]').forEach(section => {
    const label = section.dataset.cursorLabel;

    section.addEventListener('mouseenter', () => {
      follower.dataset.label = label;
      document.body.classList.add('cursor-label-active');
    });

    section.addEventListener('mouseleave', () => {
      follower.dataset.label = '';
      document.body.classList.remove('cursor-label-active');
    });
  });
}


/* ──────────────────────────────────────────────────────────────
   D. TRANSIÇÃO DE PÁGINA
   ──────────────────────────────────────────────────────────────
   Links com [data-transition] fazem a sobreposição deslizar
   para baixo cobrindo a tela antes de navegar.
   Na página destino (projeto.html), o overlay sai para cima.
   ────────────────────────────────────────────────────────────── */

function initPageTransitions() {
  const overlay = document.getElementById('page-transition');
  if (!overlay) return;

  // Usa delegação de eventos para capturar também links injetados dinamicamente
  document.addEventListener('click', e => {
    const link = e.target.closest('[data-transition]');
    if (!link) return;

    const href = link.getAttribute('href');
    if (!href || href === '#') return;

    e.preventDefault();

    // Overlay desliza para cima desde fora da tela (yPercent: 100 → 0)
    gsap.set(overlay, { yPercent: 100 });
    gsap.to(overlay, {
      yPercent: 0,
      duration: 0.7,
      ease: 'power4.inOut',
      onComplete: () => { window.location.href = href; }
    });
  });
}


/* ──────────────────────────────────────────────────────────────
   E. FORMULÁRIO DE CONTATO
   ──────────────────────────────────────────────────────────────
   POST /api/contact com validação client-side.
   Feedback visual de loading, sucesso e erro.
   ────────────────────────────────────────────────────────────── */

function initContactForm() {
  const form     = document.getElementById('contact-form');
  const statusEl = document.getElementById('form-status');
  if (!form || !statusEl) return;

  form.addEventListener('submit', async e => {
    e.preventDefault();

    const submitBtn  = form.querySelector('.form-submit');
    const submitText = form.querySelector('.form-submit-text');

    const name    = form.querySelector('[name="name"]')?.value.trim()    || '';
    const email   = form.querySelector('[name="email"]')?.value.trim()   || '';
    const message = form.querySelector('[name="message"]')?.value.trim() || '';
    const projectType = form.querySelector('[name="projectType"]')?.value || '';
    const budget      = form.querySelector('[name="budget"]')?.value      || '';

    if (!name || !email || !message) {
      showStatus('Por favor, preencha os campos obrigatórios (*).', 'error');
      return;
    }

    submitText.textContent = 'Enviando...';
    submitBtn.disabled = true;
    statusEl.className = 'form-status';
    statusEl.textContent = '';

    try {
      const res  = await fetch('/api/contact', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ name, email, projectType, budget, message }),
      });
      const data = await res.json();

      if (res.ok) {
        showStatus('Mensagem enviada! Retornaremos em breve.', 'success');
        form.reset();
        submitText.textContent = 'Mensagem enviada ✓';
      } else {
        throw new Error(data.error || 'Erro desconhecido');
      }
    } catch {
      showStatus('Ocorreu um erro. Tente novamente ou use o email de contato.', 'error');
      submitText.textContent = 'Enviar mensagem';
      submitBtn.disabled = false;
    }
  });

  function showStatus(msg, type) {
    statusEl.textContent = msg;
    statusEl.className   = `form-status ${type}`;
    gsap.from(statusEl, { opacity: 0, y: 8, duration: 0.4, ease: 'power2.out' });
  }
}
