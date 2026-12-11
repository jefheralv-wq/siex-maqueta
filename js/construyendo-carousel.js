/**
 * SIE-X · Selección 3: ¿Qué estamos construyendo?
 * Carrusel interactivo de recuadros holográficos Liquid Glass + espectro de fondo a 60 fps.
 */
(() => {
  'use strict';

  const section = document.getElementById('que-construimos');
  if (!section) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const dom = {
    stage: document.getElementById('construyendo-stage'),
    cards: Array.from(section.querySelectorAll('.holo-card')),
    tabs: Array.from(section.querySelectorAll('.construyendo-tab')),
    dots: Array.from(section.querySelectorAll('.carousel-dot')),
    btnPrev: document.getElementById('carousel-prev'),
    btnNext: document.getElementById('carousel-next'),
    btnAuto: document.getElementById('carousel-autoplay'),
    iconAutoPause: document.getElementById('carousel-icon-pause'),
    iconAutoPlay: document.getElementById('carousel-icon-play'),
    status: document.getElementById('carousel-status'),
    waveCanvas: document.getElementById('construyendo-wave-canvas'),
  };

  const total = dom.cards.length;
  if (!total) return;

  const AUTO_INTERVAL_MS = 5600;

  const state = {
    activeIndex: 0,
    isAutoPlaying: !prefersReducedMotion.matches,
    isHovering: false,
    isVisible: false,
    autoTimer: null,
    pointerStartX: null,
    pointerStartY: null,
  };

  /* ------------------------------------------------------------------------
     1. Posicionamiento circular de tarjetas (-2, -1, 0, +1, +2)
     ------------------------------------------------------------------------ */
  function signedCircularDelta(index, active, count) {
    let d = index - active;
    const half = Math.floor(count / 2);
    if (d > half) d -= count;
    if (d < -half) d += count;
    return d;
  }

  function renderCarousel() {
    dom.cards.forEach((card, idx) => {
      const delta = signedCircularDelta(idx, state.activeIndex, total);
      card.setAttribute('data-pos', String(delta));
      card.setAttribute('aria-hidden', delta === 0 ? 'false' : 'true');
      card.tabIndex = delta === 0 ? 0 : -1;
    });

    dom.tabs.forEach((tab, idx) => {
      const active = idx === state.activeIndex;
      tab.setAttribute('aria-selected', String(active));
    });

    dom.dots.forEach((dot, idx) => {
      const active = idx === state.activeIndex;
      dot.setAttribute('aria-selected', String(active));
    });

    if (dom.status) {
      dom.status.textContent = `0${state.activeIndex + 1} / 0${total}`;
    }
  }

  function goTo(nextIndex) {
    state.activeIndex = ((nextIndex % total) + total) % total;
    renderCarousel();
    restartAutoTimer();
  }

  function next() {
    goTo(state.activeIndex + 1);
  }

  function prev() {
    goTo(state.activeIndex - 1);
  }

  function tr(key, fallback) {
    return window.SIEXI18n ? window.SIEXI18n.t(key) : fallback;
  }

  /* ------------------------------------------------------------------------
     2. Auto-avance suave (se pausa al interactuar o al salir de pantalla)
     ------------------------------------------------------------------------ */
  function syncAutoIcon() {
    if (!dom.btnAuto) return;
    dom.btnAuto.setAttribute('aria-pressed', String(!state.isAutoPlaying));
    dom.btnAuto.setAttribute(
      'aria-label',
      state.isAutoPlaying
        ? tr('carousel.pause', 'Pausar recorrido automático')
        : tr('carousel.resume', 'Activar recorrido automático')
    );
    if (dom.iconAutoPause) dom.iconAutoPause.hidden = !state.isAutoPlaying;
    if (dom.iconAutoPlay) dom.iconAutoPlay.hidden = state.isAutoPlaying;
  }

  function clearAutoTimer() {
    if (state.autoTimer) {
      window.clearInterval(state.autoTimer);
      state.autoTimer = null;
    }
  }

  function restartAutoTimer() {
    clearAutoTimer();
    if (!state.isAutoPlaying || state.isHovering || !state.isVisible) return;
    state.autoTimer = window.setInterval(() => {
      if (!document.hidden && !state.isHovering && state.isVisible) {
        state.activeIndex = (state.activeIndex + 1) % total;
        renderCarousel();
      }
    }, AUTO_INTERVAL_MS);
  }

  /* ------------------------------------------------------------------------
     3. Espectro científico animado de fondo (Canvas 2D — paleta oficial)
     ------------------------------------------------------------------------ */
  const ctx = dom.waveCanvas ? dom.waveCanvas.getContext('2d', { alpha: true }) : null;
  let cw = 0;
  let ch = 0;
  let rafId = null;

  function resizeWaveCanvas() {
    if (!dom.waveCanvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = dom.waveCanvas.getBoundingClientRect();
    cw = Math.max(1, Math.floor(rect.width));
    ch = Math.max(1, Math.floor(rect.height));
    dom.waveCanvas.width = Math.floor(cw * dpr);
    dom.waveCanvas.height = Math.floor(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawSpectrumFrame(ts) {
    if (!ctx || !state.isVisible) {
      rafId = null;
      return;
    }

    ctx.clearRect(0, 0, cw, ch);
    const t = ts * 0.001;
    const midY = ch * 0.56;
    const isNature = state.activeIndex === 2 || state.activeIndex === 4;

    // Barras espectrales suaves inspiradas en la referencia (Noche / Azul / Verde / Bruma)
    const barSpacing = 12;
    const barCount = Math.floor(cw / barSpacing);
    for (let i = 0; i < barCount; i++) {
      const u = i / Math.max(1, barCount - 1);
      const env = Math.sin(u * Math.PI);
      const cluster =
        0.5 +
        0.5 * Math.sin(u * 14 + t * 0.7 + state.activeIndex * 1.1) *
          Math.cos(u * 29 - t * 0.45);
      const spike = Math.pow(Math.max(0, cluster), 2.4);
      const amp = (10 + spike * 78) * env;

      const x = i * barSpacing + 4;
      ctx.fillStyle =
        isNature && i % 5 === 0
          ? 'rgba(0, 147, 69, 0.22)'
          : i % 9 === 0
            ? 'rgba(234, 241, 251, 0.16)'
            : 'rgba(7, 84, 188, 0.24)';
      ctx.fillRect(x, midY - amp * 0.5, 2, amp);
    }

    // Dos ondas armónicas delgadas que cruzan el fondo detrás de la tarjeta activa
    const waves = [
      { color: 'rgba(7, 84, 188, 0.32)', amp: 24, freq: 2.2, speed: 0.75, width: 1.4 },
      {
        color: isNature ? 'rgba(0, 147, 69, 0.26)' : 'rgba(234, 241, 251, 0.16)',
        amp: 16,
        freq: 3.1,
        speed: -0.55,
        width: 1.1,
      },
    ];

    for (const w of waves) {
      ctx.beginPath();
      const steps = 64;
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const x = u * cw;
        const fade = Math.sin(u * Math.PI);
        const y =
          midY +
          (Math.sin(u * Math.PI * w.freq + t * w.speed + state.activeIndex) * w.amp +
            Math.cos(u * Math.PI * 4.5 - t * 0.4) * (w.amp * 0.35)) *
            fade;
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = w.color;
      ctx.lineWidth = w.width;
      ctx.stroke();
    }

    if (!prefersReducedMotion.matches) {
      rafId = window.requestAnimationFrame(drawSpectrumFrame);
    } else {
      rafId = null;
    }
  }

  function startWaveLoop() {
    if (!ctx || rafId) return;
    resizeWaveCanvas();
    rafId = window.requestAnimationFrame(drawSpectrumFrame);
  }

  function stopWaveLoop() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  /* ------------------------------------------------------------------------
     4. Eventos de interacción (clic, teclado, swipe táctil y visibilidad)
     ------------------------------------------------------------------------ */
  function bindEvents() {
    dom.cards.forEach((card, idx) => {
      card.addEventListener('click', () => {
        if (idx !== state.activeIndex) {
          goTo(idx);
        }
      });
    });

    dom.tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => goTo(idx));
    });

    dom.dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => goTo(idx));
    });

    if (dom.btnPrev) dom.btnPrev.addEventListener('click', prev);
    if (dom.btnNext) dom.btnNext.addEventListener('click', next);

    if (dom.btnAuto) {
      dom.btnAuto.addEventListener('click', () => {
        state.isAutoPlaying = !state.isAutoPlaying;
        syncAutoIcon();
        restartAutoTimer();
      });
    }

    // Pausa automática al pasar el cursor sobre el escenario
    if (dom.stage) {
      dom.stage.addEventListener('mouseenter', () => {
        state.isHovering = true;
        clearAutoTimer();
      });
      dom.stage.addEventListener('mouseleave', () => {
        state.isHovering = false;
        restartAutoTimer();
      });

      // Swipe táctil / arrastre horizontal fluido
      dom.stage.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;
        state.pointerStartX = e.clientX;
        state.pointerStartY = e.clientY;
      });

      dom.stage.addEventListener('pointerup', (e) => {
        if (state.pointerStartX === null) return;
        const dx = e.clientX - state.pointerStartX;
        const dy = e.clientY - state.pointerStartY;
        state.pointerStartX = null;
        state.pointerStartY = null;

        if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          if (dx < 0) next();
          else prev();
        }
      });
    }

    section.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        next();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prev();
      }
    });

    window.addEventListener('resize', resizeWaveCanvas, { passive: true });
    window.addEventListener('siex:langchange', syncAutoIcon);

    // Observar visibilidad real en pantalla para eficiencia energética y GPU
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          state.isVisible = Boolean(entry && entry.isIntersecting);
          if (state.isVisible) {
            startWaveLoop();
            restartAutoTimer();
          } else {
            stopWaveLoop();
            clearAutoTimer();
          }
        },
        { threshold: 0.15 }
      );
      observer.observe(section);
    } else {
      state.isVisible = true;
      startWaveLoop();
      restartAutoTimer();
    }
  }

  renderCarousel();
  syncAutoIcon();
  bindEvents();
})();
