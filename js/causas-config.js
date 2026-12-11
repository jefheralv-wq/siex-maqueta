/**
 * SIE-X · Configuración técnica y control de cumplimiento para "Causas SIE-X"
 *
 * IMPORTANTE — CONTROL INSTITUCIONAL:
 * - Mantener `paymentsEnabled: false` hasta recibir aprobación escrita del
 *   responsable institucional de la Fundación Edbertho Leal Quirós y los datos
 *   verificados de la pasarela o entidad financiera autorizada.
 * - NO publicar la ficha ilustrativa como campaña real de recaudo.
 * - NO anunciar beneficios tributarios sin validación jurídica y contable.
 */
window.SIEXCausasConfig = Object.freeze({
  /* Interruptor maestro de pagos (solo habilitar con autorización escrita) */
  paymentsEnabled: false,
  /* Cambiar a `false` antes de salir a producción para ocultar la ficha de ejemplo */
  showIllustrativeDemo: true,
  approvalReference: null,
  approvedAt: null,

  /* Datos de pasarela autorizada (diligenciar únicamente tras aprobación) */
  gateway: Object.freeze({
    providerName: '',
    checkoutBaseUrl: '',
    receivingEntity: 'Fundación Edbertho Leal Quirós',
    contactEmail: 'contacto@proyectosiex.org',
  }),

  /* Ficha ilustrativa de demostración (cifras ficticias — NO es campaña real) */
  illustrativeCause: Object.freeze({
    isIllustrative: true,
    nombre: 'Ayúdanos a acercar la astronomía a más niños',
    resumen:
      'Facilitar que más niños y jóvenes de Macaravita tengan acceso a experiencias de observación astronómica, aprendizaje y divulgación científica.',
    usoPrevisto:
      'Materiales educativos, recursos didácticos y elementos necesarios para jornadas de formación y observación.',
    moneda: 'USD',
    meta: 500,
    recaudado: 175,
    pendiente: 325,
    avancePct: 35,
    notaFicticia:
      'Meta de financiación ilustrativa: USD 500. Recaudado ilustrativo: USD 175. Avance ilustrativo: 35%. Estas cifras son ficticias y solo muestran cómo podría presentarse la información.',
  }),

  /* Esquema de referencia para futuras causas reales aprobadas */
  activeCauses: Object.freeze([
    /*
    {
      id: 'semillero-cientifico-01',
      nombre: 'Equipemos nuestro semillero científico',
      resumen: '...',
      necesidad: '...',
      poblacionBeneficiaria: '...',
      resultadoConcreto: '...',
      presupuestoDesglosado: [{ concepto: '...', valor: 0 }],
      metaTotal: 0,
      montoRecaudado: 0,
      montoPendiente: 0,
      fechaActualizacion: 'YYYY-MM-DD',
      plazoFinanciacion: 'YYYY-MM-DD',
      responsableEjecucion: '...',
      mecanismoRecepcion: '...',
      reglasExcedentesCancelacion: '...',
      reporteFinalCompromiso: '...',
      paymentUrl: '',
    }
    */
  ]),
});
