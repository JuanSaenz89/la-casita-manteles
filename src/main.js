import './styles/main.css';
import fabrics from './data/fabrics.json';
import { PRICING_CONFIG, QUICK_PRESETS, STORE_CONFIG } from './config/pricing.js';
import { buildWhatsAppUrl, calculateQuote } from './lib/quote.js';
import { syncFromGoogleSheets } from './lib/sheets.js';

const STORAGE_KEY = 'la-casita-table-state-v1';
const FAVORITES_KEY = 'la-casita-favorites-v1';
const MAX_FAVORITES = 3;

const CATEGORIES = [
  { id: 'todas', label: 'Todas' },
  { id: 'botanicos', label: 'Botánicos y Florales' },
  { id: 'linos', label: 'Linos y Lisos' },
  { id: 'escoceses', label: 'Escoceses' },
  { id: 'rayas', label: 'Rayas y Toldos' },
  { id: 'geometricos', label: 'Geométricos' },
  { id: 'navidad', label: 'Navidad e Invierno' },
];

const COLOR_FILTERS = [
  { id: 'todos', label: 'Todos', swatch: null },
  { id: 'neutros', label: 'Neutros', swatch: '#D8CDB9' },
  { id: 'verdes', label: 'Verdes', swatch: '#5E7C61' },
  { id: 'azules', label: 'Azules', swatch: '#3C6487' },
  { id: 'rojos', label: 'Rojos y Rosas', swatch: '#B34B54' },
  { id: 'amarillos', label: 'Ocre', swatch: '#C9963B' },
  { id: 'oscuros', label: 'Grises y Oscuros', swatch: '#4B4B4D' },
];

const fabricById = new Map(fabrics.map((f) => [f.id, f]));
const fabricByCode = new Map(fabrics.map((f) => [f.code.toLowerCase(), f]));

function assetUrl(path) {
  const base = import.meta.env.BASE_URL || '/';
  return `${base}${String(path).replace(/^\//, '')}`;
}

function loadInitialState() {
  const fallback = {
    shape: 'rectangular',
    lengthCm: 180,
    widthCm: 90,
    sideCm: 100,
    dropCm: PRICING_CONFIG.defaultDropCm,
  };
  let hasUserCustomized = false;
  let table = { ...fallback };
  let favoriteIds = [];
  let initialOpenFabric = null;

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved && typeof saved === 'object') {
      const safeShape = saved.shape === 'cuadrada' ? 'cuadrada' : 'rectangular';
      table = { ...fallback, ...saved, shape: safeShape };
      hasUserCustomized = true;
    }
  } catch {
    // Ignore storage errors
  }

  try {
    const savedFavs = JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]');
    if (Array.isArray(savedFavs)) {
      favoriteIds = savedFavs.filter((id) => fabricById.has(id)).slice(0, MAX_FAVORITES);
    }
  } catch {
    // Ignore storage errors
  }

  // Override from shareable URL query params if present
  const params = new URLSearchParams(window.location.search);
  const forma = params.get('forma');
  const l = Number(params.get('l'));
  const a = Number(params.get('a'));
  const s = Number(params.get('s'));
  const c = Number(params.get('c'));

  if (forma === 'rectangular' || forma === 'cuadrada') {
    table.shape = forma;
    hasUserCustomized = true;
  }
  if (Number.isFinite(l) && l >= 40 && l <= 500) {
    table.lengthCm = l;
    hasUserCustomized = true;
  }
  if (Number.isFinite(a) && a >= 40 && a <= 300) {
    table.widthCm = a;
    hasUserCustomized = true;
  }
  if (Number.isFinite(s) && s >= 40 && s <= 300) {
    table.sideCm = s;
    hasUserCustomized = true;
  }
  if (Number.isFinite(c) && c >= 15 && c <= 40) {
    table.dropCm = c;
    hasUserCustomized = true;
  }

  const elegidasParam = params.get('elegidas');
  if (elegidasParam) {
    const parsedFavs = elegidasParam
      .split(',')
      .map((code) => fabricByCode.get(code.trim().toLowerCase())?.id)
      .filter(Boolean)
      .slice(0, MAX_FAVORITES);
    if (parsedFavs.length > 0) {
      favoriteIds = parsedFavs;
    }
  }

  const telaParam = params.get('tela');
  if (telaParam) {
    const match = fabricByCode.get(telaParam.trim().toLowerCase()) || fabricById.get(telaParam.trim());
    if (match) {
      initialOpenFabric = match;
    }
  }

  return { table, hasUserCustomized, favoriteIds, initialOpenFabric };
}

const initial = loadInitialState();

const state = {
  table: initial.table,
  hasUserCustomized: initial.hasUserCustomized,
  favoriteIds: initial.favoriteIds,
  activeCategory: 'todas',
  activeColor: 'todos',
  searchQuery: '',
  selectedFabric: null,
};

