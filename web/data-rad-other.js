(function (root) {
  'use strict';

  const IN = 0.0254;
  const FT = 0.3048;
  const PT_DTP = IN / 72; // Desktop publishing point (PostScript/CSS): 1/72 inch
  const PT_PRINTER = 0.0003514598; // Traditional printer's point
  const BD_FT = FT * FT * IN; // 1 board foot = 12 in x 12 in x 1 in = 144 in^3 = 0.002359737216 m^3

  const CONVERTERS_PART4 = [
    // ======================== RADIOLOGY CONVERTERS (4) ========================
    {
      id: 'radiation', category: 'radiology', name: 'Radiation', mode: 'linear',
      baseUnit: 'Gy', desc: 'Ionizing radiation dose & dose equivalent (Gy, Sv, rad, rem)',
      units: [
        ['Gy', 'Gray / Sievert (J/kg)', 'Gy', 1, 'SI'],
        ['Sv', 'Sievert (dose eq.)', 'Sv', 1, 'SI'],
        ['mSv', 'Millisievert', 'mSv', 1e-3, 'SI'],
        ['uSv', 'Microsievert', 'µSv', 1e-6, 'SI'],
        ['mGy', 'Milligray', 'mGy', 1e-3, 'SI'],
        ['uGy', 'Microgray', 'µGy', 1e-6, 'SI'],
        ['cGy', 'Centigray', 'cGy', 1e-2, 'SI'],
        ['kGy', 'Kilogray', 'kGy', 1e3, 'SI'],
        ['rad', 'Rad', 'rad', 1e-2, 'CGS'],
        ['mrad', 'Millirad', 'mrad', 1e-5, 'CGS'],
        ['rem', 'Rem', 'rem', 1e-2, 'RAD'],
        ['mrem', 'Millirem', 'mrem', 1e-5, 'RAD'],
        ['J_kg', 'Joule / kilogram', 'J/kg', 1, 'SI'],
        ['erg_g', 'Erg / gram', 'erg/g', 1e-4, 'CGS'],
        ['Ws_kg', 'Watt·second / kg', 'W·s/kg', 1, 'SI']
      ]
    },
    {
      id: 'radiation-activity', category: 'radiology', name: 'Radiation - Activity', mode: 'linear',
      baseUnit: 'Bq', desc: 'Radioactive decay rate in Becquerels, Curies & Rutherfords',
      units: [
        ['Bq', 'Becquerel (1/s)', 'Bq', 1, 'SI'],
        ['kBq', 'Kilobecquerel', 'kBq', 1e3, 'SI'],
        ['MBq', 'Megabecquerel', 'MBq', 1e6, 'SI'],
        ['GBq', 'Gigabecquerel', 'GBq', 1e9, 'SI'],
        ['TBq', 'Terabecquerel', 'TBq', 1e12, 'SI'],
        ['Ci', 'Curie', 'Ci', 3.7e10, 'RAD'],
        ['mCi', 'Millicurie', 'mCi', 3.7e7, 'RAD'],
        ['uCi', 'Microcurie', 'µCi', 3.7e4, 'RAD'],
        ['nCi', 'Nanocurie', 'nCi', 37, 'RAD'],
        ['pCi', 'Picocurie', 'pCi', 0.037, 'RAD'],
        ['Rd', 'Rutherford', 'Rd', 1e6, 'HIST'],
        ['dps', 'Disintegration / second', 'dps', 1, 'SCI'],
        ['dpm', 'Disintegration / minute', 'dpm', 1 / 60, 'SCI']
      ]
    },
    {
      id: 'radiation-exposure', category: 'radiology', name: 'Radiation - Exposure', mode: 'linear',
      baseUnit: 'C_kg', desc: 'X-ray & gamma ionization in air (Coulomb/kg & Roentgen)',
      units: [
        ['C_kg', 'Coulomb / kilogram', 'C/kg', 1, 'SI'],
        ['mC_kg', 'Millicoulomb / kilogram', 'mC/kg', 1e-3, 'SI'],
        ['uC_kg', 'Microcoulomb / kilogram', 'µC/kg', 1e-6, 'SI'],
        ['R', 'Roentgen', 'R', 2.58e-4, 'RAD'],
        ['mR', 'Milliroentgen', 'mR', 2.58e-7, 'RAD'],
        ['uR', 'Microroentgen', 'µR', 2.58e-10, 'RAD'],
        ['parker', 'Parker', 'parker', 2.58e-4, 'HIST'],
        ['rep', 'Roentgen eq. physical', 'rep', 2.58e-4, 'HIST']
      ]
    },
    {
      id: 'radiation-absorbed-dose', category: 'radiology', name: 'Radiation - Absorbed Dose', mode: 'linear',
      baseUnit: 'Gy', desc: 'Energy deposited per unit mass of absorbing medium (Gray & Rad)',
      units: [
        ['Gy', 'Gray', 'Gy', 1, 'SI'],
        ['kGy', 'Kilogray', 'kGy', 1e3, 'SI'],
        ['MGy', 'Megagray', 'MGy', 1e6, 'SI'],
        ['cGy', 'Centigray', 'cGy', 1e-2, 'SI'],
        ['mGy', 'Milligray', 'mGy', 1e-3, 'SI'],
        ['uGy', 'Microgray', 'µGy', 1e-6, 'SI'],
        ['nGy', 'Nanogray', 'nGy', 1e-9, 'SI'],
        ['rad', 'Rad', 'rad', 1e-2, 'CGS'],
        ['krad', 'Kilorad', 'krad', 10, 'CGS'],
        ['mrad', 'Millirad', 'mrad', 1e-5, 'CGS'],
        ['J_kg', 'Joule / kilogram', 'J/kg', 1, 'SI'],
        ['J_g', 'Joule / gram', 'J/g', 1e3, 'SI'],
        ['erg_g', 'Erg / gram', 'erg/g', 1e-4, 'CGS']
      ]
    },

    // ======================== OTHER CONVERTERS (5) ========================
    {
      id: 'prefixes', category: 'other', name: 'Prefixes', mode: 'linear',
      baseUnit: 'none', desc: 'Full SI metric decimal prefixes from Quecto (10⁻³⁰) to Quetta (10³⁰)',
      units: [
        ['Q', 'Quetta (10³⁰)', 'Q', 1e30, 'SI'],
        ['R', 'Ronna (10²⁷)', 'R', 1e27, 'SI'],
        ['Y', 'Yotta (10²⁴)', 'Y', 1e24, 'SI'],
        ['Z', 'Zetta (10²¹)', 'Z', 1e21, 'SI'],
        ['E', 'Exa (10¹⁸)', 'E', 1e18, 'SI'],
        ['P', 'Peta (10¹⁵)', 'P', 1e15, 'SI'],
        ['T', 'Tera (10¹²)', 'T', 1e12, 'SI'],
        ['G', 'Giga (10⁹)', 'G', 1e9, 'SI'],
        ['M', 'Mega (10⁶)', 'M', 1e6, 'SI'],
        ['k', 'Kilo (10³)', 'k', 1e3, 'SI'],
        ['h', 'Hecto (10²)', 'h', 1e2, 'SI'],
        ['da', 'Deka (10¹)', 'da', 1e1, 'SI'],
        ['none', 'Base / None (10⁰)', '1', 1, 'SI'],
        ['d', 'Deci (10⁻¹)', 'd', 1e-1, 'SI'],
        ['c', 'Centi (10⁻²)', 'c', 1e-2, 'SI'],
        ['m', 'Milli (10⁻³)', 'm', 1e-3, 'SI'],
        ['u', 'Micro (10⁻⁶)', 'µ', 1e-6, 'SI'],
        ['n', 'Nano (10⁻⁹)', 'n', 1e-9, 'SI'],
        ['p', 'Pico (10⁻¹²)', 'p', 1e-12, 'SI'],
        ['f', 'Femto (10⁻¹⁵)', 'f', 1e-15, 'SI'],
        ['a', 'Atto (10⁻¹⁸)', 'a', 1e-18, 'SI'],
        ['z', 'Zepto (10⁻²¹)', 'z', 1e-21, 'SI'],
        ['y', 'Yocto (10⁻²⁴)', 'y', 1e-24, 'SI'],
        ['r', 'Ronto (10⁻²⁷)', 'r', 1e-27, 'SI'],
        ['q', 'Quecto (10⁻³⁰)', 'q', 1e-30, 'SI']
      ]
    },
    {
      id: 'data-transfer', category: 'other', name: 'Data Transfer', mode: 'linear',
      baseUnit: 'bps', desc: 'Network bandwidth & storage throughput (bps, Mbps, MB/s, GiB/s)',
      units: [
        ['bps', 'Bit / second', 'bps', 1, 'NET'],
        ['kbps', 'Kilobit / second', 'kbps', 1e3, 'NET'],
        ['Mbps', 'Megabit / second', 'Mbps', 1e6, 'NET'],
        ['Gbps', 'Gigabit / second', 'Gbps', 1e9, 'NET'],
        ['Tbps', 'Terabit / second', 'Tbps', 1e12, 'NET'],
        ['Bps', 'Byte / second', 'B/s', 8, 'STD'],
        ['KBps', 'Kilobyte / second (10³)', 'KB/s', 8e3, 'SI'],
        ['MBps', 'Megabyte / second (10⁶)', 'MB/s', 8e6, 'SI'],
        ['GBps', 'Gigabyte / second (10⁹)', 'GB/s', 8e9, 'SI'],
        ['TBps', 'Terabyte / second (10¹²)', 'TB/s', 8e12, 'SI'],
        ['KiBps', 'Kibibyte / second (2¹⁰)', 'KiB/s', 8 * 1024, 'IEC'],
        ['MiBps', 'Mebibyte / second (2²⁰)', 'MiB/s', 8 * 1048576, 'IEC'],
        ['GiBps', 'Gibibyte / second (2³⁰)', 'GiB/s', 8 * 1073741824, 'IEC'],
        ['eth_100', 'Fast Ethernet (100 Mbps)', '100BASE-T', 1e8, 'NET'],
        ['eth_1g', 'Gigabit Ethernet (1 Gbps)', '1GbE', 1e9, 'NET'],
        ['usb3', 'USB 3.0 SuperSpeed (5 Gbps)', 'USB 3.0', 5e9, 'HW'],
        ['pcie4_x1', 'PCIe 4.0 x1 (~1.969 GB/s)', 'PCIe4 x1', 1.969e9 * 8, 'HW']
      ]
    },
    {
      id: 'sound', category: 'other', name: 'Sound', mode: 'linear',
      baseUnit: 'B', desc: 'Logarithmic acoustic & signal level units (Bel, Decibel, Neper)',
      units: [
        ['dB', 'Decibel', 'dB', 0.1, 'SI'],
        ['B', 'Bel', 'B', 1, 'SI'],
        ['Np', 'Neper (field ratio)', 'Np', 2 / Math.LN10, 'SCI'],
        ['dNp', 'Decineper', 'dNp', 0.2 / Math.LN10, 'SCI'],
        ['cB', 'Centibel', 'cB', 1e-2, 'SI'],
        ['mB', 'Millibel', 'mB', 1e-3, 'SI'],
        ['mNp', 'Millineper', 'mNp', 2e-3 / Math.LN10, 'SCI']
      ]
    },
    {
      id: 'typography', category: 'other', name: 'Typography', mode: 'linear',
      baseUnit: 'm', desc: 'Print, CAD & screen layout dimensions (pt, pc, px, twip, em, mm)',
      units: [
        ['pt', 'Point (DTP / PostScript)', 'pt', PT_DTP, 'DTP'],
        ['pt_comp', 'Point (Traditional Printer)', 'pt (pr)', PT_PRINTER, 'PRT'],
        ['pc', 'Pica (DTP, 12 pt)', 'pc', 12 * PT_DTP, 'DTP'],
        ['px', 'Pixel (CSS 96 DPI)', 'px', IN / 96, 'WEB'],
        ['twip', 'Twip (1/20 pt)', 'twip', PT_DTP / 20, 'DTP'],
        ['em16', 'Em (16 px root)', 'em (16px)', (16 * IN) / 96, 'WEB'],
        ['in', 'Inch', 'in', IN, 'IMP'],
        ['mm', 'Millimeter', 'mm', 1e-3, 'SI'],
        ['cm', 'Centimeter', 'cm', 1e-2, 'SI'],
        ['m', 'Meter', 'm', 1, 'SI'],
        ['didot', 'Didot Point', 'dd', 0.00037597, 'EUR'],
        ['cicero', 'Cicero (12 Didot)', 'cc', 12 * 0.00037597, 'EUR'],
        ['agate', 'Agate Line (1/14 in)', 'agate', IN / 14, 'PRT'],
        ['char_x', 'Character Width (1/12 in)', 'ch (X)', IN / 12, 'TXT'],
        ['char_y', 'Character Height (1/6 in)', 'ch (Y)', IN / 6, 'TXT']
      ]
    },
    {
      id: 'volume-lumber', category: 'other', name: 'Volume - Lumber', mode: 'linear',
      baseUnit: 'm3', desc: 'Timber & forestry volume measures (Board Feet, Cords, Hoppus, Stere)',
      units: [
        ['m3', 'Cubic Meter', 'm³', 1, 'SI'],
        ['ft3', 'Cubic Foot', 'ft³', FT * FT * FT, 'IMP'],
        ['in3', 'Cubic Inch', 'in³', IN * IN * IN, 'IMP'],
        ['bd_ft', 'Board Foot (FBM)', 'bd ft', BD_FT, 'US'],
        ['mbf', 'Thousand Board Feet (MBF)', 'MBF', 1000 * BD_FT, 'US'],
        ['cord', 'Cord (128 ft³)', 'cord', 128 * FT * FT * FT, 'US'],
        ['cord_ft', 'Cord-Foot (16 ft³)', 'cord ft', 16 * FT * FT * FT, 'US'],
        ['cunit', 'Cunit (100 ft³)', 'cunit', 100 * FT * FT * FT, 'FOR'],
        ['pallet', 'Pallet (40 bd ft)', 'pallet', 40 * BD_FT, 'IND'],
        ['crosstie', 'Railroad Crosstie', 'tie', 32 * BD_FT, 'IND'],
        ['switchtie', 'Switch Tie', 'sw tie', 63 * BD_FT, 'IND'],
        ['stere', 'Stere (1 m³ stacked)', 'st', 1, 'SI'],
        ['hoppus', 'Hoppus Foot', 'h.ft', 0.036054135, 'FOR'],
        ['petrograd', 'Petrograd Standard (165 ft³)', 'std', 165 * FT * FT * FT, 'HIST']
      ]
    }
  ];

  const api = { CONVERTERS_PART4 };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.UnitedDataRadOther = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
