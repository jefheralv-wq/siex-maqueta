/**
 * SIE-X · Motor de Interfaz de Entrada Pura (4,5 s automático sin botones) + Portal
 *
 * Responsabilidades:
 * 1. Reproducir únicamente la animación oficial limpia durante 4,5 s y pasar
 *    automáticamente a la página principal con un fundido suave.
 * 2. Permitir omitir al instante haciendo clic en la pantalla o pulsando Esc / Enter.
 * 3. Omitir automáticamente la intro si hay un enlace profundo con #ancla o reducción de movimiento.
 * 4. En repetición manual ("Intro"), mostrar solo un botón discreto de cierre (×) + clic/Esc.
 * 5. Gestionar el menú móvil desplegable, scroll-spy y modal de aviso de privacidad.
 */
(() => {
  'use strict';

  const CONFIG = Object.freeze({
    welcomeRevealMs: 3500,
    autoEnterDurationMs: 5700,
    maxWaitBeforeTimerMs: 1200,
    nominalDuration: 8.043,
    endGuard: 0.16,
    crossfadeDuration: 1.4,
    maxDpr: 2,
    palette: Object.freeze({
      azul: '#0754BC',
      verde: '#009345',
      noche: '#0A1B3D',
      oro: '#F2B632',
      bruma: '#EAF1FB',
    }),
  });

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const dom = {
    gate: document.getElementById('entry-gate'),
    stage: document.getElementById('entry-logo-stage'),
    videoA: document.getElementById('entry-video-a'),
    videoB: document.getElementById('entry-video-b'),
    canvas: document.getElementById('entry-stars-canvas'),
    rhythmBar: document.getElementById('entry-rhythm-bar'),
    btnCloseIntro: document.getElementById('btn-close-intro'),
    portalHeader: document.getElementById('portal-header'),
    btnMenuToggle: document.getElementById('btn-portal-menu'),
    navLinks: Array.from(document.querySelectorAll('.portal-nav-link')),
    sections: Array.from(document.querySelectorAll('#portal-shell main > section[id]')),
    returnIntroButtons: Array.from(document.querySelectorAll('[data-action="return-intro"]')),
    privacyTriggers: Array.from(document.querySelectorAll('[data-open-privacy]')),
    privacyModal: document.getElementById('privacidad-modal'),
    btnClosePrivacy: document.getElementById('btn-close-privacidad'),
  };

  if (!dom.videoA || !dom.videoB || !dom.canvas) return;

  const clamp = (v, min, max) => (v < min ? min : v > max ? max : v);
  const easeCosine = (t) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(t, 0, 1));

  function hasValidDeepLinkHash() {
    const hash = window.location.hash;
    if (!hash || hash.length < 2) return false;
    try {
      return Boolean(document.querySelector(hash));
    } catch (_) {
      return false;
    }
  }

  const shouldSkipInitialIntro = hasValidDeepLinkHash() || prefersReducedMotion.matches;

  const state = {
    duration: CONFIG.nominalDuration,
    active: dom.videoA,
    incoming: dom.videoB,
    activeLabel: 'A',
    isCrossfading: false,
    incomingFramePainted: false,
    crossfadeStartMs: 0,
    crossfadeProgress: 0,
    loopsCompleted: 0,
    hasEntered: shouldSkipInitialIntro,
    isReady: false,
    videosInitialized: false,
    autoEnterMode: !shouldSkipInitialIntro,
    welcomeShown: false,
    autoElapsedMs: 0,
    bootTimestampMs: performance.now(),
    lastFrameTs: 0,
    frameDeltas: [],
    fps: 60,
    avgFrameMs: 16.67,
  };

  function getEffectiveCycle() {
    return Math.max(2.5, state.duration - CONFIG.endGuard - CONFIG.crossfadeDuration);
  }

  function getTriggerTime() {
    return Math.max(1.5, state.duration - CONFIG.endGuard - CONFIG.crossfadeDuration);
  }

  /* ------------------------------------------------------------------------
     1. Motor de doble búfer sincronizado por fotograma (silencioso)
     ------------------------------------------------------------------------ */
  function prepareIncomingBuffer(videoEl) {
    videoEl.pause();
    videoEl.muted = true;
    videoEl.volume = 0;
    videoEl.style.opacity = '0';
    videoEl.classList.remove('entry-video--active');
    videoEl.classList.add('entry-video--incoming');
    try {
      if (videoEl.readyState >= 1) {
        videoEl.currentTime = 0;
      }
    } catch (_) {}
    state.incomingFramePainted = false;
  }

  function promoteIncomingToActive() {
    const oldActive = state.active;
    const newActive = state.incoming;

    newActive.classList.remove('entry-video--incoming');
    newActive.classList.add('entry-video--active');
    newActive.style.opacity = '1';

    state.active = newActive;
    state.incoming = oldActive;
    state.activeLabel = newActive === dom.videoA ? 'A' : 'B';
    state.isCrossfading = false;
    state.crossfadeProgress = 0;
    state.loopsCompleted += 1;

    prepareIncomingBuffer(state.incoming);
  }

  function safePlay(videoEl) {
    const p = videoEl.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {});
    }
  }

  function beginCrossfade(nowTs) {
    if (state.isCrossfading) return;
    state.isCrossfading = true;
    state.incomingFramePainted = false;
    state.crossfadeStartMs = nowTs;
    state.crossfadeProgress = 0;

    const inc = state.incoming;
    try {
      if (inc.currentTime > 0.05) {
        inc.currentTime = 0;
      }
    } catch (_) {}

    if (typeof inc.requestVideoFrameCallback === 'function') {
      inc.requestVideoFrameCallback(() => {
        state.incomingFramePainted = true;
      });
    }

    safePlay(inc);
  }

  function updateVideoLoop(nowTs, deltaMs) {
    if (state.hasEntered) return;

    const active = state.active;
    if (Number.isFinite(active.duration) && active.duration > 2) {
      state.duration = active.duration;
    }

    const curTime = active.currentTime || 0;
    const triggerTime = getTriggerTime();

    if (!state.isCrossfading && curTime >= triggerTime) {
      beginCrossfade(nowTs);
    }

    if (state.isCrossfading) {
      const hasFrame =
        state.incomingFramePainted ||
        (state.incoming.readyState >= 2 && state.incoming.currentTime > 0.015) ||
        nowTs - state.crossfadeStartMs > 160;

      if (!hasFrame) {
        state.crossfadeStartMs = nowTs;
        return;
      }

      const elapsedSec = (nowTs - state.crossfadeStartMs) / 1000;
      const rawProgress = clamp(elapsedSec / CONFIG.crossfadeDuration, 0, 1);
      const eased = easeCosine(rawProgress);

      state.crossfadeProgress = rawProgress;
      state.incoming.style.opacity = eased.toFixed(4);

      if (rawProgress >= 1) {
        promoteIncomingToActive();
      }
    }

    if (state.autoEnterMode) {
      const readyToCount =
        state.isReady || nowTs - state.bootTimestampMs >= CONFIG.maxWaitBeforeTimerMs;
      if (readyToCount && deltaMs > 0 && deltaMs < 250) {
        state.autoElapsedMs += deltaMs;
      }
      if (!state.welcomeShown && state.autoElapsedMs >= CONFIG.welcomeRevealMs) {
        state.welcomeShown = true;
        if (dom.gate) dom.gate.classList.add('is-welcome-phase');
      }
      const autoProgress = clamp(state.autoElapsedMs / CONFIG.autoEnterDurationMs, 0, 1);
      if (dom.rhythmBar) {
        dom.rhythmBar.style.transform = `scaleX(${autoProgress.toFixed(4)})`;
      }
      if (autoProgress >= 1) {
        enterPortal();
      }
      return;
    }

    const effective = getEffectiveCycle();
    const phase = clamp((curTime % effective) / effective, 0, 1);
    if (dom.rhythmBar) {
      dom.rhythmBar.style.transform = `scaleX(${phase.toFixed(4)})`;
    }
  }

  function markReady() {
    if (state.isReady) return;
    state.isReady = true;
    dom.stage.classList.add('is-ready');
  }

  function initVideos() {
    if (state.videosInitialized) return;
    state.videosInitialized = true;

    [dom.videoA, dom.videoB].forEach((vid) => {
      vid.muted = true;
      vid.volume = 0;
      vid.playsInline = true;
      vid.preload = 'auto';
      vid.loop = false;
      vid.disablePictureInPicture = true;
    });

    dom.videoA.addEventListener('loadedmetadata', () => {
      if (Number.isFinite(dom.videoA.duration) && dom.videoA.duration > 2) {
        state.duration = dom.videoA.duration;
      }
    });

    dom.videoA.addEventListener('loadeddata', markReady);
    dom.videoA.addEventListener('playing', markReady);
    if (dom.videoA.readyState >= 2) markReady();

    prepareIncomingBuffer(dom.videoB);
    safePlay(dom.videoA);
  }

  /* ------------------------------------------------------------------------
     2. Campo estelar periférico estable (0 interacción de cursor -> 0 titileo)
     ------------------------------------------------------------------------ */
  const ctx = dom.canvas.getContext('2d', { alpha: true });
  let canvasW = 0;
  let canvasH = 0;
  let stars = [];

  function buildStars() {
    const count = clamp(Math.round((canvasW * canvasH) / 22000), 32, 78);
    stars = Array.from({ length: count }, (_, i) => {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 24634.6345;
      const rx = s1 - Math.floor(s1);
      const ry = s2 - Math.floor(s2);
      const isBlue = i % 4 === 0;
      const isGold = i % 23 === 0;
      return {
        x: rx * canvasW,
        y: ry * canvasH,
        r: 0.65 + (i % 3) * 0.45,
        phase: (i / count) * Math.PI * 2,
        speed: 0.55 + (i % 4) * 0.2,
        color: isGold
          ? CONFIG.palette.oro
          : isBlue
            ? CONFIG.palette.azul
            : CONFIG.palette.bruma,
        baseAlpha: isGold ? 0.5 : isBlue ? 0.5 : 0.3 + (i % 4) * 0.1,
      };
    });
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, CONFIG.maxDpr);
    const rect = dom.canvas.getBoundingClientRect();
    canvasW = Math.max(1, Math.floor(rect.width));
    canvasH = Math.max(1, Math.floor(rect.height));
    dom.canvas.width = Math.floor(canvasW * dpr);
    dom.canvas.height = Math.floor(canvasH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildStars();
  }

  function drawStars(timeSec) {
    ctx.clearRect(0, 0, canvasW, canvasH);
    const omega = (Math.PI * 2) / CONFIG.nominalDuration;
    const phase = timeSec * omega;

    for (let i = 0; i < stars.length; i++) {
      const st = stars[i];
      const twinkle = 0.58 + 0.42 * Math.sin(phase * st.speed + st.phase);
      ctx.globalAlpha = st.baseAlpha * twinkle;
      ctx.fillStyle = st.color;
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  /* ------------------------------------------------------------------------
     3. Telemetría silenciosa + Bucle maestro rAF
     ------------------------------------------------------------------------ */
  function recordMetrics(nowTs) {
    let delta = 0;
    if (state.lastFrameTs > 0) {
      delta = nowTs - state.lastFrameTs;
      if (delta > 0 && delta < 250) {
        state.frameDeltas.push(delta);
        if (state.frameDeltas.length > 60) state.frameDeltas.shift();
        let sum = 0;
        for (let i = 0; i < state.frameDeltas.length; i++) sum += state.frameDeltas[i];
        state.avgFrameMs = sum / state.frameDeltas.length;
        state.fps = Math.min(240, Math.round(1000 / state.avgFrameMs));
      }
    }
    state.lastFrameTs = nowTs;

    window.SIEXHeroMetrics = {
      fps: state.fps,
      frameTimeMs: Number(state.avgFrameMs.toFixed(2)),
      autoEnterDurationSec: CONFIG.autoEnterDurationMs / 1000,
      autoEnterMode: state.autoEnterMode,
      autoElapsedSec: Number((state.autoElapsedMs / 1000).toFixed(2)),
      activeBuffer: state.activeLabel,
      isCrossfading: state.isCrossfading,
      loopsCompleted: state.loopsCompleted,
      hasEntered: state.hasEntered,
    };

    return delta;
  }

  function tick(nowTs) {
    const deltaMs = recordMetrics(nowTs);

    if (!state.hasEntered) {
      updateVideoLoop(nowTs, deltaMs);
      drawStars(nowTs / 1000);
    }

    window.requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------------
     4. Transición automática al portal, repetición manual, Scroll-Spy y Privacidad
     ------------------------------------------------------------------------ */
  function enterPortal(options = {}) {
    const { immediate = false } = options;
    if (state.hasEntered && !immediate) return;

    state.hasEntered = true;
    state.autoEnterMode = false;

    if (dom.btnCloseIntro) dom.btnCloseIntro.hidden = true;
    document.body.classList.remove('is-intro-pending', 'is-intro-active', 'is-gate-locked');

    if (immediate) {
      dom.gate.classList.add('is-entering', 'is-hidden');
      dom.gate.setAttribute('aria-hidden', 'true');
      dom.videoA.pause();
      dom.videoB.pause();
    } else {
      dom.gate.classList.add('is-entering');
      dom.gate.setAttribute('aria-hidden', 'true');
      window.setTimeout(() => {
        if (state.hasEntered) {
          dom.videoA.pause();
          dom.videoB.pause();
          dom.gate.classList.add('is-hidden');
        }
      }, 640);
    }

    updateScrollSpy();
    window.dispatchEvent(new CustomEvent('siex:enter'));
  }

  function returnToEntry() {
    state.hasEntered = false;
    state.autoEnterMode = true;
    state.autoElapsedMs = 0;
    state.welcomeShown = false;
    state.bootTimestampMs = performance.now();

    initVideos();
    try {
      if (state.active.readyState >= 1) state.active.currentTime = 0;
    } catch (_) {}

    document.body.classList.add('is-intro-active', 'is-gate-locked');
    window.scrollTo(0, 0);

    if (dom.btnCloseIntro) dom.btnCloseIntro.hidden = false;
    if (dom.rhythmBar) dom.rhythmBar.style.transform = 'scaleX(0)';

    dom.gate.classList.remove('is-hidden', 'is-welcome-phase');
    void dom.gate.offsetWidth;
    dom.gate.classList.remove('is-entering');
    dom.gate.removeAttribute('aria-hidden');

    resizeCanvas();
    safePlay(state.active);
    if (state.isCrossfading) safePlay(state.incoming);
  }

  function setActiveNavLink(sectionId) {
    dom.navLinks.forEach((link) => {
      const target = link.getAttribute('href');
      if (target === `#${sectionId}`) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function updateScrollSpy() {
    if (!state.hasEntered || !dom.sections.length) return;
    const offset = (dom.portalHeader ? dom.portalHeader.offsetHeight : 76) + 90;
    let currentId = dom.sections[0].id;
    for (let i = 0; i < dom.sections.length; i++) {
      const rect = dom.sections[i].getBoundingClientRect();
      if (rect.top <= offset) {
        currentId = dom.sections[i].id;
      }
    }
    setActiveNavLink(currentId);
  }

  function setMobileMenuOpen(open) {
    if (!dom.portalHeader || !dom.btnMenuToggle) return;
    dom.portalHeader.classList.toggle('is-menu-open', open);
    dom.btnMenuToggle.setAttribute('aria-expanded', String(open));
  }

  /* Modal de Aviso de Privacidad y Tratamiento de Datos */
  let lastPrivacyTrigger = null;

  function openPrivacyModal(triggerEl) {
    if (!dom.privacyModal) return;
    lastPrivacyTrigger = triggerEl || null;
    dom.privacyModal.hidden = false;
    if (dom.btnClosePrivacy) dom.btnClosePrivacy.focus();
  }

  function closePrivacyModal() {
    if (!dom.privacyModal) return;
    dom.privacyModal.hidden = true;
    if (lastPrivacyTrigger && typeof lastPrivacyTrigger.focus === 'function') {
      lastPrivacyTrigger.focus();
    }
  }

  function bindEvents() {
    window.addEventListener('resize', resizeCanvas, { passive: true });

    window.addEventListener(
      'scroll',
      () => {
        if (!dom.portalHeader || !state.hasEntered) return;
        dom.portalHeader.classList.toggle('is-scrolled', window.scrollY > 18);
        updateScrollSpy();
      },
      { passive: true }
    );

    // Clic en la pantalla de entrada o Esc/Enter cierra suavemente e ingresa de inmediato
    if (dom.gate) {
      dom.gate.addEventListener('click', () => enterPortal());
    }

    if (dom.btnCloseIntro) {
      dom.btnCloseIntro.addEventListener('click', (e) => {
        e.stopPropagation();
        enterPortal();
      });
    }

    window.addEventListener('keydown', (e) => {
      if (!state.hasEntered && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        enterPortal();
        return;
      }
      if (dom.privacyModal && !dom.privacyModal.hidden && e.key === 'Escape') {
        e.preventDefault();
        closePrivacyModal();
      }
    });

    if (dom.btnMenuToggle) {
      dom.btnMenuToggle.addEventListener('click', () => {
        const isOpen = dom.portalHeader && dom.portalHeader.classList.contains('is-menu-open');
        setMobileMenuOpen(!isOpen);
      });
    }

    dom.navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        const href = link.getAttribute('href') || '';
        if (href.startsWith('#')) {
          setActiveNavLink(href.slice(1));
        }
        setMobileMenuOpen(false);
      });
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        dom.videoA.pause();
        dom.videoB.pause();
      } else if (!state.hasEntered) {
        safePlay(state.active);
        if (state.isCrossfading) safePlay(state.incoming);
      }
    });

    dom.returnIntroButtons.forEach((btn) => {
      btn.addEventListener('click', returnToEntry);
    });

    dom.privacyTriggers.forEach((trigger) => {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        openPrivacyModal(trigger);
      });
    });

    if (dom.btnClosePrivacy) {
      dom.btnClosePrivacy.addEventListener('click', closePrivacyModal);
    }

    if (dom.privacyModal) {
      dom.privacyModal.addEventListener('click', (e) => {
        if (e.target === dom.privacyModal) closePrivacyModal();
      });
    }
  }

  /* ------------------------------------------------------------------------
     Inicialización
     ------------------------------------------------------------------------ */
  bindEvents();

  if (shouldSkipInitialIntro) {
    enterPortal({ immediate: true });
    if (hasValidDeepLinkHash()) {
      const targetEl = document.querySelector(window.location.hash);
      if (targetEl) {
        window.requestAnimationFrame(() => {
          targetEl.scrollIntoView({ behavior: 'auto', block: 'start' });
          updateScrollSpy();
        });
      }
    }
  } else {
    document.body.classList.remove('is-intro-pending');
    document.body.classList.add('is-intro-active', 'is-gate-locked');
    resizeCanvas();
    initVideos();
  }

  window.requestAnimationFrame(tick);
})();