const els = {
  ribbonMeasureSeg: document.getElementById('ribbon-measure-seg'),
  measurePanel: document.getElementById('cotizador'),
  measureHeading: document.getElementById('measure-heading'),
  measureToggleBtn: document.getElementById('measure-toggle-btn'),
  measureCompactText: document.getElementById('measure-compact-text'),
  measureCompactPrice: document.getElementById('measure-compact-price'),
  measureCompactNote: document.getElementById('measure-compact-note'),
  measureNode: document.getElementById('measure-node'),
  measureStatus: document.getElementById('measure-status'),
  presetButtons: document.getElementById('preset-buttons'),
  shapeRadios: document.querySelectorAll('input[name="shape"]'),
  fieldGroups: document.querySelectorAll('.field-group'),
  inputLength: document.getElementById('input-length'),
  inputWidth: document.getElementById('input-width'),
  inputSide: document.getElementById('input-side'),
  quoteErrorMsg: document.getElementById('quote-error-msg'),
  inputDrop: document.getElementById('input-drop'),
  dropOutput: document.getElementById('drop-output'),
  drapeClothPath: document.getElementById('drape-cloth-path'),
  drapeMeasureLine: document.getElementById('drape-measure-line'),
  drapeTickBot: document.getElementById('drape-tick-bot'),
  drapeSvgLabel: document.getElementById('drape-svg-label'),
  quoteSummary: document.getElementById('quote-summary'),
  stickyBar: document.getElementById('sticky-measure-bar'),
  stickyMeasureText: document.getElementById('sticky-measure-text'),
  stickyMeasurePrice: document.getElementById('sticky-measure-price'),
  stickyEditBtn: document.getElementById('sticky-edit-btn'),
  catalogCount: document.getElementById('catalog-count'),
  searchInput: document.getElementById('search-input'),
  searchClear: document.getElementById('search-clear'),
  categoryRail: document.getElementById('category-rail'),
  colorRail: document.getElementById('color-rail'),
  swatchGrid: document.getElementById('swatch-grid'),
  emptyState: document.getElementById('empty-state'),
  resetFiltersBtn: document.getElementById('reset-filters-btn'),
  waDirectDesktop: document.getElementById('wa-direct-desktop'),
  waFooterBtn: document.getElementById('wa-footer-btn'),
  favoritesTray: document.getElementById('favorites-tray'),
  favoritesTrayTitle: document.getElementById('favorites-tray-title'),
  favoritesChips: document.getElementById('favorites-chips'),
  favoritesClearBtn: document.getElementById('favorites-clear-btn'),
  favoritesCompareBtn: document.getElementById('favorites-compare-btn'),
  favoritesWaBtn: document.getElementById('favorites-wa-btn'),
  favoritesWaLabel: document.getElementById('favorites-wa-label'),
  dialog: document.getElementById('fabric-dialog'),
  dialogTitle: document.getElementById('dialog-title'),
  dialogMeta: document.getElementById('dialog-meta'),
  dialogImg: document.getElementById('dialog-img'),
  dialogFavBtn: document.getElementById('dialog-fav-btn'),
  dialogFavLabel: document.getElementById('dialog-fav-label'),
  dialogQuoteDetails: document.getElementById('dialog-quote-details'),
  dialogWaBtn: document.getElementById('dialog-wa-btn'),
  dialogShareBtn: document.getElementById('dialog-share-btn'),
  dialogShareLabel: document.getElementById('dialog-share-label'),
  dialogEditMeasure: document.getElementById('dialog-edit-measure'),
  compareDialog: document.getElementById('compare-dialog'),
  compareMeta: document.getElementById('compare-meta'),
  compareGrid: document.getElementById('compare-grid'),
  compareShareBtn: document.getElementById('compare-share-btn'),
  compareShareLabel: document.getElementById('compare-share-label'),
  compareWaBtn: document.getElementById('compare-wa-btn'),
  compareWaLabel: document.getElementById('compare-wa-label'),
};

function saveTableState() {
  state.hasUserCustomized = true;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.table));
  } catch {
    // Ignore storage quota errors
  }
}

function saveFavorites() {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(state.favoriteIds));
  } catch {
    // Ignore storage quota errors
  }
}

function buildShareUrl({ fabric = null, includeFavorites = false } = {}) {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  const p = url.searchParams;
  p.set('forma', state.table.shape);
  if (state.table.shape === 'rectangular') {
    if (state.table.lengthCm) p.set('l', String(state.table.lengthCm));
    if (state.table.widthCm) p.set('a', String(state.table.widthCm));
  } else {
    if (state.table.sideCm) p.set('s', String(state.table.sideCm));
  }
  p.set('c', String(state.table.dropCm));

  if (fabric) {
    p.set('tela', fabric.code);
  }
  if (includeFavorites && state.favoriteIds.length > 0) {
    const codes = state.favoriteIds
      .map((id) => fabricById.get(id)?.code)
      .filter(Boolean);
    if (codes.length > 0) p.set('elegidas', codes.join(','));
  }
  return url.toString();
}

function syncBrowserUrl(fabric = null) {
  try {
    const nextUrl = buildShareUrl({
      fabric,
      includeFavorites: state.favoriteIds.length > 0 && !fabric,
    });
    window.history.replaceState(null, '', nextUrl);
  } catch {
    // Ignore history errors in restricted origins
  }
}

