(function (root) {
  'use strict';

  const C_LIGHT = 299792458;

  function loadParts() {
    if (typeof module !== 'undefined' && module.exports) {
      const p1 = require('./data-common.js');
      const p2 = require('./data-fluids-light.js');
      const p3 = require('./data-electricity-mag.js');
      const p4 = require('./data-rad-other.js');
      return {
        CATEGORIES: p1.CATEGORIES,
        CONVERTERS: [
          ...p1.CONVERTERS_PART1,
          ...p2.CONVERTERS_PART2,
          ...p3.CONVERTERS_PART3,
          ...p4.CONVERTERS_PART4
        ]
      };
    }
    return {
      CATEGORIES: root.UnitedDataCommon.CATEGORIES,
      CONVERTERS: [
        ...root.UnitedDataCommon.CONVERTERS_PART1,
        ...root.UnitedDataFluidsLight.CONVERTERS_PART2,
        ...root.UnitedDataElecMag.CONVERTERS_PART3,
        ...root.UnitedDataRadOther.CONVERTERS_PART4
      ]
    };
  }

  const { CATEGORIES, CONVERTERS } = loadParts();
  const CONVERTER_MAP = new Map(CONVERTERS.map((c) => [c.id, c]));

  // Normalize unit tuple [id, name, symbol, factor, tag, extra] into object
  function getUnits(converter) {
    return converter.units.map((u) => ({
      id: u[0],
      name: u[1],
      symbol: u[2],
      factor: u[3],
      tag: u[4] || 'SI',
      extra: u[5]
    }));
  }

  function getConverter(id) {
    return CONVERTER_MAP.get(id) || null;
  }

  function getConvertersByCategory(categoryId) {
    if (!categoryId || categoryId === 'all') return CONVERTERS;
    return CONVERTERS.filter((c) => c.category === categoryId);
  }

  function searchConverters(query) {
    const q = String(query || '').trim().toLowerCase();
    if (!q) return CONVERTERS;
    return CONVERTERS.filter((c) => {
      if (c.name.toLowerCase().includes(q)) return true;
      if (c.desc.toLowerCase().includes(q)) return true;
      if (c.category.toLowerCase().includes(q)) return true;
      return c.units.some(
        (u) => u[1].toLowerCase().includes(q) || u[2].toLowerCase().includes(q) || u[0].toLowerCase() === q
      );
    });
  }

  // ---------- Temperature ----------
  function tempToKelvin(val, unitId) {
    switch (unitId) {
      case 'K': return val;
      case 'C': return val + 273.15;
      case 'F': return (val - 32) * (5 / 9) + 273.15;
      case 'R': return val * (5 / 9);
      case 'Re': return val * 1.25 + 273.15;
      case 'N': return val * (100 / 33) + 273.15;
      case 'De': return 373.15 - val * (2 / 3);
      case 'Ro': return (val - 7.5) * (40 / 21) + 273.15;
      default: return NaN;
    }
  }

  function kelvinToTemp(k, unitId) {
    switch (unitId) {
      case 'K': return k;
      case 'C': return k - 273.15;
      case 'F': return (k - 273.15) * (9 / 5) + 32;
      case 'R': return k * (9 / 5);
      case 'Re': return (k - 273.15) * 0.8;
      case 'N': return (k - 273.15) * 0.33;
      case 'De': return (373.15 - k) * 1.5;
      case 'Ro': return (k - 273.15) * (21 / 40) + 7.5;
      default: return NaN;
    }
  }

  // ---------- Case Converter ----------
  function tokenizeWords(input) {
    const str = String(input || '');
    const cleaned = str
      .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
      .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
      .replace(/[\-_./\\]+/g, ' ')
      .trim();
    if (!cleaned) return [];
    return cleaned.split(/\s+/).filter(Boolean);
  }

  function convertCase(input, targetId) {
    const str = String(input == null ? '' : input);
    const words = tokenizeWords(str);
    const cap = (w) => (w ? w[0].toUpperCase() + w.slice(1).toLowerCase() : '');
    switch (targetId) {
      case 'raw': return str;
      case 'upper': return str.toUpperCase();
      case 'lower': return str.toLowerCase();
      case 'title':
        return str.replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.slice(1).toLowerCase());
      case 'sentence': {
        const lower = str.toLowerCase();
        return lower.replace(/(^\s*[a-z]|[.!?]\s+[a-z])/g, (m) => m.toUpperCase());
      }
      case 'camel':
        return words.map((w, i) => (i === 0 ? w.toLowerCase() : cap(w))).join('');
      case 'pascal':
        return words.map((w) => cap(w)).join('');
      case 'snake':
        return words.map((w) => w.toLowerCase()).join('_');
      case 'screaming_snake':
        return words.map((w) => w.toUpperCase()).join('_');
      case 'kebab':
        return words.map((w) => w.toLowerCase()).join('-');
      case 'cobol':
        return words.map((w) => w.toUpperCase()).join('-');
      case 'train':
        return words.map((w) => cap(w)).join('-');
      case 'dot':
        return words.map((w) => w.toLowerCase()).join('.');
      case 'path':
        return words.map((w) => w.toLowerCase()).join('/');
      case 'alternating': {
        let idx = 0;
        return Array.from(str).map((ch) => {
          if (/[a-zA-Z]/.test(ch)) {
            const out = idx % 2 === 0 ? ch.toLowerCase() : ch.toUpperCase();
            idx++;
            return out;
          }
          return ch;
        }).join('');
      }
      case 'inverse':
        return Array.from(str).map((ch) => {
          if (ch === ch.toUpperCase() && ch !== ch.toLowerCase()) return ch.toLowerCase();
          if (ch === ch.toLowerCase() && ch !== ch.toUpperCase()) return ch.toUpperCase();
          return ch;
        }).join('');
      case 'reverse':
        return Array.from(str).reverse().join('');
      default:
        return str;
    }
  }

  // ---------- Numbers / Radix Converter ----------
  const ROMAN_TABLE = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
    [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
    [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']
  ];

  function toRoman(num) {
    if (!Number.isFinite(num)) return 'N/A';
    const n = Math.trunc(num);
    if (n !== num || n < 1 || n > 3999) return 'Out of range (1–3999)';
    let rem = n;
    let out = '';
    for (const [val, sym] of ROMAN_TABLE) {
      while (rem >= val) {
        out += sym;
        rem -= val;
      }
    }
    return out;
  }

  function fromRoman(str) {
    const s = String(str || '').trim().toUpperCase();
    if (!s || !/^[IVXLCDM]+$/.test(s)) return NaN;
    const map = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
    let total = 0;
    for (let i = 0; i < s.length; i++) {
      const curr = map[s[i]];
      const next = map[s[i + 1]] || 0;
      total += curr < next ? -curr : curr;
    }
    if (total < 1 || total > 3999 || toRoman(total) !== s) return NaN;
    return total;
  }

  function parseRadixNumber(rawStr, radix) {
    let s = String(rawStr == null ? '' : rawStr).trim().replace(/[_,\s]/g, '');
    if (!s) return NaN;
    if (radix === 'roman') return fromRoman(s);
    if (radix === 'sci') {
      const n = Number(s);
      return Number.isFinite(n) ? n : NaN;
    }
    const neg = s.startsWith('-');
    if (neg || s.startsWith('+')) s = s.slice(1);
    if (radix === 16 && /^0x/i.test(s)) s = s.slice(2);
    if (radix === 2 && /^0b/i.test(s)) s = s.slice(2);
    if (radix === 8 && /^0o/i.test(s)) s = s.slice(2);
    if (!s) return NaN;
    const parts = s.split('.');
    if (parts.length > 2) return NaN;
    const digits = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const allowed = digits.slice(0, radix);
    const intPart = parts[0].toUpperCase();
    const fracPart = (parts[1] || '').toUpperCase();
    if (!intPart && !fracPart) return NaN;

    let value = 0;
    for (const ch of intPart) {
      const d = allowed.indexOf(ch);
      if (d < 0) return NaN;
      value = value * radix + d;
    }
    if (fracPart) {
      let mult = 1 / radix;
      for (const ch of fracPart) {
        const d = allowed.indexOf(ch);
        if (d < 0) return NaN;
        value += d * mult;
        mult /= radix;
      }
    }
    return neg ? -value : value;
  }

  function formatRadixNumber(num, radix) {
    if (!Number.isFinite(num)) return 'Invalid';
    if (radix === 'roman') return toRoman(num);
    if (radix === 'sci') return num === 0 ? '0' : num.toExponential(6).replace(/\.?0+e/, 'e');
    if (Math.abs(num) > Number.MAX_SAFE_INTEGER) return 'Overflow';
    const neg = num < 0;
    const absVal = Math.abs(num);
    const intPart = Math.floor(absVal);
    let fracPart = absVal - intPart;
    let out = intPart.toString(radix).toUpperCase();
    if (fracPart > 1e-12) {
      let fracStr = '';
      for (let i = 0; i < 10 && fracPart > 1e-12; i++) {
        fracPart *= radix;
        const digit = Math.floor(fracPart + 1e-12);
        fracStr += digit.toString(radix).toUpperCase();
        fracPart -= digit;
      }
      fracStr = fracStr.replace(/0+$/, '');
      if (fracStr) out += '.' + fracStr;
    }
    return (neg ? '-' : '') + out;
  }

  // ---------- Number Formatting ----------
  function formatEngineeringNumber(val, precision) {
    if (typeof val === 'string') return val;
    if (!Number.isFinite(val)) return 'Undefined';
    if (Object.is(val, -0) || val === 0) return '0';

    const sig = precision || 8;
    const abs = Math.abs(val);

    // Use scientific notation for very large or very small magnitudes
    if (abs >= 1e12 || abs < 1e-6) {
      const exp = val.toExponential(Math.min(sig - 1, 7));
      return exp.replace(/(\.\d*?[1-9])0+e/, '$1e').replace(/\.0+e/, 'e');
    }

    // Clean floating point artifacts using toPrecision
    const rounded = Number(val.toPrecision(sig));
    const str = String(rounded);
    if (str.includes('e') || str.includes('E')) {
      return rounded.toExponential(Math.min(sig - 1, 7)).replace(/(\.\d*?[1-9])0+e/, '$1e').replace(/\.0+e/, 'e');
    }

    // Add thin thousands grouping on integer part for readability when >= 10000
    const parts = str.split('.');
    if (parts[0].replace('-', '').length >= 5) {
      parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
    return parts.join('.');
  }

  // ---------- Master Convert All ----------
  function convertAll(converterId, fromUnitId, rawInput, options) {
    const opts = options || {};
    const converter = getConverter(converterId);
    if (!converter) {
      return { ok: false, error: 'Unknown converter: ' + converterId, results: [] };
    }
    const units = getUnits(converter);
    const fromUnit = units.find((u) => u.id === fromUnitId) || units[0];

    // Text / Case Converter
    if (converter.mode === 'case') {
      const text = String(rawInput == null ? '' : rawInput);
      if (!text.length) {
        return { ok: false, error: 'Enter text to convert', results: [] };
      }
      const results = units.map((u) => {
        const out = convertCase(text, u.id);
        return {
          id: u.id,
          name: u.name,
          symbol: u.symbol,
          tag: u.tag,
          value: out,
          formatted: out,
          isSource: u.id === fromUnit.id
        };
      });
      return { ok: true, converter, fromUnit, inputDisplay: text, results };
    }

    // Radix / Numbers Converter
    if (converter.mode === 'numbers') {
      const dec = parseRadixNumber(rawInput, fromUnit.factor);
      if (!Number.isFinite(dec)) {
        return { ok: false, error: 'Invalid ' + fromUnit.name + ' input', results: [] };
      }
      const results = units.map((u) => {
        const formatted = formatRadixNumber(dec, u.factor);
        return {
          id: u.id,
          name: u.name,
          symbol: u.symbol,
          tag: u.tag,
          value: dec,
          formatted,
          isSource: u.id === fromUnit.id
        };
      });
      return { ok: true, converter, fromUnit, inputDisplay: String(rawInput).trim(), results };
    }

    // Numeric converters
    const cleaned = String(rawInput == null ? '' : rawInput).trim().replace(/,/g, '');
    if (!cleaned) {
      return { ok: false, error: 'Enter a numeric value', results: [] };
    }
    const num = Number(cleaned);
    if (!Number.isFinite(num)) {
      return { ok: false, error: 'Invalid numeric value', results: [] };
    }

    // Temperature (affine)
    if (converter.mode === 'temperature') {
      const k = tempToKelvin(num, fromUnit.id);
      const results = units.map((u) => {
        const v = kelvinToTemp(k, u.id);
        return {
          id: u.id,
          name: u.name,
          symbol: u.symbol,
          tag: u.tag,
          value: v,
          formatted: formatEngineeringNumber(v, opts.precision),
          isSource: u.id === fromUnit.id
        };
      });
      return { ok: true, converter, fromUnit, inputDisplay: formatEngineeringNumber(num, 12), results };
    }

    // Fuel Consumption (direct distance/volume and inverse volume/distance)
    if (converter.mode === 'fuel') {
      if (num <= 0) {
        return { ok: false, error: 'Fuel consumption requires a positive value (> 0)', results: [] };
      }
      // Base is m / m^3 (distance per volume)
      const baseMPerM3 = fromUnit.extra ? 1 / (num * fromUnit.factor) : num * fromUnit.factor;
      const results = units.map((u) => {
        const v = u.extra ? (1 / baseMPerM3) / u.factor : baseMPerM3 / u.factor;
        return {
          id: u.id,
          name: u.name,
          symbol: u.symbol,
          tag: u.tag,
          value: v,
          formatted: formatEngineeringNumber(v, opts.precision),
          isSource: u.id === fromUnit.id
        };
      });
      return { ok: true, converter, fromUnit, inputDisplay: formatEngineeringNumber(num, 12), results };
    }

    // Frequency <-> Wavelength (lambda = c / f)
    if (converter.mode === 'freq-wave') {
      if (num <= 0) {
        return { ok: false, error: 'Frequency & wavelength require a positive value (> 0)', results: [] };
      }
      // Base is Hz
      const baseHz = fromUnit.extra ? C_LIGHT / (num * fromUnit.factor) : num * fromUnit.factor;
      const results = units.map((u) => {
        const v = u.extra ? (C_LIGHT / baseHz) / u.factor : baseHz / u.factor;
        return {
          id: u.id,
          name: u.name,
          symbol: u.symbol,
          tag: u.tag,
          value: v,
          formatted: formatEngineeringNumber(v, opts.precision),
          isSource: u.id === fromUnit.id
        };
      });
      return { ok: true, converter, fromUnit, inputDisplay: formatEngineeringNumber(num, 12), results };
    }

    // Linear & Currency
    const rateOverrides = (converter.mode === 'currency' && opts.currencyRates) || null;
    const getFactor = (u) => {
      if (rateOverrides && typeof rateOverrides[u.id] === 'number' && rateOverrides[u.id] > 0) {
        return rateOverrides[u.id];
      }
      return u.factor;
    };

    const baseVal = num * getFactor(fromUnit);
    const results = units.map((u) => {
      const v = baseVal / getFactor(u);
      return {
        id: u.id,
        name: u.name,
        symbol: u.symbol,
        tag: u.tag,
        value: v,
        formatted: converter.mode === 'currency'
          ? formatCurrencyNumber(v)
          : formatEngineeringNumber(v, opts.precision),
        isSource: u.id === fromUnit.id
      };
    });
    return { ok: true, converter, fromUnit, inputDisplay: formatEngineeringNumber(num, 12), results };
  }

  function formatCurrencyNumber(val) {
    if (!Number.isFinite(val)) return 'Undefined';
    if (val === 0) return '0.00';
    const abs = Math.abs(val);
    if (abs >= 0.01 && abs < 1e9) {
      const decimals = abs >= 1000 ? 2 : abs >= 1 ? 4 : 6;
      const fixed = val.toFixed(decimals);
      const [intP, decP] = fixed.split('.');
      const trimmedDec = decP.replace(/0+$/, '');
      const paddedDec = trimmedDec.length < 2 ? decP.slice(0, 2) : trimmedDec;
      const groupedInt = intP.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      return groupedInt + '.' + paddedDec;
    }
    return formatEngineeringNumber(val, 6);
  }

  const api = {
    CATEGORIES,
    CONVERTERS,
    getConverter,
    getConvertersByCategory,
    getUnits,
    searchConverters,
    convertAll,
    formatEngineeringNumber,
    formatCurrencyNumber,
    toRoman,
    fromRoman,
    convertCase
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.UnitedEngine = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
