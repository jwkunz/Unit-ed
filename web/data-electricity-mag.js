(function (root) {
  'use strict';

  const IN = 0.0254;
  const FT = 0.3048;
  const PI = Math.PI;
  const C_LIGHT = 299792458;
  const STAT_C = 1 / (10 * C_LIGHT);
  const STAT_V = C_LIGHT * 1e-6;
  const STAT_OHM = (C_LIGHT * C_LIGHT) * 1e-5;

  const CONVERTERS_PART3 = [
    // ======================== ELECTRICITY CONVERTERS (15) ========================
    {
      id: 'charge', category: 'electricity', name: 'Charge', mode: 'linear',
      baseUnit: 'C', desc: 'Electric charge from elementary charge to Ampere-hours & Faradays',
      units: [
        ['C', 'Coulomb', 'C', 1, 'SI'],
        ['kC', 'Kilocoulomb', 'kC', 1e3, 'SI'],
        ['MC', 'Megacoulomb', 'MC', 1e6, 'SI'],
        ['mC', 'Millicoulomb', 'mC', 1e-3, 'SI'],
        ['uC', 'Microcoulomb', 'µC', 1e-6, 'SI'],
        ['nC', 'Nanocoulomb', 'nC', 1e-9, 'SI'],
        ['pC', 'Picocoulomb', 'pC', 1e-12, 'SI'],
        ['Ah', 'Ampere-hour', 'A·h', 3600, 'ELC'],
        ['mAh', 'Milliampere-hour', 'mAh', 3.6, 'ELC'],
        ['Amin', 'Ampere-minute', 'A·min', 60, 'ELC'],
        ['As', 'Ampere-second', 'A·s', 1, 'SI'],
        ['abC', 'Abcoulomb (emu)', 'abC', 10, 'CGS'],
        ['statC', 'Statcoulomb (Franklin)', 'statC', STAT_C, 'CGS'],
        ['faraday', 'Faraday (¹²C)', 'F (chem)', 96485.33212, 'CHEM'],
        ['e', 'Elementary Charge', 'e', 1.602176634e-19, 'SCI']
      ]
    },
    {
      id: 'linear-charge-density', category: 'electricity', name: 'Linear Charge Density', mode: 'linear',
      baseUnit: 'C_m', desc: 'Electric charge distributed per unit length',
      units: [
        ['C_m', 'Coulomb / meter', 'C/m', 1, 'SI'],
        ['C_cm', 'Coulomb / centimeter', 'C/cm', 100, 'SI'],
        ['C_mm', 'Coulomb / millimeter', 'C/mm', 1e3, 'SI'],
        ['C_in', 'Coulomb / inch', 'C/in', 1 / IN, 'IMP'],
        ['uC_m', 'Microcoulomb / meter', 'µC/m', 1e-6, 'SI'],
        ['nC_m', 'Nanocoulomb / meter', 'nC/m', 1e-9, 'SI'],
        ['abC_m', 'Abcoulomb / meter', 'abC/m', 10, 'CGS'],
        ['abC_cm', 'Abcoulomb / centimeter', 'abC/cm', 1e3, 'CGS'],
        ['abC_in', 'Abcoulomb / inch', 'abC/in', 10 / IN, 'CGS']
      ]
    },
    {
      id: 'surface-charge-density', category: 'electricity', name: 'Surface Charge Density', mode: 'linear',
      baseUnit: 'C_m2', desc: 'Electric charge distributed per unit surface area',
      units: [
        ['C_m2', 'Coulomb / square meter', 'C/m²', 1, 'SI'],
        ['C_cm2', 'Coulomb / square cm', 'C/cm²', 1e4, 'SI'],
        ['C_mm2', 'Coulomb / square mm', 'C/mm²', 1e6, 'SI'],
        ['C_in2', 'Coulomb / square inch', 'C/in²', 1 / (IN * IN), 'IMP'],
        ['uC_m2', 'Microcoulomb / m²', 'µC/m²', 1e-6, 'SI'],
        ['abC_m2', 'Abcoulomb / m²', 'abC/m²', 10, 'CGS'],
        ['abC_cm2', 'Abcoulomb / cm²', 'abC/cm²', 1e5, 'CGS'],
        ['abC_in2', 'Abcoulomb / in²', 'abC/in²', 10 / (IN * IN), 'CGS']
      ]
    },
    {
      id: 'volume-charge-density', category: 'electricity', name: 'Volume Charge Density', mode: 'linear',
      baseUnit: 'C_m3', desc: 'Electric charge distributed per unit volume',
      units: [
        ['C_m3', 'Coulomb / cubic meter', 'C/m³', 1, 'SI'],
        ['C_cm3', 'Coulomb / cubic cm', 'C/cm³', 1e6, 'SI'],
        ['C_mm3', 'Coulomb / cubic mm', 'C/mm³', 1e9, 'SI'],
        ['C_in3', 'Coulomb / cubic inch', 'C/in³', 1 / (IN * IN * IN), 'IMP'],
        ['uC_m3', 'Microcoulomb / m³', 'µC/m³', 1e-6, 'SI'],
        ['abC_m3', 'Abcoulomb / m³', 'abC/m³', 10, 'CGS'],
        ['abC_cm3', 'Abcoulomb / cm³', 'abC/cm³', 1e7, 'CGS'],
        ['abC_in3', 'Abcoulomb / in³', 'abC/in³', 10 / (IN * IN * IN), 'CGS']
      ]
    },
    {
      id: 'current', category: 'electricity', name: 'Current', mode: 'linear',
      baseUnit: 'A', desc: 'Electric current across SI, CGS electromagnetic & electrostatic systems',
      units: [
        ['A', 'Ampere', 'A', 1, 'SI'],
        ['kA', 'Kiloampere', 'kA', 1e3, 'SI'],
        ['mA', 'Milliampere', 'mA', 1e-3, 'SI'],
        ['uA', 'Microampere', 'µA', 1e-6, 'SI'],
        ['nA', 'Nanoampere', 'nA', 1e-9, 'SI'],
        ['pA', 'Picoampere', 'pA', 1e-12, 'SI'],
        ['Bi', 'Biot / Abampere (emu)', 'abA', 10, 'CGS'],
        ['statA', 'Statampere (esu)', 'statA', STAT_C, 'CGS'],
        ['C_s', 'Coulomb / second', 'C/s', 1, 'SI']
      ]
    },
    {
      id: 'linear-current-density', category: 'electricity', name: 'Linear Current Density', mode: 'linear',
      baseUnit: 'A_m', desc: 'Surface sheet current per unit width (K-vector)',
      units: [
        ['A_m', 'Ampere / meter', 'A/m', 1, 'SI'],
        ['A_cm', 'Ampere / centimeter', 'A/cm', 100, 'SI'],
        ['A_mm', 'Ampere / millimeter', 'A/mm', 1e3, 'SI'],
        ['A_in', 'Ampere / inch', 'A/in', 1 / IN, 'IMP'],
        ['abA_m', 'Abampere / meter', 'abA/m', 10, 'CGS'],
        ['abA_cm', 'Abampere / centimeter', 'abA/cm', 1e3, 'CGS'],
        ['abA_in', 'Abampere / inch', 'abA/in', 10 / IN, 'CGS'],
        ['Oe', 'Oersted (equivalent)', 'Oe', 1000 / (4 * PI), 'CGS']
      ]
    },
    {
      id: 'surface-current-density', category: 'electricity', name: 'Surface Current Density', mode: 'linear',
      baseUnit: 'A_m2', desc: 'Current per unit conductor cross-sectional area (J-vector)',
      units: [
        ['A_m2', 'Ampere / square meter', 'A/m²', 1, 'SI'],
        ['kA_m2', 'Kiloampere / m²', 'kA/m²', 1e3, 'SI'],
        ['A_cm2', 'Ampere / square cm', 'A/cm²', 1e4, 'SI'],
        ['A_mm2', 'Ampere / square mm', 'A/mm²', 1e6, 'ENG'],
        ['A_in2', 'Ampere / square inch', 'A/in²', 1 / (IN * IN), 'IMP'],
        ['A_ft2', 'Ampere / square foot', 'A/ft²', 1 / (FT * FT), 'IMP'],
        ['A_mil2', 'Ampere / square mil', 'A/mil²', 1 / ((IN / 1000) * (IN / 1000)), 'ENG'],
        ['A_cmil', 'Ampere / circular mil', 'A/cmil', 1 / ((PI / 4) * (IN / 1000) * (IN / 1000)), 'ENG'],
        ['abA_cm2', 'Abampere / cm²', 'abA/cm²', 1e5, 'CGS']
      ]
    },
    {
      id: 'electric-field-strength', category: 'electricity', name: 'Electric Field Strength', mode: 'linear',
      baseUnit: 'V_m', desc: 'Electric field intensity & dielectric breakdown gradient (E-field)',
      units: [
        ['V_m', 'Volt / meter', 'V/m', 1, 'SI'],
        ['kV_m', 'Kilovolt / meter', 'kV/m', 1e3, 'SI'],
        ['kV_cm', 'Kilovolt / centimeter', 'kV/cm', 1e5, 'ENG'],
        ['kV_mm', 'Kilovolt / millimeter', 'kV/mm', 1e6, 'ENG'],
        ['kV_in', 'Kilovolt / inch', 'kV/in', 1e3 / IN, 'IMP'],
        ['V_cm', 'Volt / centimeter', 'V/cm', 100, 'SI'],
        ['V_mm', 'Volt / millimeter', 'V/mm', 1e3, 'SI'],
        ['V_in', 'Volt / inch', 'V/in', 1 / IN, 'IMP'],
        ['mV_m', 'Millivolt / meter', 'mV/m', 1e-3, 'SI'],
        ['uV_m', 'Microvolt / meter', 'µV/m', 1e-6, 'RF'],
        ['N_C', 'Newton / coulomb', 'N/C', 1, 'SI'],
        ['statV_cm', 'Statvolt / centimeter', 'statV/cm', STAT_V * 100, 'CGS'],
        ['abV_cm', 'Abvolt / centimeter', 'abV/cm', 1e-6, 'CGS']
      ]
    },
    {
      id: 'electric-potential', category: 'electricity', name: 'Electric Potential', mode: 'linear',
      baseUnit: 'V', desc: 'Voltage, electromotive force & electrostatic potential difference',
      units: [
        ['V', 'Volt', 'V', 1, 'SI'],
        ['mV', 'Millivolt', 'mV', 1e-3, 'SI'],
        ['uV', 'Microvolt', 'µV', 1e-6, 'SI'],
        ['nV', 'Nanovolt', 'nV', 1e-9, 'SI'],
        ['kV', 'Kilovolt', 'kV', 1e3, 'SI'],
        ['MV', 'Megavolt', 'MV', 1e6, 'SI'],
        ['GV', 'Gigavolt', 'GV', 1e9, 'SI'],
        ['W_A', 'Watt / ampere', 'W/A', 1, 'SI'],
        ['abV', 'Abvolt (emu)', 'abV', 1e-8, 'CGS'],
        ['statV', 'Statvolt (esu)', 'statV', STAT_V, 'CGS']
      ]
    },
    {
      id: 'electric-resistance', category: 'electricity', name: 'Electric Resistance', mode: 'linear',
      baseUnit: 'ohm', desc: 'Electrical resistance & impedance across Ohms to Gigaohms',
      units: [
        ['ohm', 'Ohm', 'Ω', 1, 'SI'],
        ['mohm', 'Milliohm', 'mΩ', 1e-3, 'SI'],
        ['uohm', 'Microohm', 'µΩ', 1e-6, 'SI'],
        ['kohm', 'Kiloohm', 'kΩ', 1e3, 'SI'],
        ['Mohm', 'Megaohm', 'MΩ', 1e6, 'SI'],
        ['Gohm', 'Gigaohm', 'GΩ', 1e9, 'SI'],
        ['V_A', 'Volt / ampere', 'V/A', 1, 'SI'],
        ['abohm', 'Abohm (emu)', 'abΩ', 1e-9, 'CGS'],
        ['statohm', 'Statohm (esu)', 'statΩ', STAT_OHM, 'CGS'],
        ['quant_hall', 'Quantized Hall Resistance', 'R_K', 25812.80745, 'SCI']
      ]
    },
    {
      id: 'electric-resistivity', category: 'electricity', name: 'Electric Resistivity', mode: 'linear',
      baseUnit: 'ohm_m', desc: 'Bulk material electrical resistivity (ρ)',
      units: [
        ['ohm_m', 'Ohm·meter', 'Ω·m', 1, 'SI'],
        ['ohm_cm', 'Ohm·centimeter', 'Ω·cm', 1e-2, 'SI'],
        ['ohm_mm', 'Ohm·millimeter', 'Ω·mm', 1e-3, 'SI'],
        ['uohm_cm', 'Microohm·centimeter', 'µΩ·cm', 1e-8, 'ENG'],
        ['uohm_m', 'Microohm·meter', 'µΩ·m', 1e-6, 'SI'],
        ['ohm_in', 'Ohm·inch', 'Ω·in', IN, 'IMP'],
        ['ohm_ft', 'Ohm·foot', 'Ω·ft', FT, 'IMP'],
        ['ohm_cmil_ft', 'Ohm·circular mil / foot', 'Ω·cmil/ft', ((PI / 4) * (IN / 1000) * (IN / 1000)) / FT, 'ENG'],
        ['ohm_mm2_m', 'Ohm·mm² / meter', 'Ω·mm²/m', 1e-6, 'ENG'],
        ['abohm_cm', 'Abohm·centimeter', 'abΩ·cm', 1e-11, 'CGS'],
        ['statohm_cm', 'Statohm·centimeter', 'statΩ·cm', STAT_OHM * 1e-2, 'CGS']
      ]
    },
    {
      id: 'electric-conductance', category: 'electricity', name: 'Electric Conductance', mode: 'linear',
      baseUnit: 'S', desc: 'Electrical conductance & admittance (Siemens, Mho)',
      units: [
        ['S', 'Siemens', 'S', 1, 'SI'],
        ['kS', 'Kilosiemens', 'kS', 1e3, 'SI'],
        ['mS', 'Millisiemens', 'mS', 1e-3, 'SI'],
        ['uS', 'Microsiemens', 'µS', 1e-6, 'SI'],
        ['nS', 'Nanosiemens', 'nS', 1e-9, 'SI'],
        ['mho', 'Mho (Reciprocal Ohm)', '℧', 1, 'ENG'],
        ['mmho', 'Millimho', 'm℧', 1e-3, 'ENG'],
        ['umho', 'Micromho', 'µ℧', 1e-6, 'ENG'],
        ['A_V', 'Ampere / volt', 'A/V', 1, 'SI'],
        ['abmho', 'Abmho (emu)', 'ab℧', 1e9, 'CGS'],
        ['statmho', 'Statmho (esu)', 'stat℧', 1 / STAT_OHM, 'CGS']
      ]
    },
    {
      id: 'electric-conductivity', category: 'electricity', name: 'Electric Conductivity', mode: 'linear',
      baseUnit: 'S_m', desc: 'Material electrical conductivity (σ, S/m, % IACS)',
      units: [
        ['S_m', 'Siemens / meter', 'S/m', 1, 'SI'],
        ['kS_m', 'Kilosiemens / meter', 'kS/m', 1e3, 'SI'],
        ['MS_m', 'Megasiemens / meter', 'MS/m', 1e6, 'SI'],
        ['S_cm', 'Siemens / centimeter', 'S/cm', 100, 'SI'],
        ['mS_cm', 'Millisiemens / cm', 'mS/cm', 0.1, 'CHEM'],
        ['uS_cm', 'Microsiemens / cm', 'µS/cm', 1e-4, 'CHEM'],
        ['mho_m', 'Mho / meter', '℧/m', 1, 'ENG'],
        ['mho_cm', 'Mho / centimeter', '℧/cm', 100, 'ENG'],
        ['iacs', '% IACS (Annealed Copper)', '% IACS', 5.8e5, 'MTL'],
        ['abmho_cm', 'Abmho / centimeter', 'ab℧/cm', 1e11, 'CGS']
      ]
    },
    {
      id: 'electrostatic-capacitance', category: 'electricity', name: 'Electrostatic Capacitance', mode: 'linear',
      baseUnit: 'F', desc: 'Capacitance from Femtofarads to Farads & CGS units',
      units: [
        ['F', 'Farad', 'F', 1, 'SI'],
        ['mF', 'Millifarad', 'mF', 1e-3, 'SI'],
        ['uF', 'Microfarad', 'µF', 1e-6, 'ELC'],
        ['nF', 'Nanofarad', 'nF', 1e-9, 'ELC'],
        ['pF', 'Picofarad', 'pF', 1e-12, 'ELC'],
        ['fF', 'Femtofarad', 'fF', 1e-15, 'ELC'],
        ['kF', 'Kilofarad', 'kF', 1e3, 'SI'],
        ['C_V', 'Coulomb / volt', 'C/V', 1, 'SI'],
        ['abF', 'Abfarad (emu)', 'abF', 1e9, 'CGS'],
        ['statF', 'Statfarad (cm, esu)', 'statF', 1 / STAT_OHM, 'CGS']
      ]
    },
    {
      id: 'inductance', category: 'electricity', name: 'Inductance', mode: 'linear',
      baseUnit: 'H', desc: 'Self & mutual inductance from Picohenries to Henries',
      units: [
        ['H', 'Henry', 'H', 1, 'SI'],
        ['kH', 'Kilohenry', 'kH', 1e3, 'SI'],
        ['mH', 'Millihenry', 'mH', 1e-3, 'ELC'],
        ['uH', 'Microhenry', 'µH', 1e-6, 'ELC'],
        ['nH', 'Nanohenry', 'nH', 1e-9, 'RF'],
        ['pH', 'Picohenry', 'pH', 1e-12, 'RF'],
        ['Wb_A', 'Weber / ampere', 'Wb/A', 1, 'SI'],
        ['abH', 'Abhenry (cm, emu)', 'abH', 1e-9, 'CGS'],
        ['statH', 'Stathenry (esu)', 'statH', STAT_OHM, 'CGS']
      ]
    },

    // ======================== MAGNETISM CONVERTERS (4) ========================
    {
      id: 'magnetomotive-force', category: 'magnetism', name: 'Magnetomotive Force', mode: 'linear',
      baseUnit: 'At', desc: 'Magnetic potential driving flux in magnetic circuits (MMF)',
      units: [
        ['At', 'Ampere-turn', 'A·t', 1, 'SI'],
        ['kAt', 'Kiloampere-turn', 'kA·t', 1e3, 'SI'],
        ['mAt', 'Milliampere-turn', 'mA·t', 1e-3, 'SI'],
        ['abAt', 'Abampere-turn', 'abA·t', 10, 'CGS'],
        ['Gi', 'Gilbert', 'Gi', 10 / (4 * PI), 'CGS']
      ]
    },
    {
      id: 'magnetic-field-strength', category: 'magnetism', name: 'Magnetic Field Strength', mode: 'linear',
      baseUnit: 'A_m', desc: 'Magnetizing H-field intensity in A/m and Oersteds',
      units: [
        ['A_m', 'Ampere / meter', 'A/m', 1, 'SI'],
        ['kA_m', 'Kiloampere / meter', 'kA/m', 1e3, 'SI'],
        ['At_m', 'Ampere-turn / meter', 'A·t/m', 1, 'SI'],
        ['At_cm', 'Ampere-turn / cm', 'A·t/cm', 100, 'ENG'],
        ['At_in', 'Ampere-turn / inch', 'A·t/in', 1 / IN, 'IMP'],
        ['Oe', 'Oersted', 'Oe', 1000 / (4 * PI), 'CGS'],
        ['mOe', 'Millioersted', 'mOe', 1 / (4 * PI), 'CGS']
      ]
    },
    {
      id: 'magnetic-flux', category: 'magnetism', name: 'Magnetic Flux', mode: 'linear',
      baseUnit: 'Wb', desc: 'Total magnetic flux (Φ) in Webers, Maxwells & Flux Quanta',
      units: [
        ['Wb', 'Weber', 'Wb', 1, 'SI'],
        ['mWb', 'Milliweber', 'mWb', 1e-3, 'SI'],
        ['uWb', 'Microweber', 'µWb', 1e-6, 'SI'],
        ['V_s', 'Volt·second', 'V·s', 1, 'SI'],
        ['Mx', 'Maxwell (Line)', 'Mx', 1e-8, 'CGS'],
        ['kMx', 'Kiloline', 'kMx', 1e-5, 'CGS'],
        ['MMx', 'Megaline', 'MMx', 1e-2, 'CGS'],
        ['T_m2', 'Tesla·square meter', 'T·m²', 1, 'SI'],
        ['G_cm2', 'Gauss·square cm', 'G·cm²', 1e-8, 'CGS'],
        ['phi0', 'Magnetic Flux Quantum', 'Φ₀', 2.067833848e-15, 'SCI']
      ]
    },
    {
      id: 'magnetic-flux-density', category: 'magnetism', name: 'Magnetic Flux Density', mode: 'linear',
      baseUnit: 'T', desc: 'Magnetic induction B-field in Tesla, Gauss & Gamma',
      units: [
        ['T', 'Tesla', 'T', 1, 'SI'],
        ['mT', 'Millitesla', 'mT', 1e-3, 'SI'],
        ['uT', 'Microtesla', 'µT', 1e-6, 'SI'],
        ['nT', 'Nanotesla (Gamma)', 'nT', 1e-9, 'GEO'],
        ['G', 'Gauss', 'G', 1e-4, 'CGS'],
        ['kG', 'Kilogauss', 'kG', 0.1, 'CGS'],
        ['mG', 'Milligauss', 'mG', 1e-7, 'CGS'],
        ['Wb_m2', 'Weber / square meter', 'Wb/m²', 1, 'SI'],
        ['Wb_cm2', 'Weber / square cm', 'Wb/cm²', 1e4, 'SI'],
        ['Wb_in2', 'Weber / square inch', 'Wb/in²', 1 / (IN * IN), 'IMP'],
        ['Mx_cm2', 'Maxwell / square cm', 'Mx/cm²', 1e-4, 'CGS'],
        ['Mx_in2', 'Maxwell / square inch', 'Mx/in²', 1e-8 / (IN * IN), 'IMP'],
        ['gamma', 'Gamma (geophysics)', 'γ', 1e-9, 'GEO']
      ]
    }
  ];

  const api = { CONVERTERS_PART3 };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.UnitedDataElecMag = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