async function shareOrCopyLink(url, title, labelEl, defaultText) {
  try {
    if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
      await navigator.share({ title, url });
      return;
    }
    await navigator.clipboard.writeText(url);
    labelEl.textContent = '¡Link copiado!';
    window.setTimeout(() => {
      labelEl.textContent = defaultText;
    }, 2200);
  } catch {
    // Fallback prompt if clipboard API is unavailable
    window.prompt('Copiá este link para compartir:', url);
  }
}

function normalizeText(str) {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function getActiveDimensionInputs() {
  if (state.table.shape === 'rectangular') return [els.inputLength, els.inputWidth];
  return [els.inputSide];
}

function focusMeasureForm() {
  const inputs = getActiveDimensionInputs();
  const target = inputs[0] || els.measureHeading;
  if (target) {
    target.focus({ preventScroll: true });
  }
}

function getDropDescriptor(dropCm) {
  if (dropCm <= 15) return 'Corta';
  if (dropCm <= 25) return 'Clásica';
  return 'Larga';
}

function updateDrapeDiagram(dropCm, exceedsWidth) {
  const drop = Math.max(15, Math.min(40, Number(dropCm) || 25));
  // Map 15..40 cm to bottom y-coordinate 30..54 (table top is at y=14, floor at y=60)
  const bottomY = Math.round(14 + ((drop - 15) / 25) * 24 + 16);
  const labelY = Math.round((14 + bottomY) / 2 + 3);
  const strokeColor = exceedsWidth ? '#C47A42' : '#4B5D3B';

  els.drapeClothPath.setAttribute('d', `M 58 ${bottomY} L 58 14 L 202 14 L 202 ${bottomY}`);
  els.drapeClothPath.setAttribute('stroke', strokeColor);
  els.drapeMeasureLine.setAttribute('y2', String(bottomY));
  els.drapeTickBot.setAttribute('y1', String(bottomY));
  els.drapeTickBot.setAttribute('y2', String(bottomY));
  els.drapeSvgLabel.setAttribute('y', String(labelY));
  els.drapeSvgLabel.textContent = `${drop} cm`;
}

function syncInputsFromState() {
  for (const radio of els.shapeRadios) {
    radio.checked = radio.value === state.table.shape;
  }
  for (const group of els.fieldGroups) {
    group.hidden = group.dataset.forShape !== state.table.shape;
  }
  els.inputLength.value = state.table.lengthCm ?? '';
  els.inputWidth.value = state.table.widthCm ?? '';
  els.inputSide.value = state.table.sideCm ?? '';
  els.inputDrop.value = state.table.dropCm;
  els.dropOutput.textContent = `${state.table.dropCm} cm · ${getDropDescriptor(state.table.dropCm)}`;
}

function renderPresets() {
  els.presetButtons.innerHTML = '';
  QUICK_PRESETS.forEach((preset) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'preset-btn';
    btn.textContent = preset.label;
    const isMatch =
      state.table.shape === preset.shape &&
      Number(state.table.dropCm) === preset.dropCm &&
      ((preset.shape === 'rectangular' &&
        Number(state.table.lengthCm) === preset.lengthCm &&
        Number(state.table.widthCm) === preset.widthCm) ||
        (preset.shape === 'cuadrada' && Number(state.table.sideCm) === preset.sideCm));
    if (isMatch) btn.classList.add('is-active');

    btn.addEventListener('click', () => {
      state.table = {
        ...state.table,
        shape: preset.shape,
        dropCm: preset.dropCm,
        ...(preset.lengthCm ? { lengthCm: preset.lengthCm } : {}),
        ...(preset.widthCm ? { widthCm: preset.widthCm } : {}),
        ...(preset.sideCm ? { sideCm: preset.sideCm } : {}),
      };
      saveTableState();
      syncInputsFromState();
      updateQuoteUI();
    });
    els.presetButtons.appendChild(btn);
  });
}

function getOrientativeCopy(isExamplePricing) {
  return isExamplePricing
    ? `Precio orientativo — ${STORE_CONFIG.contactName.split(' ')[0]} confirma el valor final y stock por WhatsApp.`
    : 'Incluye tela antimanchas y confección a medida.';
}

