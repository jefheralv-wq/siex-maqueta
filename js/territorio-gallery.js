/**
 * SIE-X · Visor ampliado accesible (Lightbox Liquid Glass)
 * Soporta galerías agrupadas (p. ej. "cielo" y "comunidad") con teclado y flechas.
 */
(() => {
  'use strict';

  const triggers = Array.from(document.querySelectorAll('[data-sky-src]'));
  const lightbox = document.getElementById('sky-lightbox');
  if (!triggers.length || !lightbox) return;

  const imgEl = document.getElementById('sky-lightbox-img');
  const titleEl = document.getElementById('sky-lightbox-title');
  const counterEl = document.getElementById('sky-lightbox-counter');
  const btnClose = document.getElementById('sky-lightbox-close');
  const btnPrev = document.getElementById('sky-lightbox-prev');
  const btnNext = document.getElementById('sky-lightbox-next');

  const groups = new Map();
  triggers.forEach((btn) => {
    const groupName = btn.getAttribute('data-gallery-group') || 'default';
    if (!groups.has(groupName)) groups.set(groupName, []);
    const list = groups.get(groupName);
    const indexInGroup = list.length;
    list.push({
      el: btn,
      src: btn.getAttribute('data-sky-src') || '',
    });
    btn.addEventListener('click', () => open(groupName, indexInGroup, btn));
  });

  let activeItems = [];
  let current = 0;
  let lastTrigger = null;

  function render() {
    const item = activeItems[current];
    if (!item) return;
    const alt = item.el ? item.el.getAttribute('data-sky-alt') || '' : '';
    const caption = item.el ? item.el.getAttribute('data-sky-caption') || '' : '';
    if (imgEl) {
      imgEl.src = item.src;
      imgEl.alt = alt;
    }
    if (titleEl) titleEl.textContent = caption;
    if (counterEl) {
      const idxStr = String(current + 1).padStart(2, '0');
      const totalStr = String(activeItems.length).padStart(2, '0');
      counterEl.textContent = `${idxStr} / ${totalStr}`;
    }
    const isSingle = activeItems.length <= 1;
    if (btnPrev) btnPrev.hidden = isSingle;
    if (btnNext) btnNext.hidden = isSingle;
  }

  function open(groupName, index, triggerEl) {
    activeItems = groups.get(groupName) || [];
    if (!activeItems.length) return;
    current = ((index % activeItems.length) + activeItems.length) % activeItems.length;
    lastTrigger = triggerEl || null;
    render();
    lightbox.hidden = false;
    if (btnClose) btnClose.focus();
  }

  function close() {
    lightbox.hidden = true;
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  }

  function step(delta) {
    if (!activeItems.length) return;
    current = ((current + delta) % activeItems.length + activeItems.length) % activeItems.length;
    render();
  }

  if (btnClose) btnClose.addEventListener('click', close);
  if (btnPrev) btnPrev.addEventListener('click', () => step(-1));
  if (btnNext) btnNext.addEventListener('click', () => step(1));

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) close();
  });

  window.addEventListener('siex:langchange', () => {
    if (!lightbox.hidden) render();
  });

  window.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      step(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      step(-1);
    }
  });
})();
