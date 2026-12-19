import { PRICING_CONFIG, STORE_CONFIG } from '../config/pricing.js';

const currencyFormatter = new Intl.NumberFormat(PRICING_CONFIG.currencyLocale, {
  maximumFractionDigits: 0,
});

export function formatARS(amount) {
  return `${PRICING_CONFIG.currencySymbol}${currencyFormatter.format(amount)}`;
}

function roundToStep(value, step) {
  if (!step || step <= 1) return Math.round(value);
  return Math.ceil(value / step) * step;
}

/**
 * Calcula el tamaño final del mantel y el presupuesto estimado a partir
 * de la forma/medidas de la mesa y la tela seleccionada.
 */
export function calculateQuote(tableState, fabric = null) {
  const { shape, lengthCm, widthCm, sideCm, dropCm } = tableState;
  const drop = Number(dropCm);
  const fabricWidth = STORE_CONFIG.fabricWidthCm;

  if (!Number.isFinite(drop) || drop < 10 || drop > 50) {
    return { valid: false, reason: 'Ingresá una caída entre 10 y 50 cm.' };
  }

  let cutLengthCm = 0;
  let narrowestFinishedCm = 0;
  let narrowestTableCm = 0;
  let finishedDimensionsLabel = '';
  let tableDimensionsLabel = '';
  let shapeLabel = '';

  if (shape === 'rectangular') {
    const l = Number(lengthCm);
    const w = Number(widthCm);
    if (!Number.isFinite(l) || !Number.isFinite(w) || l < 40 || w < 40 || l > 500 || w > 300) {
      return { valid: false, reason: 'Ingresá largo y ancho válidos de tu mesa en centímetros.' };
    }
    const longTable = Math.max(l, w);
    const shortTable = Math.min(l, w);
    const finLong = longTable + drop * 2;
    const finShort = shortTable + drop * 2;

    cutLengthCm = finLong;
    narrowestFinishedCm = finShort;
    narrowestTableCm = shortTable;
    finishedDimensionsLabel = `${finLong} × ${finShort} cm`;
    tableDimensionsLabel = `${longTable} × ${shortTable} cm`;
    shapeLabel = 'Rectangular';
  } else if (shape === 'cuadrada') {
    const s = Number(sideCm);
    if (!Number.isFinite(s) || s < 40 || s > 300) {
      return { valid: false, reason: 'Ingresá el lado de tu mesa cuadrada en centímetros.' };
    }
    const finSide = s + drop * 2;
    cutLengthCm = finSide;
    narrowestFinishedCm = finSide;
    narrowestTableCm = s;
    finishedDimensionsLabel = `${finSide} × ${finSide} cm`;
    tableDimensionsLabel = `${s} × ${s} cm`;
    shapeLabel = 'Cuadrada';
  } else {
    return { valid: false, reason: 'Seleccioná si tu mesa es rectangular o cuadrada.' };
  }

  const exceedsWidth = narrowestFinishedCm > fabricWidth;
  const maxSuggestedDropCm = Math.floor((fabricWidth - narrowestTableCm) / 2);
  const canFitWithSmallerDrop = exceedsWidth && maxSuggestedDropCm >= PRICING_CONFIG.minDropCm;

  const tierKey = fabric?.tier || 'standard';
  const multiplier = PRICING_CONFIG.tierMultipliers[tierKey] ?? 1.0;

  let estimatedPrice = null;
  if (!exceedsWidth) {
    const linearMeters = (cutLengthCm + PRICING_CONFIG.hemAllowanceCm) / 100;
    const rawTotal =
      linearMeters * PRICING_CONFIG.pricePerLinearMeter * multiplier +
      PRICING_CONFIG.sewingBaseCost;
    estimatedPrice = roundToStep(rawTotal, PRICING_CONFIG.roundingStep);
  }

  return {
    valid: true,
    shape,
    shapeLabel,
    dropCm: drop,
    tableDimensionsLabel,
    finishedDimensionsLabel,
    exceedsWidth,
    canFitWithSmallerDrop,
    maxSuggestedDropCm,
    estimatedPrice,
    formattedPrice: estimatedPrice !== null ? formatARS(estimatedPrice) : null,
    isExamplePricing: PRICING_CONFIG.isExamplePricing,
  };
}

export function buildWhatsAppUrl(fabricOrList, quote) {
  const lines = [`Hola Joaquina! Te escribo desde el catálogo de ${STORE_CONFIG.brandName}.`];

  const fabricList = Array.isArray(fabricOrList)
    ? fabricOrList.filter(Boolean)
    : fabricOrList
      ? [fabricOrList]
      : [];

  if (fabricList.length === 1) {
    lines.push(`• Tela elegida: ${fabricList[0].name} (${fabricList[0].code})`);
  } else if (fabricList.length > 1) {
    lines.push(`• Telas elegidas para consultar (${fabricList.length}):`);
    for (const f of fabricList) {
      lines.push(`  - ${f.name} (${f.code})`);
    }
  }

  if (quote && quote.valid) {
    lines.push(`• Mesa ${quote.shapeLabel.toLowerCase()}: ${quote.tableDimensionsLabel}`);
    lines.push(`• Caída deseada: ${quote.dropCm} cm por lado (mantel aprox. ${quote.finishedDimensionsLabel})`);
    if (quote.exceedsWidth) {
      lines.push(`• Nota: supera el ancho estándar de 1,50 m, ¿se puede confeccionar especial?`);
    } else if (quote.formattedPrice) {
      lines.push(`• Precio orientativo visto en la web: ${quote.formattedPrice}`);
    }
  } else {
    lines.push('• Quisiera consultar por un mantel a medida.');
  }

  lines.push('¿Me confirmás disponibilidad y precio final? ¡Gracias!');

  const text = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${text}`;
}