function renderQuoteSummary(quote) {
  els.quoteSummary.classList.remove('quote-summary--warn');
  updateDrapeDiagram(state.table.dropCm, quote.valid && quote.exceedsWidth);

  const allInputs = [els.inputLength, els.inputWidth, els.inputSide];
  for (const inp of allInputs) {
    inp.removeAttribute('aria-invalid');
  }

  if (!quote.valid) {
    els.ribbonMeasureSeg.classList.remove('is-woven');
    els.measureNode.classList.remove('ribbon-node--solid');
    els.measureStatus.textContent = 'Revisar';
    els.measureStatus.classList.remove('is-ready');

    for (const inp of getActiveDimensionInputs()) {
      inp.setAttribute('aria-invalid', 'true');
    }
    els.quoteErrorMsg.textContent = quote.reason;
    els.quoteErrorMsg.hidden = false;

    els.quoteSummary.innerHTML = `<p class="quote-ref-note">${quote.reason}</p>`;
    els.stickyMeasureText.textContent = 'Ingresá la medida de tu mesa';
    els.stickyMeasurePrice.textContent = 'Sin cotizar';
    els.measureCompactText.textContent = 'Tocá Cambiar medida para ingresar tu mesa';
    els.measureCompactPrice.textContent = 'Pendiente';
    els.measureCompactNote.textContent = quote.reason;
    return;
  }

  els.quoteErrorMsg.hidden = true;
  els.quoteErrorMsg.textContent = '';

  if (state.hasUserCustomized) {
    els.ribbonMeasureSeg.classList.add('is-woven');
    els.measureNode.classList.add('ribbon-node--solid');
    els.measureStatus.textContent = 'Tu medida';
    els.measureStatus.classList.add('is-ready');
  } else {
    els.ribbonMeasureSeg.classList.remove('is-woven');
    els.measureNode.classList.remove('ribbon-node--solid');
    els.measureStatus.textContent = 'Ejemplo · 6 pers.';
    els.measureStatus.classList.remove('is-ready');
  }

  if (quote.exceedsWidth) {
    els.quoteSummary.classList.add('quote-summary--warn');
    const fixButtonHtml = quote.canFitWithSmallerDrop
      ? `<button type="button" class="warn-fix-btn" id="apply-fit-drop">Usar caída de ${quote.maxSuggestedDropCm} cm para entrar en 1,50 m</button>`
      : '';
    els.quoteSummary.innerHTML = `
      <p class="warn-title">Supera el ancho de tela (1,50 m)</p>
      <p class="warn-copy">
        El mantel quedaría de <strong class="tabular">${quote.finishedDimensionsLabel}</strong>. Elegí tu tela igual y consultanos por WhatsApp para confección especial${quote.canFitWithSmallerDrop ? ', o reducí la caída.' : '.'}
      </p>
      ${fixButtonHtml}
    `;
    const fixBtn = document.getElementById('apply-fit-drop');
    if (fixBtn) {
      fixBtn.addEventListener('click', () => {
        state.table.dropCm = quote.maxSuggestedDropCm;
        saveTableState();
        syncInputsFromState();
        updateQuoteUI();
      });
    }
    els.stickyMeasureText.textContent = `Mesa ${quote.tableDimensionsLabel} · Caída ${quote.dropCm} cm`;
    els.stickyMeasurePrice.textContent = 'Medida especial (> 1,50 m)';
    els.measureCompactText.textContent = `${quote.shapeLabel} · ${quote.tableDimensionsLabel} · Caída ${quote.dropCm} cm`;
    els.measureCompactPrice.textContent = '> 1,50 m';
    els.measureCompactNote.textContent = 'Supera el ancho de 1,50 m — consultá por WhatsApp o reducí la caída.';
    return;
  }

  const orientativeText = getOrientativeCopy(quote.isExamplePricing);

  els.quoteSummary.innerHTML = `
    <div class="quote-summary-row">
      <span class="quote-summary-label">Mantel terminado</span>
      <span class="quote-summary-size tabular">${quote.finishedDimensionsLabel}</span>
    </div>
    <div class="quote-summary-price-line">
      <span class="quote-summary-label">${state.hasUserCustomized ? 'Estimado para tu mesa' : 'Ejemplo (6 pers.)'}</span>
      <span class="quote-summary-price">${quote.formattedPrice}</span>
    </div>
    <p class="quote-ref-note">${orientativeText}</p>
  `;

  els.stickyMeasureText.textContent = `Mesa ${quote.tableDimensionsLabel} · Caída ${quote.dropCm} cm`;
  els.stickyMeasurePrice.textContent = `${quote.formattedPrice} orientativo`;
  els.measureCompactText.textContent = `${quote.shapeLabel} · ${quote.tableDimensionsLabel} · Caída ${quote.dropCm} cm`;
  els.measureCompactPrice.textContent = quote.formattedPrice;
  els.measureCompactNote.textContent = orientativeText;
}

function renderCategories() {
  const counts = { todas: fabrics.length };
  for (const f of fabrics) {
    counts[f.category] = (counts[f.category] || 0) + 1;
  }

  els.categoryRail.innerHTML = '';
  for (const cat of CATEGORIES) {
    const count = counts[cat.id] || 0;
    if (cat.id !== 'todas' && count === 0) continue;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cat-tab';
    btn.setAttribute('aria-pressed', String(state.activeCategory === cat.id));
    btn.innerHTML = `<span>${cat.label}</span><span class="cat-tab-count">${count}</span>`;
    btn.addEventListener('click', () => {
      state.activeCategory = cat.id;
      renderCategories();
      renderSwatches();
    });
    els.categoryRail.appendChild(btn);
  }
}

function renderColorFilters() {
  els.colorRail.innerHTML = '';
  for (const cf of COLOR_FILTERS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'color-chip';
    btn.setAttribute('aria-pressed', String(state.activeColor === cf.id));
    const dotHtml = cf.swatch
      ? `<span class="color-dot" style="background:${cf.swatch}" aria-hidden="true"></span>`
      : '';
    btn.innerHTML = `${dotHtml}<span>${cf.label}</span>`;
    btn.addEventListener('click', () => {
      state.activeColor = cf.id;
      renderColorFilters();
      renderSwatches();
    });
    els.colorRail.appendChild(btn);
  }
}

