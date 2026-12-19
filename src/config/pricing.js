/**
 * CONFIGURACIÓN DE LA CASITA — Precios, medidas y contacto
 * ---------------------------------------------------------
 * Editá los valores de este archivo para actualizar los presupuestos
 * en toda la página sin tocar el código de la interfaz.
 */
export const STORE_CONFIG = {
  brandName: 'LA CASITA',
  contactName: 'Joaquina Saenz Valiente',
  displayPhone: '15-3367-7830',
  // Formato internacional sin "+" ni espacios (ej. 54911 + número sin 15)
  whatsappNumber: '5491133677830',
  fabricWidthCm: 150,
  composition: '100% Poliéster con tratamiento antimanchas',
  careRules: [
    'Fácil lavado en casa',
    'Se pueden planchar',
    'Resistentes para uso diario',
    'No lavar con blanqueadores (dañan el tratamiento antimanchas)',
  ],
};

export const PRICING_CONFIG = {
  // Cambiar a false cuando Joaquina cargue los valores definitivos vigentes
  isExamplePricing: true,
  currencyLocale: 'es-AR',
  currencySymbol: '$',

  // Regla base de cálculo (nunca se muestra como "precio por metro" crudo al cliente)
  pricePerLinearMeter: 14500,
  sewingBaseCost: 4500,

  // Márgenes físicos de confección
  defaultDropCm: 25,
  minDropCm: 15,
  maxDropCm: 40,
  hemAllowanceCm: 6,
  roundingStep: 500,

  // Multiplicadores opcionales si alguna tela tiene precio diferencial
  tierMultipliers: {
    standard: 1.0,
    especial: 1.15,
  },
};

export const QUICK_PRESETS = [
  { label: '4 pers.', shape: 'rectangular', lengthCm: 140, widthCm: 80, dropCm: 25 },
  { label: '6 pers.', shape: 'rectangular', lengthCm: 180, widthCm: 90, dropCm: 25 },
  { label: '8 pers.', shape: 'rectangular', lengthCm: 220, widthCm: 100, dropCm: 25 },
  { label: 'Cuadrada', shape: 'cuadrada', sideCm: 100, dropCm: 25 },
];

/**
 * SINCRONIZACIÓN OPCIONAL CON GOOGLE SHEETS (sin código ni servidor)
 * ------------------------------------------------------------------
 * Pegá acá las URLs de "Archivo → Compartir → Publicar en la web → CSV".
 * Si quedan vacías, la página usa los valores locales de este archivo.
 * Ver guía paso a paso en GUIA_JOAQUINA.md.
 */
export const SHEET_CONFIG = {
  pricingCsvUrl: '',
  stockCsvUrl: '',
};
