# Guía de Habilitación y Control — Causas SIE-X

**SIE-X · Observatorio Astrofísico de Macaravita**  
*Fundación Edbertho Leal Quirós · Departamento de IT*

Este documento define las condiciones obligatorias que deben verificarse antes de activar recaudo real en la sección **Causas SIE-X** (`#causas-siex`) de [`index.html`](../index.html).

---

## 1. Estado actual de la arquitectura

- **Recaudo deshabilitado por defecto:** `paymentsEnabled: false` en [`js/causas-config.js`](../js/causas-config.js).
- **Ejemplo ilustrativo claramente identificado:** la ficha *"Ayúdanos a acercar la astronomía a más niños"* (`USD 500` / `USD 175` / `35%`) está marcada explícitamente como **modelo ilustrativo con cifras ficticias** y nunca como campaña activa.
- **Cero promesas tributarias:** la interfaz no anuncia deducciones ni beneficios tributarios.

---

## 2. Lista de verificación previa (jurídica, contable e institucional)

Antes de habilitar cualquier pasarela o enlace de pago, la Fundación y sus asesores deben validar por escrito:

1. Entidad receptora y titularidad verificada de la cuenta bancaria.
2. Tratamiento contable y conciliación por causa específica.
3. Recibos o certificados que procedan legalmente.
4. Tratamiento tributario aplicable (no anunciar beneficios tributarios sin concepto jurídico y contable).
5. Política de protección de datos personales (habeas data).
6. Controles de prevención de fraude y validación de origen de fondos.
7. Términos de uso del espacio **Causas SIE-X**.
8. Reglas claras para excedentes, metas no alcanzadas o cancelación de la iniciativa.
9. Aprobación escrita del responsable institucional junto con los datos de la pasarela o entidad financiera.

---

## 3. Estructura obligatoria de cada causa real en `js/causas-config.js`

Cada ficha que se publique como campaña real debe completar obligatoriamente los 9 campos:

1. Nombre de la causa y resumen en lenguaje sencillo.
2. Necesidad que busca resolver y población beneficiaria.
3. Resultado concreto que se financiará.
4. Presupuesto desglosado y meta total.
5. Monto recaudado, monto pendiente y fecha de actualización.
6. Plazo de financiación y responsable de ejecución.
7. Mecanismo autorizado de recepción y administración del aporte.
8. Reglas para excedentes, metas no alcanzadas o cancelación de la iniciativa.
9. Reporte final con comprobantes y evidencias de ejecución.