function getFilteredFabrics() {
  const q = normalizeText(state.searchQuery);
  return fabrics.filter((f) => {
    if (state.activeCategory !== 'todas' && f.category !== state.activeCategory) {
      return false;
    }
    if (state.activeColor !== 'todos' && f.color !== state.activeColor) {
      return false;
    }
    if (!q) return true;
    const haystack = normalizeText(`${f.name} ${f.code} ${f.categoryLabel} ${f.colorLabel || ''}`);
    return haystack.includes(q);
  });
}

function formatCardPriceNode(priceEl, fabric, baseQuote) {
  const isSpecialTier = fabric.tier && fabric.tier !== 'standard';
  const quote = isSpecialTier ? calculateQuote(state.table, fabric) : baseQuote;

  if (!fabric.available) {
    priceEl.className = 'swatch-price--out';
    priceEl.textContent = 'Sin stock';
    return;
  }
  priceEl.className = 'swatch-price';
  if (!quote.valid) {
    priceEl.textContent = 'Ver ficha';
    return;
  }
  if (quote.exceedsWidth) {
    priceEl.className = 'swatch-price--consult';
    priceEl.textContent = 'Medida especial';
    return;
  }
  if (isSpecialTier) {
    priceEl.classList.add('swatch-price--special');
  }
  priceEl.textContent = `${quote.formattedPrice} aprox.`;
}

function toggleFavorite(fabricId) {
  const idx = state.favoriteIds.indexOf(fabricId);
  if (idx >= 0) {
    state.favoriteIds.splice(idx, 1);
  } else {
    if (state.favoriteIds.length >= MAX_FAVORITES) {
      state.favoriteIds.shift();
    }
    state.favoriteIds.push(fabricId);
  }
  saveFavorites();
  syncFavoriteButtonsInPlace();
  renderFavoritesTray();
  if (els.dialog.open && state.selectedFabric) {
    syncDialogFavoriteBtn(state.selectedFabric);
  }
  if (els.compareDialog.open) {
    if (state.favoriteIds.length < 2) {
      els.compareDialog.close();
    } else {
      renderCompareDialog();
    }
  }
}

function syncFavoriteButtonsInPlace() {
  const favSet = new Set(state.favoriteIds);
  const buttons = els.swatchGrid.querySelectorAll('.swatch-fav-btn');
  for (const btn of buttons) {
    const id = btn.dataset.fabricId;
    const isFav = favSet.has(id);
    btn.setAttribute('aria-pressed', String(isFav));
    btn.setAttribute(
      'aria-label',
      isFav
        ? `Quitar ${btn.dataset.fabricName} de elegidas`
        : `Guardar ${btn.dataset.fabricName} en elegidas`
    );
  }
}

function renderFavoritesTray() {
  const count = state.favoriteIds.length;
  if (count === 0) {
    els.favoritesTray.hidden = true;
    document.body.classList.remove('has-favorites');
    return;
  }

  els.favoritesTray.hidden = false;
  document.body.classList.add('has-favorites');
  els.favoritesTrayTitle.textContent = `Elegidas (${count}/${MAX_FAVORITES})`;
  els.favoritesCompareBtn.hidden = count < 2;

  const chosenFabrics = state.favoriteIds.map((id) => fabricById.get(id)).filter(Boolean);
  els.favoritesChips.innerHTML = '';

  for (const f of chosenFabrics) {
    const chip = document.createElement('span');
    chip.className = 'fav-chip';
    chip.innerHTML = `
      <span><span class="tabular">${f.code}</span> ${f.name}</span>
      <button type="button" class="fav-chip-remove" aria-label="Quitar ${f.name}">
        <svg viewBox="0 0 16 16" width="13" height="13" fill="none" aria-hidden="true">
          <path d="M4 4L12 12M12 4L4 12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
        </svg>
      </button>
    `;
    chip.querySelector('.fav-chip-remove').addEventListener('click', () => toggleFavorite(f.id));
    els.favoritesChips.appendChild(chip);
  }

  const quote = calculateQuote(state.table);
  els.favoritesWaBtn.href = buildWhatsAppUrl(chosenFabrics, quote);
  els.favoritesWaLabel.textContent =
    count === 1 ? 'Consultar 1 tela por WhatsApp' : `Consultar las ${count} por WhatsApp`;
}

