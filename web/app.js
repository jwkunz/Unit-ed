(function () {
  'use strict';

  const E = window.UnitedEngine;
  const STORAGE_RECENTS = 'united_recents_v1';
  const STORAGE_FX = 'united_fx_v1';

  const state = {
    step: 1,
    category: 'all',
    familySearch: '',
    selectedConverterId: null,
    fromUnitId: null,
    rawValue: '',
    unitSearch: '',
    resultSearch: '',
    precision: 8,
    error: null,
    recents: loadJson(STORAGE_RECENTS, ['length', 'temperature', 'weight-mass', 'pressure', 'torque']),
    fxCache: loadJson(STORAGE_FX, null),
    fxLoading: false
  };

  const catCodeMap = Object.fromEntries(E.CATEGORIES.map((c) => [c.id, c.code]));
  const catNameMap = Object.fromEntries(E.CATEGORIES.map((c) => [c.id, c.name]));

  const els = {
    stepper: document.getElementById('stepper'),
    stage: document.getElementById('stage'),
    telemetry: document.getElementById('telemetry-text'),
    toast: document.getElementById('toast'),
    brand: document.getElementById('brand-home')
  };

  let toastTimer = null;

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {
      // Storage may be unavailable in restricted contexts
    }
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove('show'), 1900);
  }

  function copyText(text, label) {
    if (window.AndroidClipboard && typeof window.AndroidClipboard.copy === 'function') {
      try {
        if (window.AndroidClipboard.copy(text)) {
          showToast(label || 'Copied: ' + text);
          return;
        }
      } catch (_) {
        // Fall through to browser clipboard
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(label || 'Copied: ' + text),
        () => fallbackCopy(text, label)
      );
    } else {
      fallbackCopy(text, label);
    }
  }

  function fallbackCopy(text, label) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(label || 'Copied to clipboard');
    } catch (_) {
      showToast('Copy unavailable');
    }
    document.body.removeChild(ta);
  }

  function recordRecent(converterId) {
    state.recents = [converterId, ...state.recents.filter((id) => id !== converterId)].slice(0, 6);
    saveJson(STORAGE_RECENTS, state.recents);
  }

  function getSelectedConverter() {
    return state.selectedConverterId ? E.getConverter(state.selectedConverterId) : null;
  }

  function getQuickPresets(converter) {
    if (converter.mode === 'case') {
      return [
        { label: 'sample_text', value: 'Unit-ed Engineering_Converter v1' },
        { label: 'camelCase', value: 'thermalConductivityMatrix' },
        { label: 'ALL CAPS', value: 'STANDARD GRAVITY CONSTANT' }
      ];
    }
    if (converter.mode === 'numbers') {
      if (state.fromUnitId === 'base16') return [{ label: 'FF', value: 'FF' }, { label: 'CAFE', value: 'CAFE' }, { label: '1000', value: '1000' }];
      if (state.fromUnitId === 'base2') return [{ label: '101010', value: '101010' }, { label: '11111111', value: '11111111' }];
      if (state.fromUnitId === 'roman') return [{ label: 'XLII', value: 'XLII' }, { label: 'MMXXVI', value: 'MMXXVI' }];
      return [{ label: '42', value: '42' }, { label: '255', value: '255' }, { label: '1024', value: '1024' }, { label: '2026', value: '2026' }];
    }
    if (converter.mode === 'temperature') {
      return [
        { label: '0', value: '0' },
        { label: '20', value: '20' },
        { label: '37', value: '37' },
        { label: '100', value: '100' },
        { label: '-40', value: '-40' },
        { label: '273.15', value: '273.15' }
      ];
    }
    return [
      { label: '1', value: '1' },
      { label: '10', value: '10' },
      { label: '100', value: '100' },
      { label: '1000', value: '1000' },
      { label: '0.5', value: '0.5' },
      { label: 'pi', value: '3.14159265' }
    ];
  }

  function selectFamily(converterId) {
    const conv = E.getConverter(converterId);
    if (!conv) return;
    const units = E.getUnits(conv);
    const changed = state.selectedConverterId !== converterId;
    state.selectedConverterId = converterId;
    if (changed || !units.some((u) => u.id === state.fromUnitId)) {
      state.fromUnitId = units[0].id;
      state.rawValue = '';
    }
    state.unitSearch = '';
    state.resultSearch = '';
    state.error = null;
    state.step = 2;
    recordRecent(converterId);
    render();
    focusMainInput();
  }

  function focusMainInput() {
    requestAnimationFrame(() => {
      const inp = document.getElementById('value-input');
      if (inp) inp.focus();
    });
  }

  function runConversionAndAdvance() {
    const conv = getSelectedConverter();
    if (!conv) return;
    const check = E.convertAll(conv.id, state.fromUnitId, state.rawValue, {
      precision: state.precision,
      currencyRates: state.fxCache && state.fxCache.rates
    });
    if (!check.ok) {
      state.error = check.error;
      render();
      focusMainInput();
      return;
    }
    state.error = null;
    state.resultSearch = '';
    state.step = 3;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function goToStep(targetStep) {
    if (targetStep === 1) {
      state.step = 1;
      state.error = null;
      render();
      return;
    }
    if (targetStep === 2 && state.selectedConverterId) {
      state.step = 2;
      state.error = null;
      render();
      focusMainInput();
      return;
    }
    if (targetStep === 3 && state.selectedConverterId) {
      runConversionAndAdvance();
    }
  }

  function goBack() {
    if (state.step === 3) {
      goToStep(2);
      return true;
    }
    if (state.step === 2) {
      goToStep(1);
      return true;
    }
    return false;
  }

  async function syncLiveFx() {
    if (state.fxLoading) return;
    state.fxLoading = true;
    render();
    try {
      const resp = await fetch('https://open.er-api.com/v6/latest/USD', { cache: 'no-store' });
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      const data = await resp.json();
      if (!data || !data.rates) throw new Error('Malformed payload');
      const inverted = {};
      for (const [code, perUsd] of Object.entries(data.rates)) {
        if (typeof perUsd === 'number' && perUsd > 0) {
          inverted[code] = 1 / perUsd;
        }
      }
      state.fxCache = {
        updatedAt: data.time_last_update_utc || new Date().toISOString(),
        rates: inverted
      };
      saveJson(STORAGE_FX, state.fxCache);
      showToast('Live FX rates synced');
    } catch (_) {
      showToast('Offline — using built-in reference rates');
    } finally {
      state.fxLoading = false;
      render();
    }
  }

  function renderStepper() {
    const conv = getSelectedConverter();
    const units = conv ? E.getUnits(conv) : [];
    const fromUnit = units.find((u) => u.id === state.fromUnitId);
    const hasValidResult = Boolean(conv && state.rawValue.trim().length > 0);

    const s1Sub = conv ? conv.name : '79 Families';
    const s2Sub = conv && fromUnit
      ? (state.rawValue.trim() ? state.rawValue.trim() + ' ' + fromUnit.symbol : fromUnit.name)
      : 'Value & Unit';
    const s3Sub = conv ? units.length + ' Outputs' : 'Full Matrix';

    const steps = [
      { n: 1, label: 'Measurement Type', sub: s1Sub, enabled: true },
      { n: 2, label: 'Input Value', sub: s2Sub, enabled: Boolean(conv) },
      { n: 3, label: 'All Conversions', sub: s3Sub, enabled: hasValidResult }
    ];

    els.stepper.innerHTML = steps.map((s) => {
      const cls = ['step-btn'];
      if (state.step === s.n) cls.push('active');
      else if (state.step > s.n) cls.push('done');
      return (
        '<button type="button" class="' + cls.join(' ') + '" data-step="' + s.n + '"' + (s.enabled ? '' : ' disabled') + '>' +
          '<span class="step-num">0' + s.n + '</span>' +
          '<span class="step-meta">' +
            '<div class="step-label">' + esc(s.label) + '</div>' +
            '<div class="step-sub">' + esc(s.sub) + '</div>' +
          '</span>' +
        '</button>'
      );
    }).join('');

    els.telemetry.textContent = 'STEP 0' + state.step + '/03 · ' + E.CONVERTERS.length + ' CONVERTERS';
  }

  function renderStep1() {
    const query = state.familySearch.trim();
    let list = query ? E.searchConverters(query) : E.getConvertersByCategory(state.category);
    if (query && state.category !== 'all') {
      list = list.filter((c) => c.category === state.category);
    }

    const catCounts = { all: E.CONVERTERS.length };
    for (const c of E.CONVERTERS) {
      catCounts[c.category] = (catCounts[c.category] || 0) + 1;
    }

    const catPills = [
      { id: 'all', name: 'All Converters', code: 'ALL' },
      ...E.CATEGORIES
    ].map((cat) => {
      const active = state.category === cat.id ? ' active' : '';
      return (
        '<button type="button" class="cat-pill' + active + '" data-cat="' + esc(cat.id) + '">' +
          '<span>' + esc(cat.name) + '</span>' +
          '<span class="cat-count">' + (catCounts[cat.id] || 0) + '</span>' +
        '</button>'
      );
    }).join('');

    const recentItems = state.recents
      .map((id) => E.getConverter(id))
      .filter(Boolean);

    const recentsHtml = recentItems.length
      ? '<div class="recents-row"><span class="recents-label">Quick Launch:</span>' +
        recentItems.map((c) => '<button type="button" class="recent-chip" data-family="' + esc(c.id) + '">' + esc(c.name) + '</button>').join('') +
        '</div>'
      : '';

    const cardsHtml = list.length
      ? '<div class="family-grid">' + list.map((c) => {
        const code = catCodeMap[c.category] || 'SYS';
        return (
          '<button type="button" class="family-card" data-family="' + esc(c.id) + '">' +
            '<div class="family-card-top">' +
              '<span class="family-code">' + esc(code) + '</span>' +
              '<span class="family-units-count">' + c.units.length + ' UNITS</span>' +
            '</div>' +
            '<div class="family-name">' + esc(c.name) + '</div>' +
            '<div class="family-desc">' + esc(c.desc) + '</div>' +
          '</button>'
        );
      }).join('') + '</div>'
      : '<div class="empty-state">No converters matched "' + esc(query) + '". Try searching by unit name or symbol (e.g. psi, Nm, MHz, GiB).</div>';

    els.stage.innerHTML =
      '<section class="panel">' +
        '<div class="section-head">' +
          '<div>' +
            '<div class="eyebrow">STEP 01 // SELECT MEASUREMENT FAMILY</div>' +
            '<h1 class="section-title">Choose a Converter</h1>' +
            '<p class="section-desc">All 79 measurement families across 9 engineering &amp; everyday domains.</p>' +
          '</div>' +
          '<div class="telemetry-pill">' + list.length + ' SHOWN</div>' +
        '</div>' +
        '<div class="search-wrap">' +
          '<span class="search-icon" aria-hidden="true">&#9906;</span>' +
          '<input id="family-search" type="search" placeholder="Filter families or search any unit (e.g. torque, psi, kelvin, hex, lumen)..." value="' + esc(state.familySearch) + '" autocomplete="off" />' +
        '</div>' +
        '<div class="cat-bar" role="tablist">' + catPills + '</div>' +
        recentsHtml +
        cardsHtml +
      '</section>';

    const searchInput = document.getElementById('family-search');
    if (searchInput) {
      searchInput.addEventListener('input', (ev) => {
        state.familySearch = ev.target.value;
        renderStep1ListOnly();
      });
    }
  }

  function renderStep1ListOnly() {
    const query = state.familySearch.trim();
    let list = query ? E.searchConverters(query) : E.getConvertersByCategory(state.category);
    if (query && state.category !== 'all') {
      list = list.filter((c) => c.category === state.category);
    }
    const grid = els.stage.querySelector('.family-grid, .empty-state');
    const shownPill = els.stage.querySelector('.section-head .telemetry-pill');
    if (shownPill) shownPill.textContent = list.length + ' SHOWN';
    if (!grid) return;
    const wrapper = document.createElement('div');
    wrapper.innerHTML = list.length
      ? '<div class="family-grid">' + list.map((c) => {
        const code = catCodeMap[c.category] || 'SYS';
        return (
          '<button type="button" class="family-card" data-family="' + esc(c.id) + '">' +
            '<div class="family-card-top">' +
              '<span class="family-code">' + esc(code) + '</span>' +
              '<span class="family-units-count">' + c.units.length + ' UNITS</span>' +
            '</div>' +
            '<div class="family-name">' + esc(c.name) + '</div>' +
            '<div class="family-desc">' + esc(c.desc) + '</div>' +
          '</button>'
        );
      }).join('') + '</div>'
      : '<div class="empty-state">No converters matched "' + esc(query) + '".</div>';
    grid.replaceWith(wrapper.firstChild);
  }

  function renderStep2() {
    const conv = getSelectedConverter();
    if (!conv) {
      state.step = 1;
      render();
      return;
    }
    const units = E.getUnits(conv);
    const selectedUnit = units.find((u) => u.id === state.fromUnitId) || units[0];
    state.fromUnitId = selectedUnit.id;

    const uq = state.unitSearch.trim().toLowerCase();
    const filteredUnits = uq
      ? units.filter((u) => u.name.toLowerCase().includes(uq) || u.symbol.toLowerCase().includes(uq) || u.id.toLowerCase().includes(uq))
      : units;

    const isTextMode = conv.mode === 'case' || conv.mode === 'numbers';
    const inputMode = isTextMode ? 'text' : 'decimal';
    const placeholder = conv.mode === 'case'
      ? 'Enter text string to convert...' 
      : conv.mode === 'numbers'
        ? 'Enter ' + selectedUnit.name + ' value...'
        : 'Enter numeric value (e.g. 100 or 2.5e-3)...';

    const presets = getQuickPresets(conv);
    const presetsHtml = presets.map((p) =>
      '<button type="button" class="quick-btn" data-preset="' + esc(p.value) + '">' + esc(p.label) + '</button>'
    ).join('');

    const unitPickerHtml = conv.mode === 'case'
      ? ''
      : '<div class="section-head" style="margin-top:4px;margin-bottom:10px;padding-bottom:8px;">' +
          '<div>' +
            '<div class="eyebrow">SOURCE UNIT (' + units.length + ' AVAILABLE)</div>' +
            '<div style="font-size:0.88rem;color:var(--text-1);">Select the unit of your original measurement</div>' +
          '</div>' +
        '</div>' +
        (units.length > 10
          ? '<div class="search-wrap"><span class="search-icon" aria-hidden="true">&#9906;</span><input id="unit-search" type="search" placeholder="Filter source units..." value="' + esc(state.unitSearch) + '" autocomplete="off" /></div>'
          : '') +
        '<div class="unit-grid" id="unit-grid">' +
          filteredUnits.map((u) => {
            const sel = u.id === selectedUnit.id ? ' selected' : '';
            return (
              '<button type="button" class="unit-option' + sel + '" data-unit="' + esc(u.id) + '">' +
                '<span class="unit-option-name">' + esc(u.name) + '</span>' +
                '<span class="unit-option-sym">' + esc(u.symbol) + '</span>' +
              '</button>'
            );
          }).join('') +
        '</div>';

    const fxNote = conv.mode === 'currency'
      ? '<div class="rate-note">' +
          '<span>' + (state.fxCache ? 'Rates synced: ' + esc(state.fxCache.updatedAt) : 'Using offline reference rates (USD base)') + '</span>' +
          '<button type="button" class="btn btn-sm" id="sync-fx-btn"' + (state.fxLoading ? ' disabled' : '') + '>' +
            (state.fxLoading ? 'Syncing...' : 'Sync Live Rates') +
          '</button>' +
        '</div>'
      : '';

    els.stage.innerHTML =
      '<section class="panel">' +
        '<div class="section-head">' +
          '<div>' +
            '<div class="eyebrow">STEP 02 // ' + esc(catNameMap[conv.category] || conv.category) + ' &middot; ' + esc(conv.name) + '</div>' +
            '<h1 class="section-title">Enter Original Value</h1>' +
            '<p class="section-desc">' + esc(conv.desc) + '</p>' +
          '</div>' +
          '<button type="button" class="btn btn-ghost btn-sm" id="change-family-btn">&larr; Change Type</button>' +
        '</div>' +
        fxNote +
        '<div class="input-hero">' +
          '<div class="value-input-row">' +
            '<input id="value-input" class="big-input" type="text" inputmode="' + inputMode + '" autocomplete="off" spellcheck="false" placeholder="' + esc(placeholder) + '" value="' + esc(state.rawValue) + '" />' +
            '<div class="selected-unit-badge">' +
              '<span class="selected-unit-sym" id="badge-sym">' + esc(selectedUnit.symbol) + '</span>' +
              '<span class="selected-unit-lbl" id="badge-name">' + esc(selectedUnit.name) + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="quick-bar">' +
            '<span class="recents-label">Presets:</span>' +
            presetsHtml +
            '<button type="button" class="quick-btn" id="clear-val-btn">Clear</button>' +
          '</div>' +
          (state.error ? '<div class="error-banner" role="alert">' + esc(state.error) + '</div>' : '') +
        '</div>' +
        unitPickerHtml +
        '<div class="wizard-footer">' +
          '<button type="button" class="btn" id="step2-back">&larr; Back to Types</button>' +
          '<button type="button" class="btn btn-primary" id="step2-convert">Convert to All ' + units.length + ' Units &rarr;</button>' +
        '</div>' +
      '</section>';

    const valInput = document.getElementById('value-input');
    if (valInput) {
      valInput.addEventListener('input', (ev) => {
        state.rawValue = ev.target.value;
        if (state.error) {
          state.error = null;
          const errEl = els.stage.querySelector('.error-banner');
          if (errEl) errEl.remove();
        }
        renderStepper();
      });
      valInput.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          runConversionAndAdvance();
        }
      });
    }

    const unitSearch = document.getElementById('unit-search');
    if (unitSearch) {
      unitSearch.addEventListener('input', (ev) => {
        state.unitSearch = ev.target.value;
        const uGrid = document.getElementById('unit-grid');
        if (!uGrid) return;
        const q = state.unitSearch.trim().toLowerCase();
        const filtered = q
          ? units.filter((u) => u.name.toLowerCase().includes(q) || u.symbol.toLowerCase().includes(q) || u.id.toLowerCase().includes(q))
          : units;
        uGrid.innerHTML = filtered.map((u) => {
          const sel = u.id === state.fromUnitId ? ' selected' : '';
          return (
            '<button type="button" class="unit-option' + sel + '" data-unit="' + esc(u.id) + '">' +
              '<span class="unit-option-name">' + esc(u.name) + '</span>' +
              '<span class="unit-option-sym">' + esc(u.symbol) + '</span>' +
            '</button>'
          );
        }).join('');
      });
    }
  }

  function renderStep3() {
    const conv = getSelectedConverter();
    if (!conv) {
      state.step = 1;
      render();
      return;
    }
    const calc = E.convertAll(conv.id, state.fromUnitId, state.rawValue, {
      precision: state.precision,
      currencyRates: state.fxCache && state.fxCache.rates
    });
    if (!calc.ok) {
      state.error = calc.error;
      state.step = 2;
      render();
      return;
    }

    const rq = state.resultSearch.trim().toLowerCase();
    const visible = rq
      ? calc.results.filter((r) =>
        r.name.toLowerCase().includes(rq) ||
        r.symbol.toLowerCase().includes(rq) ||
        r.tag.toLowerCase().includes(rq) ||
        r.formatted.toLowerCase().includes(rq)
      )
      : calc.results;

    const showPrecision = conv.mode !== 'case' && conv.mode !== 'numbers' && conv.mode !== 'currency';
    const precSelect = showPrecision
      ? '<label class="precision-group">SIG FIGS <select id="precision-select">' +
        [4, 6, 8, 10, 12].map((p) => '<option value="' + p + '"' + (state.precision === p ? ' selected' : '') + '>' + p + '</option>').join('') +
        '</select></label>'
      : '';

    const fxNote = conv.mode === 'currency'
      ? '<div class="rate-note">' +
          '<span>' + (state.fxCache ? 'FX Synced: ' + esc(state.fxCache.updatedAt) : 'Built-in reference rates (USD base)') + '</span>' +
          '<button type="button" class="btn btn-sm" id="sync-fx-btn"' + (state.fxLoading ? ' disabled' : '') + '>' +
            (state.fxLoading ? 'Syncing...' : 'Refresh Live FX') +
          '</button>' +
        '</div>'
      : '';

    const cardsHtml = visible.length
      ? '<div class="results-grid" id="results-grid">' + visible.map((r) => {
        const srcCls = r.isSource ? ' is-source' : '';
        const badge = r.isSource ? 'SOURCE' : r.tag;
        const copyPayload = conv.mode === 'case' || conv.mode === 'numbers'
          ? r.formatted
          : r.formatted + ' ' + r.symbol;
        return (
          '<article class="result-card' + srcCls + '" data-copy="' + esc(copyPayload) + '" data-unit-id="' + esc(r.id) + '" tabindex="0" role="button" aria-label="Copy ' + esc(r.name) + ' result">' +
            '<div class="result-top">' +
              '<span class="result-name">' + esc(r.name) + '</span>' +
              '<span class="tag-badge">' + esc(badge) + '</span>' +
            '</div>' +
            '<div class="result-val-row">' +
              '<span class="result-val">' + esc(r.formatted) + '</span>' +
              '<span class="result-sym">' + esc(r.symbol) + '</span>' +
            '</div>' +
            '<div class="result-hint">' +
              '<span>TAP TO COPY</span>' +
              '<span>' + esc(r.id) + '</span>' +
            '</div>' +
          '</article>'
        );
      }).join('') + '</div>'
      : '<div class="empty-state">No output units match "' + esc(state.resultSearch) + '".</div>';

    els.stage.innerHTML =
      '<section class="panel">' +
        '<div class="section-head">' +
          '<div>' +
            '<div class="eyebrow">STEP 03 // FULL CONVERSION MATRIX &middot; ' + esc(conv.name) + '</div>' +
            '<h1 class="section-title">All ' + calc.results.length + ' Output Units</h1>' +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<button type="button" class="btn btn-sm" id="copy-all-btn">Copy All (TSV)</button>' +
            '<button type="button" class="btn btn-sm" id="edit-val-btn">Edit Value</button>' +
            '<button type="button" class="btn btn-primary btn-sm" id="new-conv-btn">New Conversion</button>' +
          '</div>' +
        '</div>' +
        '<div class="source-banner">' +
          '<div>' +
            '<div class="eyebrow">ORIGINAL INPUT</div>' +
            '<div class="source-value-display">' + esc(calc.inputDisplay) + '<span class="sym">' + esc(calc.fromUnit.symbol) + '</span></div>' +
            '<div class="source-meta">' + esc(calc.fromUnit.name) + ' &middot; ' + esc(catNameMap[conv.category] || conv.category) + '</div>' +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<button type="button" class="btn" id="banner-edit-btn">&larr; Modify Input</button>' +
          '</div>' +
        '</div>' +
        fxNote +
        '<div class="results-toolbar">' +
          '<div class="search-wrap">' +
            '<span class="search-icon" aria-hidden="true">&#9906;</span>' +
            '<input id="result-search" type="search" placeholder="Filter output units (e.g. SI, IMP, inch, bar)..." value="' + esc(state.resultSearch) + '" autocomplete="off" />' +
          '</div>' +
          precSelect +
        '</div>' +
        cardsHtml +
        '<div class="wizard-footer">' +
          '<button type="button" class="btn" id="step3-back">&larr; Back to Input</button>' +
          '<button type="button" class="btn btn-primary" id="step3-home">Start New Wizard &rarr;</button>' +
        '</div>' +
      '</section>';

    const resSearch = document.getElementById('result-search');
    if (resSearch) {
      resSearch.addEventListener('input', (ev) => {
        state.resultSearch = ev.target.value;
        renderStep3GridOnly(calc);
      });
    }

    const precEl = document.getElementById('precision-select');
    if (precEl) {
      precEl.addEventListener('change', (ev) => {
        state.precision = Number(ev.target.value) || 8;
        renderStep3();
      });
    }

    const copyAllBtn = document.getElementById('copy-all-btn');
    if (copyAllBtn) {
      copyAllBtn.addEventListener('click', () => {
        const header = 'Unit\tSymbol\tValue';
        const lines = calc.results.map((r) => r.name + '\t' + r.symbol + '\t' + r.formatted);
        copyText([header, ...lines].join('\n'), 'Copied all ' + calc.results.length + ' conversions');
      });
    }
  }

  function renderStep3GridOnly(calc) {
    const rq = state.resultSearch.trim().toLowerCase();
    const visible = rq
      ? calc.results.filter((r) =>
        r.name.toLowerCase().includes(rq) ||
        r.symbol.toLowerCase().includes(rq) ||
        r.tag.toLowerCase().includes(rq) ||
        r.formatted.toLowerCase().includes(rq)
      )
      : calc.results;
    const conv = calc.converter;
    const old = els.stage.querySelector('#results-grid, .empty-state');
    if (!old) return;
    const wrap = document.createElement('div');
    wrap.innerHTML = visible.length
      ? '<div class="results-grid" id="results-grid">' + visible.map((r) => {
        const srcCls = r.isSource ? ' is-source' : '';
        const badge = r.isSource ? 'SOURCE' : r.tag;
        const copyPayload = conv.mode === 'case' || conv.mode === 'numbers'
          ? r.formatted
          : r.formatted + ' ' + r.symbol;
        return (
          '<article class="result-card' + srcCls + '" data-copy="' + esc(copyPayload) + '" data-unit-id="' + esc(r.id) + '" tabindex="0" role="button">' +
            '<div class="result-top">' +
              '<span class="result-name">' + esc(r.name) + '</span>' +
              '<span class="tag-badge">' + esc(badge) + '</span>' +
            '</div>' +
            '<div class="result-val-row">' +
              '<span class="result-val">' + esc(r.formatted) + '</span>' +
              '<span class="result-sym">' + esc(r.symbol) + '</span>' +
            '</div>' +
            '<div class="result-hint">' +
              '<span>TAP TO COPY</span>' +
              '<span>' + esc(r.id) + '</span>' +
            '</div>' +
          '</article>'
        );
      }).join('') + '</div>'
      : '<div class="empty-state">No output units match "' + esc(state.resultSearch) + '".</div>';
    old.replaceWith(wrap.firstChild);
  }

  function render() {
    renderStepper();
    if (state.step === 1) renderStep1();
    else if (state.step === 2) renderStep2();
    else renderStep3();
  }

  // Event delegation for stepper
  els.stepper.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-step]');
    if (!btn || btn.disabled) return;
    goToStep(Number(btn.dataset.step));
  });

  els.brand.addEventListener('click', () => goToStep(1));

  // Event delegation for stage
  els.stage.addEventListener('click', (ev) => {
    const catBtn = ev.target.closest('[data-cat]');
    if (catBtn) {
      state.category = catBtn.dataset.cat;
      renderStep1();
      return;
    }

    const famBtn = ev.target.closest('[data-family]');
    if (famBtn) {
      selectFamily(famBtn.dataset.family);
      return;
    }

    const presetBtn = ev.target.closest('[data-preset]');
    if (presetBtn) {
      state.rawValue = presetBtn.dataset.preset;
      state.error = null;
      const inp = document.getElementById('value-input');
      if (inp) inp.value = state.rawValue;
      const errEl = els.stage.querySelector('.error-banner');
      if (errEl) errEl.remove();
      renderStepper();
      focusMainInput();
      return;
    }

    const unitBtn = ev.target.closest('[data-unit]');
    if (unitBtn) {
      state.fromUnitId = unitBtn.dataset.unit;
      const conv = getSelectedConverter();
      if (conv) {
        const unit = E.getUnits(conv).find((u) => u.id === state.fromUnitId);
        if (unit) {
          const symEl = document.getElementById('badge-sym');
          const nameEl = document.getElementById('badge-name');
          if (symEl) symEl.textContent = unit.symbol;
          if (nameEl) nameEl.textContent = unit.name;
        }
      }
      els.stage.querySelectorAll('.unit-option.selected').forEach((el) => el.classList.remove('selected'));
      unitBtn.classList.add('selected');
      renderStepper();
      return;
    }

    if (ev.target.closest('#clear-val-btn')) {
      state.rawValue = '';
      state.error = null;
      const inp = document.getElementById('value-input');
      if (inp) inp.value = '';
      renderStepper();
      focusMainInput();
      return;
    }

    if (ev.target.closest('#change-family-btn') || ev.target.closest('#step2-back') || ev.target.closest('#new-conv-btn') || ev.target.closest('#step3-home')) {
      goToStep(1);
      return;
    }

    if (ev.target.closest('#step2-convert')) {
      runConversionAndAdvance();
      return;
    }

    if (ev.target.closest('#edit-val-btn') || ev.target.closest('#banner-edit-btn') || ev.target.closest('#step3-back')) {
      goToStep(2);
      return;
    }

    if (ev.target.closest('#sync-fx-btn')) {
      syncLiveFx();
      return;
    }

    const resCard = ev.target.closest('.result-card[data-copy]');
    if (resCard) {
      copyText(resCard.dataset.copy, 'Copied: ' + resCard.dataset.copy);
    }
  });

  // Keyboard activation on result cards
  els.stage.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      const resCard = ev.target.closest('.result-card[data-copy]');
      if (resCard) {
        ev.preventDefault();
        copyText(resCard.dataset.copy, 'Copied: ' + resCard.dataset.copy);
      }
    }
  });

  // Expose wizard navigation hook for Android WebView hardware Back button
  window.UnitedWizard = {
    goBack,
    getStep: () => state.step
  };

  render();
})();
