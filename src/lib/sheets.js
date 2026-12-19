import { PRICING_CONFIG, SHEET_CONFIG, STORE_CONFIG } from '../config/pricing.js';

/**
 * Parsea un CSV simple (soporta comillas dobles y comas dentro de campos).
 */
export function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field.trim());
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && next === '\n') i++;
      row.push(field.trim());
      if (row.some((cell) => cell !== '')) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field !== '' || row.length > 0) {
    row.push(field.trim());
    if (row.some((cell) => cell !== '')) rows.push(row);
  }

  return rows;
}

function parseBool(val, fallback = true) {
  const v = String(val ?? '').trim().toLowerCase();
  if (['si', 'sí', 'true', '1', 'disponible', 'ok', 'yes'].includes(v)) return true;
  if (['no', 'false', '0', 'sin stock', 'agotado', 'agotada'].includes(v)) return false;
  return fallback;
}

function parseNumber(val) {
  if (val === undefined || val === null || val === '') return NaN;
  const cleaned = String(val).replace(/[^\d.,-]/g, '').replace(/\./g, '').replace(',', '.');
  return Number(cleaned);
}

async function fetchTextWithTimeout(url, timeoutMs = 4000) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * Carga precios y stock desde Google Sheets publicados como CSV (si están configurados).
 * Si las URLs están vacías o falla la red, mantiene los valores locales sin romper nada.
 */
export async function syncFromGoogleSheets(fabrics) {
  let pricingUpdated = false;
  let stockUpdated = false;

  const tasks = [];

  if (SHEET_CONFIG.pricingCsvUrl) {
    tasks.push(
      fetchTextWithTimeout(SHEET_CONFIG.pricingCsvUrl)
        .then((csv) => {
          const rows = parseCSV(csv);
          for (const [rawKey, rawVal] of rows) {
            if (!rawKey) continue;
            const key = rawKey.toLowerCase().trim();
            if (key === 'clave' || key === 'parametro') continue;

            const num = parseNumber(rawVal);
            if (key === 'precio_por_metro' && Number.isFinite(num) && num > 0) {
              PRICING_CONFIG.pricePerLinearMeter = num;
              pricingUpdated = true;
            } else if (key === 'costo_confeccion' && Number.isFinite(num) && num >= 0) {
              PRICING_CONFIG.sewingBaseCost = num;
              pricingUpdated = true;
            } else if (key === 'caida_sugerida' && Number.isFinite(num) && num >= 15 && num <= 40) {
              PRICING_CONFIG.defaultDropCm = num;
              pricingUpdated = true;
            } else if (key === 'redondeo' && Number.isFinite(num) && num >= 1) {
              PRICING_CONFIG.roundingStep = num;
              pricingUpdated = true;
            } else if (key === 'multiplicador_especial' && Number.isFinite(num) && num > 0) {
              PRICING_CONFIG.tierMultipliers.especial = num;
              pricingUpdated = true;
            } else if (key === 'precios_definitivos') {
              PRICING_CONFIG.isExamplePricing = !parseBool(rawVal, false);
              pricingUpdated = true;
            } else if (key === 'whatsapp' && rawVal) {
              const digits = String(rawVal).replace(/\D/g, '');
              if (digits.length >= 10) {
                STORE_CONFIG.whatsappNumber = digits;
                pricingUpdated = true;
              }
            }
          }
        })
        .catch(() => {
          // Silent fallback to local PRICING_CONFIG
        })
    );
  }

  if (SHEET_CONFIG.stockCsvUrl) {
    tasks.push(
      fetchTextWithTimeout(SHEET_CONFIG.stockCsvUrl)
        .then((csv) => {
          const rows = parseCSV(csv);
          if (rows.length === 0) return;

          const byCode = new Map(fabrics.map((f) => [f.code.toLowerCase(), f]));
          for (const cols of rows) {
            const code = (cols[0] || '').trim().toLowerCase();
            if (!code || code === 'codigo' || code === 'código') continue;
            const fabric = byCode.get(code);
            if (!fabric) continue;

            // Columns: codigo, nombre (opcional), disponible, tarifa (standard|especial)
            const hasNameCol = cols.length >= 4;
            const availRaw = hasNameCol ? cols[2] : cols[1];
            const tierRaw = hasNameCol ? cols[3] : cols[2];

            if (availRaw !== undefined && availRaw !== '') {
              fabric.available = parseBool(availRaw, true);
              stockUpdated = true;
            }
            if (tierRaw) {
              const t = tierRaw.trim().toLowerCase();
              if (t === 'standard' || t === 'especial') {
                fabric.tier = t;
                stockUpdated = true;
              }
            }
          }
        })
        .catch(() => {
          // Silent fallback to local fabrics.json
        })
    );
  }

  if (tasks.length > 0) {
    await Promise.all(tasks);
  }

  return { pricingUpdated, stockUpdated };
}