function renderCompareDialog() {
  const chosenFabrics = state.favoriteIds.map((id) => fabricById.get(id)).filter(Boolean);
  const quote = calculateQuote(state.table);

  els.compareMeta.textContent = quote.valid
    ? `Mesa ${quote.shapeLabel} ${quote.tableDimensionsLabel} · Caída ${quote.dropCm} cm · ${quote.exceedsWidth ? 'Medida especial (> 1,50 m)' : `${quote.formattedPrice} orientativo`}`
    : 'Comparación visual de tus telas elegidas';

  els.compareGrid.innerHTML = '';
  els.compareGrid.dataset.count = String(chosenFabrics.length);

  for (const fabric of chosenFabrics) {
    const item = document.createElement('article');
    item.className = 'compare-card';
    item.innerHTML = `
      <div class="compare-media">
        <img src="${assetUrl(fabric.image)}" alt="Tela ${fabric.name} — LA CASITA" width="400" height="400" />
        <span class="swatch-code">${fabric.code}</span>
      </div>
      <div class="compare-info">
        <h3>${fabric.name}</h3>
        <p class="compare-sub">${fabric.categoryLabel} · ${fabric.colorLabel || ''}</p>
        <div class="compare-card-actions">
          <button type="button" class="link-action compare-open-btn">Ver ficha</button>
          <button type="button" class="link-action compare-remove-btn">Quitar</button>
        </div>
      </div>
    `;
    item.querySelector('.compare-open-btn').addEventListener('click', () => {
      els.compareDialog.close();
      openFabricDialog(fabric);
    });
    item.querySelector('.compare-remove-btn').addEventListener('click', () => {
      toggleFavorite(fabric.id);
    });
    els.compareGrid.appendChild(item);
  }

  els.compareWaBtn.href = buildWhatsAppUrl(chosenFabrics, quote);
  els.compareWaLabel.textContent = `Consultar estas ${chosenFabrics.length} telas por WhatsApp`;
}

function renderSwatches() {
  const list = getFilteredFabrics();
  const baseQuote = calculateQuote(state.table);
  const favSet = new Set(state.favoriteIds);

  els.catalogCount.textContent =
    list.length === fabrics.length
      ? `${fabrics.length} diseños`
      : `${list.length} de ${fabrics.length} diseños`;

  els.swatchGrid.innerHTML = '';

  if (list.length === 0) {
    els.emptyState.hidden = false;
    return;
  }
  els.emptyState.hidden = true;

  const frag = document.createDocumentFragment();
  list.forEach((fabric, idx) => {
    const wrap = document.createElement('div');
    wrap.className = fabric.available ? 'swatch-card-wrap' : 'swatch-card-wrap is-out-of-stock';
    wrap.dataset.fabricId = fabric.id;

    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'swatch-card';

    const imgPriorityAttrs = idx < 2 ? 'fetchpriority="high"' : 'loading="lazy"';
    const outBadgeHtml = fabric.available ? '' : '<span class="swatch-out-badge">Sin stock</span>';

    card.innerHTML = `
      <div class="swatch-media">
        <img src="${assetUrl(fabric.image)}" alt="Tela ${fabric.name} — LA CASITA" width="${fabric.width}" height="${fabric.height}" decoding="async" ${imgPriorityAttrs} />
        <span class="swatch-code">${fabric.code}</span>
        ${outBadgeHtml}
      </div>
      <div class="swatch-info">
        <span class="swatch-name">${fabric.name}</span>
        <span class="swatch-family">${fabric.categoryLabel}</span>
        <div class="swatch-price-line">
          <span class="swatch-price" data-price-node></span>
          <span class="swatch-cta" aria-hidden="true">Ver ficha →</span>
        </div>
      </div>
    `;

    const priceNode = card.querySelector('[data-price-node]');
    formatCardPriceNode(priceNode, fabric, baseQuote);
    card.addEventListener('click', () => openFabricDialog(fabric));

    const isFav = favSet.has(fabric.id);
    const favBtn = document.createElement('button');
    favBtn.type = 'button';
    favBtn.className = 'swatch-fav-btn';
    favBtn.dataset.fabricId = fabric.id;
    favBtn.dataset.fabricName = fabric.name;
    favBtn.setAttribute('aria-pressed', String(isFav));
    favBtn.setAttribute(
      'aria-label',
      isFav ? `Quitar ${fabric.name} de elegidas` : `Guardar ${fabric.name} en elegidas`
    );
    favBtn.innerHTML = `
      <span class="swatch-fav-pill">
        <svg viewBox="0 0 20 20" width="15" height="15" fill="none" aria-hidden="true">
          <path d="M5 3.5h10a.5.5 0 0 1 .5.5v12.8a.4.4 0 0 1-.66.3L10 13.3l-4.84 3.8a.4.4 0 0 1-.66-.3V4a.5.5 0 0 1 .5-.5Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
        </svg>
      </span>
    `;
    favBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFavorite(fabric.id);
    });

    wrap.appendChild(card);
    wrap.appendChild(favBtn);
    frag.appendChild(wrap);
  });

  els.swatchGrid.appendChild(frag);
}

function updateCardPricesInPlace(baseQuote) {
  const wraps = els.swatchGrid.querySelectorAll('.swatch-card-wrap');
  for (const wrap of wraps) {
    const fabric = fabricById.get(wrap.dataset.fabricId);
    const priceNode = wrap.querySelector('[data-price-node]');
    if (fabric && priceNode) {
      formatCardPriceNode(priceNode, fabric, baseQuote);
    }
  }
}

