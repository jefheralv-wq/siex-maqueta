/**
 * SIE-X · Centro de Formularios Institucionales (Sección Contacto)
 *
 * Formularios soportados:
 * 1. contacto   — Contacto general (con consentimiento y antispam humano + honeypot)
 * 2. participa  — Participa
 * 3. iniciativa — Propón una iniciativa
 * 4. alianzas   — Alianzas
 * 5. prensa     — Prensa
 * 6. boletin    — Boletín (con consentimiento y mecanismo de baja inmediata)
 */
(() => {
  'use strict';

  window.SIEXFormsConfig = Object.freeze({
    contactEmail: 'contacto@proyectosiex.org',
    endpointUrl: '', // Configurar URL REST / webhook cuando IT active envío directo por backend
  });

  const section = document.getElementById('contacto');
  if (!section) return;

  function tr(key, params, fallback) {
    return window.SIEXI18n ? window.SIEXI18n.t(key, params) : fallback;
  }

  const tabs = Array.from(section.querySelectorAll('.contacto-tab[data-form-tab]'));
  const panels = Array.from(section.querySelectorAll('.contacto-form-panel[data-form-panel]'));
  const forms = Array.from(section.querySelectorAll('form.siex-form'));
  const deepLinkButtons = Array.from(document.querySelectorAll('[data-open-form]'));

  /* ------------------------------------------------------------------------
     1. Cambio de pestaña del formulario activo + soporte teclado
     ------------------------------------------------------------------------ */
  function selectFormTab(formId, shouldFocus) {
    let matched = false;
    tabs.forEach((tab) => {
      const active = tab.getAttribute('data-form-tab') === formId;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active) {
        matched = true;
        if (shouldFocus) tab.focus();
      }
    });

    if (!matched) return;

    panels.forEach((panel) => {
      const active = panel.getAttribute('data-form-panel') === formId;
      panel.hidden = !active;
    });
  }

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => {
      const id = tab.getAttribute('data-form-tab');
      if (id) selectFormTab(id, false);
    });

    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        const nextTab = tabs[(idx + 1) % tabs.length];
        selectFormTab(nextTab.getAttribute('data-form-tab'), true);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const prevTab = tabs[(idx - 1 + tabs.length) % tabs.length];
        selectFormTab(prevTab.getAttribute('data-form-tab'), true);
      }
    });
  });

  // Enlaces desde otras secciones que abren un formulario específico en #contacto
  deepLinkButtons.forEach((el) => {
    el.addEventListener('click', () => {
      const targetForm = el.getAttribute('data-open-form');
      if (targetForm) {
        selectFormTab(targetForm, false);
      }
    });
  });

  /* ------------------------------------------------------------------------
     2. Desafío antispam humano ligero para "Contacto general"
     ------------------------------------------------------------------------ */
  const challengeLabel = document.getElementById('antispam-question');
  const challengeInput = document.getElementById('cg-antispam');
  const challengeRefresh = document.getElementById('btn-refresh-antispam');
  let challengeA = 4;
  let challengeB = 3;
  let expectedAnswer = 7;

  function renderAntispamPrompt() {
    if (challengeLabel) {
      challengeLabel.textContent = tr(
        'form.antispamPrompt',
        { a: challengeA, b: challengeB },
        `Verificación antispam: ¿Cuánto es ${challengeA} + ${challengeB}?`
      );
    }
  }

  function generateAntispamChallenge() {
    challengeA = Math.floor(Math.random() * 7) + 2; // 2..8
    challengeB = Math.floor(Math.random() * 6) + 1; // 1..6
    expectedAnswer = challengeA + challengeB;
    renderAntispamPrompt();
    if (challengeInput) {
      challengeInput.value = '';
    }
  }

  if (challengeRefresh) {
    challengeRefresh.addEventListener('click', generateAntispamChallenge);
  }
  generateAntispamChallenge();

  /* ------------------------------------------------------------------------
     3. Serialización, validación y envío de cada formulario
     ------------------------------------------------------------------------ */
  function buildSummary(form) {
    const formTitle =
      form.getAttribute('data-form-title') || tr('form.defaultTitle', null, 'Solicitud SIE-X');
    const isEn = window.SIEXI18n && window.SIEXI18n.getLang() === 'en';
    const data = new FormData(form);
    const lines = [
      tr('form.summaryHeader', { title: formTitle }, `Formulario: ${formTitle}`),
      '----------------------------------------',
    ];
    for (const [key, value] of data.entries()) {
      if (key === 'website_hp' || key === 'antispam') continue;
      let strVal = String(value).trim();
      if (!strVal) continue;
      let displayKey = key;
      const ctrl = form.elements.namedItem(key);
      if (ctrl && ctrl.nodeType === 1) {
        if (ctrl.id) {
          const lbl = form.querySelector(`label[for="${ctrl.id}"]`);
          if (lbl) {
            displayKey = lbl.textContent.replace(/\s*\*\s*$/, '').trim();
          }
        }
        if (ctrl.tagName === 'SELECT' && ctrl.selectedIndex >= 0) {
          const opt = ctrl.options[ctrl.selectedIndex];
          if (opt && opt.textContent) strVal = opt.textContent.trim();
        } else if (ctrl.type === 'checkbox' && isEn) {
          displayKey = key === 'Autorización' ? 'Authorization' : 'Consent';
          strVal = 'Authorized';
        }
      }
      lines.push(`${displayKey}: ${strVal}`);
    }
    return lines.join('\n');
  }

  const activeFeedbacks = new Map();

  function showFeedback(box, key, params, fallback, isError) {
    if (!box) return;
    activeFeedbacks.set(box, { key, params, fallback });
    box.textContent = tr(key, params, fallback);
    box.classList.toggle('siex-form-feedback--error', Boolean(isError));
    box.hidden = false;
  }

  forms.forEach((form) => {
    const copyBtn = form.querySelector('[data-action="copy-summary"]');
    const feedbackBox = form.querySelector('.siex-form-feedback');

    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const text = buildSummary(form);
        const email = window.SIEXFormsConfig.contactEmail;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard
            .writeText(text)
            .then(() => {
              showFeedback(
                feedbackBox,
                'form.copySuccess',
                { email },
                `Resumen copiado al portapapeles. Puedes enviarlo a ${email}.`,
                false
              );
            })
            .catch(() => {
              showFeedback(
                feedbackBox,
                'form.copyError',
                { email },
                `No fue posible copiar automáticamente. Envía tu solicitud a ${email}.`,
                true
              );
            });
        }
      });
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      // 1. Verificar campo honeypot antispam
      const hp = form.querySelector('input[name="website_hp"]');
      if (hp && hp.value.trim() !== '') {
        return;
      }

      // 2. Validar reto antispam si el formulario lo incluye (Contacto general)
      const antispamField = form.querySelector('input[name="antispam"]');
      if (antispamField) {
        const val = Number(antispamField.value.trim());
        if (!Number.isFinite(val) || val !== expectedAnswer) {
          showFeedback(
            feedbackBox,
            'form.antispamError',
            null,
            'La respuesta de verificación antispam no coincide. Intenta nuevamente.',
            true
          );
          antispamField.focus();
          return;
        }
      }

      const formTitle =
        form.getAttribute('data-form-title') || tr('form.defaultTitle', null, 'Contacto SIE-X');
      const summary = buildSummary(form);
      const email = window.SIEXFormsConfig.contactEmail;

      // 3. Si IT configuró un endpoint REST, enviar por POST JSON
      if (window.SIEXFormsConfig.endpointUrl) {
        fetch(window.SIEXFormsConfig.endpointUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            form: formTitle,
            payload: Object.fromEntries(new FormData(form).entries()),
          }),
        })
          .then((res) => {
            if (!res.ok) throw new Error('HTTP ' + res.status);
            showFeedback(
              feedbackBox,
              'form.postSuccess',
              null,
              'Tu solicitud fue registrada correctamente. Gracias por escribir a SIE-X.',
              false
            );
            form.reset();
            if (antispamField) generateAntispamChallenge();
          })
          .catch(() => {
            showFeedback(
              feedbackBox,
              'form.postError',
              { email },
              `No se pudo enviar automáticamente. Usa el correo ${email} o copia el resumen.`,
              true
            );
          });
        return;
      }

      // 4. Modo estático institucional: abrir borrador estructurado hacia contacto@proyectosiex.org
      const subject = encodeURIComponent(`SIE-X · ${formTitle}`);
      const body = encodeURIComponent(summary);
      window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
      showFeedback(
        feedbackBox,
        'form.mailtoReady',
        { title: formTitle, email },
        `Se preparó tu envío de "${formTitle}" para ${email}. Si usas correo web, también puedes pulsar "Copiar resumen".`,
        false
      );
      if (antispamField) generateAntispamChallenge();
    });
  });

  /* ------------------------------------------------------------------------
     4. Mecanismo explícito de baja del boletín
     ------------------------------------------------------------------------ */
  const btnBaja = document.getElementById('btn-boletin-baja');
  const inputBaja = document.getElementById('boletin-baja-email');
  const feedbackBaja = document.getElementById('boletin-baja-feedback');

  if (btnBaja && inputBaja && feedbackBaja) {
    btnBaja.addEventListener('click', () => {
      const email = inputBaja.value.trim();
      const emailTo = window.SIEXFormsConfig.contactEmail;
      if (!email || !email.includes('@')) {
        showFeedback(
          feedbackBaja,
          'form.unsubInvalid',
          null,
          'Ingresa un correo válido para gestionar la baja del boletín.',
          true
        );
        inputBaja.focus();
        return;
      }
      const subject = encodeURIComponent(
        tr('form.unsubSubject', null, 'SIE-X · Solicitud de baja del boletín')
      );
      const body = encodeURIComponent(
        tr(
          'form.unsubBody',
          { email },
          `Solicito la baja inmediata del boletín informativo de SIE-X para el correo: ${email}`
        )
      );
      window.location.href = `mailto:${emailTo}?subject=${subject}&body=${body}`;
      showFeedback(
        feedbackBaja,
        'form.unsubReady',
        { email, emailTo },
        `Se preparó la solicitud de baja para ${email} dirigida a ${emailTo}.`,
        false
      );
    });
  }

  /* Actualizar reto antispam y mensajes visibles al cambiar de idioma */
  window.addEventListener('siex:langchange', () => {
    renderAntispamPrompt();
    activeFeedbacks.forEach((info, box) => {
      if (!box.hidden) {
        box.textContent = tr(info.key, info.params, info.fallback);
      }
    });
  });
})();
