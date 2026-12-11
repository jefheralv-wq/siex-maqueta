/**
 * SIE-X · Controlador de estado de pagos de "Causas SIE-X"
 *
 * Lee window.SIEXCausasConfig y garantiza que ningún enlace o botón de cobro
 * quede activo mientras `paymentsEnabled !== true` o falte pasarela autorizada.
 */
(() => {
  'use strict';

  const cfg = window.SIEXCausasConfig;
  const demoCard = document.getElementById('causa-demo-card');
  const gateBadge = document.getElementById('causas-gate-status');
  const actionContainer = document.getElementById('causa-demo-action-box');
  if (!cfg) return;

  if (demoCard && cfg.showIllustrativeDemo === false) {
    demoCard.hidden = true;
  }

  if (!actionContainer) return;

  const isLiveAuthorized =
    cfg.paymentsEnabled === true &&
    Boolean(cfg.approvalReference) &&
    Boolean(cfg.gateway && cfg.gateway.checkoutBaseUrl);

  function tr(key, params, fallback) {
    return window.SIEXI18n ? window.SIEXI18n.t(key, params) : fallback;
  }

  let liveLinkLabel = null;

  function renderGateCopy() {
    if (!isLiveAuthorized) {
      if (gateBadge) {
        gateBadge.textContent = tr(
          'causas.paymentsDisabled',
          null,
          'Pagos deshabilitados · Validación institucional pendiente'
        );
      }
      return;
    }

    if (gateBadge) {
      const provider =
        (cfg.gateway && cfg.gateway.providerName) ||
        tr('causas.gatewayFallback', null, 'Habilitada');
      gateBadge.textContent = tr(
        'causas.gatewayAuthorized',
        { provider },
        `Pasarela autorizada: ${provider}`
      );
    }

    if (liveLinkLabel) {
      liveLinkLabel.textContent = tr('causas.supportCause', null, 'Apoyar esta causa');
    }
  }

  if (isLiveAuthorized) {
    const lockedBtn = document.getElementById('causa-locked-payment-btn');
    if (lockedBtn) {
      const link = document.createElement('a');
      link.className = 'siex-glass-btn siex-glass-btn--cta siex-glass-btn--sm';
      link.href = cfg.gateway.checkoutBaseUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      liveLinkLabel = document.createElement('span');
      link.appendChild(liveLinkLabel);
      lockedBtn.replaceWith(link);
    }
  }

  renderGateCopy();
  window.addEventListener('siex:langchange', renderGateCopy);
})();