function syncDialogFavoriteBtn(fabric) {
  const isFav = state.favoriteIds.includes(fabric.id);
  els.dialogFavBtn.setAttribute('aria-pressed', String(isFav));
  els.dialogFavLabel.textContent = isFav ? 'Guardada' : 'Guardar';
  els.dialogFavBtn.setAttribute(
    'aria-label',
    isFav ? `Quitar ${fabric.name} de elegidas` : `Guardar ${fabric.name} en elegidas`
  );
}

function renderDialogContent(fabric) {
  const quote = calculateQuote(state.table, fabric);
  els.dialogTitle.textContent = fabric.name;
  els.dialogMeta.textContent = `Código ${fabric.code} · ${fabric.categoryLabel}`;
  els.dialogImg.src = assetUrl(fabric.image);
  els.dialogImg.alt = `Muestra de tela ${fabric.name}`;
  syncDialogFavoriteBtn(fabric);

  if (!quote.valid) {
    els.dialogQuoteDetails.innerHTML = `
      <p class="quote-ref-note">Todavía no cargaste las medidas de tu mesa. Tocá “Cambiar medida” para calcular el mantel terminado, o consultá directamente por WhatsApp.</p>
    `;
  } else if (quote.exceedsWidth) {
    els.dialogQuoteDetails.innerHTML = `
      <dl class="dialog-ledger">
        <div class="dialog-ledger-row">
          <dt>Mesa (${quote.shapeLabel})</dt>
          <dd class="tabular">${quote.tableDimensionsLabel}</dd>
        </div>
        <div class="dialog-ledger-row">
          <dt>Caída por lado</dt>
          <dd class="tabular">${quote.dropCm} cm</dd>
        </div>
        <div class="dialog-ledger-row">
          <dt>Mantel resultante</dt>
          <dd class="tabular">${quote.finishedDimensionsLabel}</dd>
        </div>
      </dl>
      <p class="warn-copy" style="margin-top: 10px;">
        Esta medida supera el ancho estándar de 1,50 m de la tela. Tocá el botón de WhatsApp para consultar confección especial o ajuste de caída con Joaquina.
      </p>
    `;
  } else {
    els.dialogQuoteDetails.innerHTML = `
      <dl class="dialog-ledger">
        <div class="dialog-ledger-row">
          <dt>Mesa (${quote.shapeLabel})</dt>
          <dd class="tabular">${quote.tableDimensionsLabel}</dd>
        </div>
        <div class="dialog-ledger-row">
          <dt>Caída por lado</dt>
          <dd class="tabular">${quote.dropCm} cm</dd>
        </div>
        <div class="dialog-ledger-row">
          <dt>Mantel terminado</dt>
          <dd class="tabular">${quote.finishedDimensionsLabel}</dd>
        </div>
      </dl>
      <div class="dialog-price-row">
        <span class="quote-summary-label">${state.hasUserCustomized ? 'Estimado para tu mesa' : 'Ejemplo orientativo'}</span>
        <span class="dialog-price-val">${quote.formattedPrice}</span>
      </div>
      <p class="quote-ref-note">${getOrientativeCopy(quote.isExamplePricing)}</p>
    `;
  }

  els.dialogWaBtn.href = buildWhatsAppUrl(fabric, quote);
  const waBtnLabel = els.dialogWaBtn.querySelector('span:first-child');
  if (waBtnLabel) {
    waBtnLabel.textContent = fabric.available
      ? 'Consultar esta tela por WhatsApp'
      : 'Consultar cuándo vuelve por WhatsApp';
  }
}

function openFabricDialog(fabric) {
  state.selectedFabric = fabric;
  renderDialogContent(fabric);
  syncBrowserUrl(fabric);
  if (!els.dialog.open) {
    els.dialog.showModal();
  }
}

function updateGlobalWhatsAppLinks(quote) {
  const url = buildWhatsAppUrl(null, quote);
  if (els.waDirectDesktop) els.waDirectDesktop.href = url;
  if (els.waFooterBtn) els.waFooterBtn.href = url;
}

function updateQuoteUI() {
  const quote = calculateQuote(state.table);
  renderPresets();
  renderQuoteSummary(quote);
  updateCardPricesInPlace(quote);
  updateGlobalWhatsAppLinks(quote);
  renderFavoritesTray();
  if (els.dialog.open && state.selectedFabric) {
    renderDialogContent(state.selectedFabric);
  }
  if (els.compareDialog.open) {
    renderCompareDialog();
  }
}

function setupStickyObserver() {
  if (!('IntersectionObserver' in window) || !els.measurePanel || !els.stickyBar) return;
  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      const showSticky = !entry.isIntersecting && entry.boundingClientRect.bottom < 0;
      els.stickyBar.classList.toggle('is-visible', showSticky);
      els.stickyBar.setAttribute('aria-hidden', String(!showSticky));
    },
    { threshold: 0 }
  );
  observer.observe(els.measurePanel);
}

function attachLightDismissFallback(dialogEl) {
  if ('closedBy' in HTMLDialogElement.prototype) return;
  const outside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressedOutside = false;
  dialogEl.addEventListener('pointerdown', (e) => {
    pressedOutside = outside(e, dialogEl);
  });
  dialogEl.addEventListener('pointerup', (e) => {
    if (pressedOutside && outside(e, dialogEl)) {
      dialogEl.close();
    }
  });
}

function bindEvents() {
  const setMeasureExpanded = (expanded) => {
    els.measurePanel.classList.toggle('is-expanded', expanded);
    els.measureToggleBtn.setAttribute('aria-expanded', String(expanded));
    els.measureToggleBtn.textContent = expanded ? 'Listo' : 'Cambiar medida';
  };

  els.measureToggleBtn.addEventListener('click', () => {
    const next = !els.measurePanel.classList.contains('is-expanded');
    setMeasureExpanded(next);
    if (next) {
      focusMeasureForm();
    }
  });

  const openAndScrollToMeasure = () => {
    setMeasureExpanded(true);
    els.measurePanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(focusMeasureForm, 280);
  };

  els.stickyEditBtn.addEventListener('click', openAndScrollToMeasure);

  els.dialogEditMeasure.addEventListener('click', () => {
    els.dialog.close();
    openAndScrollToMeasure();
  });

  els.dialogFavBtn.addEventListener('click', () => {
    if (state.selectedFabric) {
      toggleFavorite(state.selectedFabric.id);
    }
  });

  els.dialogShareBtn.addEventListener('click', () => {
    if (!state.selectedFabric) return;
    const shareUrl = buildShareUrl({ fabric: state.selectedFabric });
    shareOrCopyLink(
      shareUrl,
      `${state.selectedFabric.name} — LA CASITA`,
      els.dialogShareLabel,
      'Compartir link con esta tela y medida'
    );
  });

  els.favoritesCompareBtn.addEventListener('click', () => {
    if (state.favoriteIds.length < 2) return;
    renderCompareDialog();
    if (!els.compareDialog.open) {
      els.compareDialog.showModal();
    }
  });

  els.compareShareBtn.addEventListener('click', () => {
    const shareUrl = buildShareUrl({ includeFavorites: true });
    shareOrCopyLink(
      shareUrl,
      'Comparación de telas — LA CASITA',
      els.compareShareLabel,
      'Compartir comparación'
    );
  });

  els.favoritesClearBtn.addEventListener('click', () => {
    state.favoriteIds = [];
    saveFavorites();
    syncFavoriteButtonsInPlace();
    renderFavoritesTray();
    if (els.dialog.open && state.selectedFabric) {
      syncDialogFavoriteBtn(state.selectedFabric);
    }
  });

  for (const radio of els.shapeRadios) {
    radio.addEventListener('change', (e) => {
      state.table.shape = e.target.value;
      saveTableState();
      syncInputsFromState();
      updateQuoteUI();
    });
  }

  const bindNum = (input, key) => {
    input.addEventListener('input', () => {
      state.table[key] = input.value === '' ? '' : Number(input.value);
      saveTableState();
      updateQuoteUI();
    });
  };
  bindNum(els.inputLength, 'lengthCm');
  bindNum(els.inputWidth, 'widthCm');
  bindNum(els.inputSide, 'sideCm');

  els.inputDrop.addEventListener('input', () => {
    state.table.dropCm = Number(els.inputDrop.value);
    els.dropOutput.textContent = `${state.table.dropCm} cm · ${getDropDescriptor(state.table.dropCm)}`;
    saveTableState();
    updateQuoteUI();
  });

  els.searchInput.addEventListener('input', () => {
    state.searchQuery = els.searchInput.value;
    els.searchClear.hidden = state.searchQuery.length === 0;
    renderSwatches();
  });

  els.searchClear.addEventListener('click', () => {
    state.searchQuery = '';
    els.searchInput.value = '';
    els.searchClear.hidden = true;
    els.searchInput.focus();
    renderSwatches();
  });

  els.resetFiltersBtn.addEventListener('click', () => {
    state.activeCategory = 'todas';
    state.activeColor = 'todos';
    state.searchQuery = '';
    els.searchInput.value = '';
    els.searchClear.hidden = true;
    renderCategories();
    renderColorFilters();
    renderSwatches();
  });

  els.dialog.addEventListener('close', () => {
    els.dialog.returnValue = '';
    if (state.hasUserCustomized) {
      syncBrowserUrl(null);
    }
  });

  els.compareDialog.addEventListener('close', () => {
    els.compareDialog.returnValue = '';
  });

  attachLightDismissFallback(els.dialog);
  attachLightDismissFallback(els.compareDialog);
}

syncInputsFromState();
renderCategories();
renderColorFilters();
renderSwatches();
bindEvents();
setupStickyObserver();
updateQuoteUI();

if (initial.initialOpenFabric) {
  openFabricDialog(initial.initialOpenFabric);
}

// Sincronización silenciosa en segundo plano con Google Sheets (si está configurado)
syncFromGoogleSheets(fabrics).then(({ pricingUpdated, stockUpdated }) => {
  if (stockUpdated) {
    renderSwatches();
  }
  if (pricingUpdated || stockUpdated) {
    updateQuoteUI();
  }
});
