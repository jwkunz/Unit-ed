(function (root) {
  'use strict';

  const G0 = 9.80665;
  const LB = 0.45359237;
  const LBF = LB * G0;
  const IN = 0.0254;
  const FT = 0.3048;
  const GAL_US = 0.003785411784;
  const GAL_UK = 0.00454609;
  const PI = Math.PI;

  const CONVERTERS_PART2 = [
    // ======================== FLUIDS CONVERTERS (10) ========================
    {
      id: 'flow', category: 'fluids', name: 'Flow', mode: 'linear',
      baseUnit: 'm3_s', desc: 'Volumetric fluid flow rate for piping, pumps & HVAC',
      units: [
        ['m3_s', 'Cubic meter / second', 'm³/s', 1, 'SI'],
        ['m3_min', 'Cubic meter / minute', 'm³/min', 1 / 60, 'SI'],
        ['m3_h', 'Cubic meter / hour', 'm³/h', 1 / 3600, 'SI'],
        ['m3_d', 'Cubic meter / day', 'm³/d', 1 / 86400, 'SI'],
        ['l_s', 'Liter / second', 'L/s', 1e-3, 'SI'],
        ['l_min', 'Liter / minute (LPM)', 'L/min', 1e-3 / 60, 'SI'],
        ['l_h', 'Liter / hour', 'L/h', 1e-3 / 3600, 'SI'],
        ['ml_s', 'Milliliter / second', 'mL/s', 1e-6, 'SI'],
        ['cm3_s', 'Cubic centimeter / s', 'cm³/s', 1e-6, 'CGS'],
        ['gal_us_s', 'Gallon (US) / second', 'gal/s (US)', GAL_US, 'US'],
        ['gpm_us', 'Gallon (US) / minute (GPM)', 'GPM (US)', GAL_US / 60, 'US'],
        ['gph_us', 'Gallon (US) / hour', 'GPH (US)', GAL_US / 3600, 'US'],
        ['gpm_uk', 'Gallon (UK) / minute', 'GPM (UK)', GAL_UK / 60, 'IMP'],
        ['cfs', 'Cubic foot / second (CFS)', 'ft³/s', FT * FT * FT, 'IMP'],
        ['cfm', 'Cubic foot / minute (CFM)', 'CFM', (FT * FT * FT) / 60, 'HVAC'],
        ['cfh', 'Cubic foot / hour', 'ft³/h', (FT * FT * FT) / 3600, 'IMP'],
        ['in3_s', 'Cubic inch / second', 'in³/s', IN * IN * IN, 'IMP'],
        ['bbl_d', 'Barrel (oil) / day', 'bbl/d', (42 * GAL_US) / 86400, 'IND'],
        ['ac_ft_d', 'Acre-foot / day', 'ac·ft/d', (43560 * FT * FT * FT) / 86400, 'US']
      ]
    },
    {
      id: 'flow-mass', category: 'fluids', name: 'Flow - Mass', mode: 'linear',
      baseUnit: 'kg_s', desc: 'Mass flow rate across turbines, engines & process lines',
      units: [
        ['kg_s', 'Kilogram / second', 'kg/s', 1, 'SI'],
        ['kg_min', 'Kilogram / minute', 'kg/min', 1 / 60, 'SI'],
        ['kg_h', 'Kilogram / hour', 'kg/h', 1 / 3600, 'SI'],
        ['kg_d', 'Kilogram / day', 'kg/d', 1 / 86400, 'SI'],
        ['g_s', 'Gram / second', 'g/s', 1e-3, 'SI'],
        ['g_min', 'Gram / minute', 'g/min', 1e-3 / 60, 'SI'],
        ['g_h', 'Gram / hour', 'g/h', 1e-3 / 3600, 'SI'],
        ['mg_s', 'Milligram / second', 'mg/s', 1e-6, 'SI'],
        ['t_h', 'Metric Ton / hour', 't/h', 1000 / 3600, 'IND'],
        ['t_d', 'Metric Ton / day', 't/d', 1000 / 86400, 'IND'],
        ['lb_s', 'Pound / second', 'lb/s', LB, 'IMP'],
        ['lb_min', 'Pound / minute', 'lb/min', LB / 60, 'IMP'],
        ['lb_h', 'Pound / hour', 'lb/h', LB / 3600, 'IMP'],
        ['lb_d', 'Pound / day', 'lb/d', LB / 86400, 'IMP'],
        ['ton_us_h', 'Short Ton (US) / hour', 'ton/h', (2000 * LB) / 3600, 'US']
      ]
    },
    {
      id: 'flow-molar', category: 'fluids', name: 'Flow - Molar', mode: 'linear',
      baseUnit: 'mol_s', desc: 'Molar transfer rate for chemical engineering & stoichiometry',
      units: [
        ['mol_s', 'Mole / second', 'mol/s', 1, 'SI'],
        ['mol_min', 'Mole / minute', 'mol/min', 1 / 60, 'SI'],
        ['mol_h', 'Mole / hour', 'mol/h', 1 / 3600, 'SI'],
        ['mol_d', 'Mole / day', 'mol/d', 1 / 86400, 'SI'],
        ['mmol_s', 'Millimole / second', 'mmol/s', 1e-3, 'SI'],
        ['mmol_min', 'Millimole / minute', 'mmol/min', 1e-3 / 60, 'SI'],
        ['umol_s', 'Micromole / second', 'µmol/s', 1e-6, 'SI'],
        ['kmol_s', 'Kilomole / second', 'kmol/s', 1e3, 'SI'],
        ['kmol_min', 'Kilomole / minute', 'kmol/min', 1e3 / 60, 'SI'],
        ['kmol_h', 'Kilomole / hour', 'kmol/h', 1e3 / 3600, 'SI'],
        ['kmol_d', 'Kilomole / day', 'kmol/d', 1e3 / 86400, 'SI'],
        ['lbmol_s', 'Pound-mole / second', 'lbmol/s', 453.59237, 'IMP'],
        ['lbmol_h', 'Pound-mole / hour', 'lbmol/h', 453.59237 / 3600, 'IMP']
      ]
    },
    {
      id: 'mass-flux-density', category: 'fluids', name: 'Mass Flux Density', mode: 'linear',
      baseUnit: 'kg_s_m2', desc: 'Mass transfer rate per unit cross-sectional area',
      units: [
        ['kg_s_m2', 'kg / (s·m²)', 'kg/(s·m²)', 1, 'SI'],
        ['kg_h_m2', 'kg / (h·m²)', 'kg/(h·m²)', 1 / 3600, 'SI'],
        ['g_s_m2', 'g / (s·m²)', 'g/(s·m²)', 1e-3, 'SI'],
        ['g_s_cm2', 'g / (s·cm²)', 'g/(s·cm²)', 10, 'CGS'],
        ['kg_h_ft2', 'kg / (h·ft²)', 'kg/(h·ft²)', 1 / (3600 * FT * FT), 'ENG'],
        ['lb_s_ft2', 'lb / (s·ft²)', 'lb/(s·ft²)', LB / (FT * FT), 'IMP'],
        ['lb_h_ft2', 'lb / (h·ft²)', 'lb/(h·ft²)', LB / (3600 * FT * FT), 'IMP'],
        ['lb_s_in2', 'lb / (s·in²)', 'lb/(s·in²)', LB / (IN * IN), 'IMP']
      ]
    },
    {
      id: 'concentration-molar', category: 'fluids', name: 'Concentration - Molar', mode: 'linear',
      baseUnit: 'mol_m3', desc: 'Molarity (amount of substance per unit volume)',
      units: [
        ['mol_m3', 'Mole / cubic meter', 'mol/m³', 1, 'SI'],
        ['mol_l', 'Mole / liter (Molar)', 'M', 1e3, 'CHEM'],
        ['mmol_l', 'Millimole / liter', 'mM', 1, 'CHEM'],
        ['umol_l', 'Micromole / liter', 'µM', 1e-3, 'CHEM'],
        ['nmol_l', 'Nanomole / liter', 'nM', 1e-6, 'CHEM'],
        ['pmol_l', 'Picomole / liter', 'pM', 1e-9, 'CHEM'],
        ['mol_cm3', 'Mole / cubic cm', 'mol/cm³', 1e6, 'CGS'],
        ['kmol_m3', 'Kilomole / cubic meter', 'kmol/m³', 1e3, 'SI'],
        ['kmol_l', 'Kilomole / liter', 'kmol/L', 1e6, 'SI'],
        ['mmol_cm3', 'Millimole / cubic cm', 'mmol/cm³', 1e3, 'CHEM']
      ]
    },
    {
      id: 'concentration-solution', category: 'fluids', name: 'Concentration - Solution', mode: 'linear',
      baseUnit: 'kg_l', desc: 'Mass concentration of solute per unit volume of solution',
      units: [
        ['kg_l', 'Kilogram / liter', 'kg/L', 1, 'SI'],
        ['g_l', 'Gram / liter', 'g/L', 1e-3, 'SI'],
        ['mg_l', 'Milligram / liter', 'mg/L', 1e-6, 'CHEM'],
        ['ug_l', 'Microgram / liter', 'µg/L', 1e-9, 'CHEM'],
        ['g_ml', 'Gram / milliliter', 'g/mL', 1, 'CHEM'],
        ['g_dl', 'Gram / deciliter', 'g/dL', 1e-2, 'MED'],
        ['mg_dl', 'Milligram / deciliter', 'mg/dL', 1e-5, 'MED'],
        ['ppm', 'Parts per million (aq)', 'ppm', 1e-6, 'CHEM'],
        ['ppb', 'Parts per billion (aq)', 'ppb', 1e-9, 'CHEM'],
        ['gr_gal_us', 'Grain / gallon (US)', 'gr/gal (US)', 0.00006479891 / (GAL_US * 1000), 'US'],
        ['gr_gal_uk', 'Grain / gallon (UK)', 'gr/gal (UK)', 0.00006479891 / (GAL_UK * 1000), 'IMP'],
        ['lb_gal_us', 'Pound / gallon (US)', 'lb/gal (US)', LB / (GAL_US * 1000), 'US'],
        ['lb_ft3', 'Pound / cubic foot', 'lb/ft³', LB / (FT * FT * FT * 1000), 'IMP']
      ]
    },
    {
      id: 'viscosity-dynamic', category: 'fluids', name: 'Viscosity - Dynamic', mode: 'linear',
      baseUnit: 'Pa_s', desc: 'Absolute / dynamic fluid shear viscosity (Pa·s, Poise, cP)',
      units: [
        ['Pa_s', 'Pascal·second', 'Pa·s', 1, 'SI'],
        ['mPa_s', 'Millipascal·second', 'mPa·s', 1e-3, 'SI'],
        ['N_s_m2', 'Newton·second / m²', 'N·s/m²', 1, 'SI'],
        ['P', 'Poise', 'P', 0.1, 'CGS'],
        ['cP', 'Centipoise', 'cP', 1e-3, 'CGS'],
        ['mP', 'Millipoise', 'mP', 1e-4, 'CGS'],
        ['uP', 'Micropoise', 'µP', 1e-7, 'CGS'],
        ['dyn_s_cm2', 'Dyne·second / cm²', 'dyn·s/cm²', 0.1, 'CGS'],
        ['kgf_s_m2', 'Kilogram-force·s / m²', 'kgf·s/m²', G0, 'ENG'],
        ['lbf_s_in2', 'Pound-force·s / in² (Reyn)', 'reyn', LBF / (IN * IN), 'IMP'],
        ['lbf_s_ft2', 'Pound-force·s / ft²', 'lbf·s/ft²', LBF / (FT * FT), 'IMP'],
        ['lb_ft_s', 'Pound / (ft·second)', 'lb/(ft·s)', LB / FT, 'IMP'],
        ['lb_ft_h', 'Pound / (ft·hour)', 'lb/(ft·h)', LB / (FT * 3600), 'IMP'],
        ['slug_ft_s', 'Slug / (ft·second)', 'slug/(ft·s)', (LB * G0 / FT) / FT, 'ENG']
      ]
    },
    {
      id: 'viscosity-kinematic', category: 'fluids', name: 'Viscosity - Kinematic', mode: 'linear',
      baseUnit: 'm2_s', desc: 'Ratio of dynamic viscosity to fluid density (Stokes, cSt)',
      units: [
        ['m2_s', 'Square meter / second', 'm²/s', 1, 'SI'],
        ['m2_h', 'Square meter / hour', 'm²/h', 1 / 3600, 'SI'],
        ['cm2_s', 'Square cm / second (Stokes)', 'cm²/s', 1e-4, 'CGS'],
        ['mm2_s', 'Square mm / second (cSt)', 'mm²/s', 1e-6, 'SI'],
        ['St', 'Stokes', 'St', 1e-4, 'CGS'],
        ['cSt', 'Centistokes', 'cSt', 1e-6, 'CGS'],
        ['mSt', 'Millistokes', 'mSt', 1e-7, 'CGS'],
        ['uSt', 'Microstokes', 'µSt', 1e-10, 'CGS'],
        ['ft2_s', 'Square foot / second', 'ft²/s', FT * FT, 'IMP'],
        ['ft2_h', 'Square foot / hour', 'ft²/h', (FT * FT) / 3600, 'IMP'],
        ['in2_s', 'Square inch / second', 'in²/s', IN * IN, 'IMP']
      ]
    },
    {
      id: 'surface-tension', category: 'fluids', name: 'Surface Tension', mode: 'linear',
      baseUnit: 'N_m', desc: 'Interfacial force per unit length & surface energy density',
      units: [
        ['N_m', 'Newton / meter', 'N/m', 1, 'SI'],
        ['mN_m', 'Millinewton / meter', 'mN/m', 1e-3, 'SI'],
        ['J_m2', 'Joule / square meter', 'J/m²', 1, 'SI'],
        ['dyn_cm', 'Dyne / centimeter', 'dyn/cm', 1e-3, 'CGS'],
        ['erg_cm2', 'Erg / square centimeter', 'erg/cm²', 1e-3, 'CGS'],
        ['gf_cm', 'Gram-force / centimeter', 'gf/cm', G0 * 0.1, 'ENG'],
        ['kgf_m', 'Kilogram-force / meter', 'kgf/m', G0, 'ENG'],
        ['lbf_in', 'Pound-force / inch', 'lbf/in', LBF / IN, 'IMP'],
        ['lbf_ft', 'Pound-force / foot', 'lbf/ft', LBF / FT, 'IMP'],
        ['pdl_in', 'Poundal / inch', 'pdl/in', (LB * FT) / IN, 'IMP']
      ]
    },
    {
      id: 'permeability', category: 'fluids', name: 'Permeability', mode: 'linear',
      baseUnit: 'perm_0C', desc: 'Water vapor permeance & porous-medium permeability (Perms & Darcy)',
      units: [
        ['perm_0C', 'Permeability (0°C, US Perm)', 'perm (0°C)', 1, 'US'],
        ['perm_23C', 'Permeability (23°C, US Perm)', 'perm (23°C)', 5.74525e-11 / 5.72135e-11, 'US'],
        ['perm_in_0C', 'Permeability inch (0°C)', 'perm·in (0°C)', 1.45322e-12 / 5.72135e-11, 'US'],
        ['perm_in_23C', 'Permeability inch (23°C)', 'perm·in (23°C)', 1.45929e-12 / 5.72135e-11, 'US'],
        ['kg_Pa_s_m2', 'kg / (Pa·s·m²) (SI Permeance)', 'kg/(Pa·s·m²)', 1 / 5.72135e-11, 'SI'],
        ['ng_Pa_s_m2', 'ng / (Pa·s·m²) (Metric Perm)', 'ng/(Pa·s·m²)', 1e-12 / 5.72135e-11, 'SI']
      ]
    },

    // ======================== LIGHT CONVERTERS (5) ========================
    {
      id: 'luminance', category: 'light', name: 'Luminance', mode: 'linear',
      baseUnit: 'cd_m2', desc: 'Luminous intensity per unit projected area (Nits, Foot-Lamberts)',
      units: [
        ['cd_m2', 'Candela / square meter (Nit)', 'cd/m²', 1, 'SI'],
        ['nit', 'Nit', 'nt', 1, 'OPT'],
        ['kcd_m2', 'Kilocandela / m²', 'kcd/m²', 1e3, 'SI'],
        ['cd_cm2', 'Candela / cm² (Stilb)', 'sb', 1e4, 'CGS'],
        ['cd_ft2', 'Candela / square foot', 'cd/ft²', 1 / (FT * FT), 'IMP'],
        ['cd_in2', 'Candela / square inch', 'cd/in²', 1 / (IN * IN), 'IMP'],
        ['L', 'Lambert', 'L', 1e4 / PI, 'OPT'],
        ['mL', 'Millilambert', 'mL', 10 / PI, 'OPT'],
        ['fL', 'Foot-lambert', 'fL', 1 / (PI * FT * FT), 'IMP'],
        ['asb', 'Apostilb (Blondel)', 'asb', 1 / PI, 'OPT'],
        ['sk', 'Skot', 'sk', 1e-3 / PI, 'OPT'],
        ['bril', 'Bril', 'bril', 1e-7 / PI, 'OPT']
      ]
    },
    {
      id: 'luminous-intensity', category: 'light', name: 'Luminous Intensity', mode: 'linear',
      baseUnit: 'cd', desc: 'Wavelength-weighted light power emitted per solid angle',
      units: [
        ['cd', 'Candela', 'cd', 1, 'SI'],
        ['mcd', 'Millicandela', 'mcd', 1e-3, 'SI'],
        ['kcd', 'Kilocandela', 'kcd', 1e3, 'SI'],
        ['cp_int', 'Candle (international)', 'cp', 1.0, 'HIST'],
        ['cp_uk', 'Candle (UK)', 'cp (UK)', 1.0416667, 'HIST'],
        ['cp_ger', 'Candle (German)', 'cp (DE)', 1.0526316, 'HIST'],
        ['hefner', 'Hefnerkerze', 'HK', 0.903, 'HIST'],
        ['carcel', 'Carcel unit', 'carcel', 9.61, 'HIST'],
        ['pentane', 'Pentane candle (10-cp)', '10-cp', 10.0, 'HIST'],
        ['lm_sr', 'Lumen / steradian', 'lm/sr', 1, 'SI']
      ]
    },
    {
      id: 'illumination', category: 'light', name: 'Illumination', mode: 'linear',
      baseUnit: 'lx', desc: 'Luminous flux incident on a surface (Lux, Foot-candles, Phot)',
      units: [
        ['lx', 'Lux (lm/m²)', 'lx', 1, 'SI'],
        ['klx', 'Kilolux', 'klx', 1e3, 'SI'],
        ['mlx', 'Millilux', 'mlx', 1e-3, 'SI'],
        ['fc', 'Foot-candle (lm/ft²)', 'fc', 1 / (FT * FT), 'IMP'],
        ['lm_m2', 'Lumen / square meter', 'lm/m²', 1, 'SI'],
        ['lm_cm2', 'Lumen / square cm', 'lm/cm²', 1e4, 'CGS'],
        ['lm_in2', 'Lumen / square inch', 'lm/in²', 1 / (IN * IN), 'IMP'],
        ['ph', 'Phot', 'ph', 1e4, 'CGS'],
        ['mph', 'Milliphot', 'mph', 10, 'CGS'],
        ['nx', 'Nox', 'nx', 1e-3, 'OPT'],
        ['flame', 'Flame', 'flame', 43.0556416668, 'OPT']
      ]
    },
    {
      id: 'digital-image-resolution', category: 'light', name: 'Digital Image Resolution', mode: 'linear',
      baseUnit: 'dpm', desc: 'Linear pixel / dot density across displays, optics & print',
      units: [
        ['dpi', 'Dot / inch (DPI / PPI)', 'dpi', 1 / IN, 'IMP'],
        ['dpm', 'Dot / meter', 'dot/m', 1, 'SI'],
        ['dpcm', 'Dot / centimeter (PPCM)', 'dot/cm', 100, 'SI'],
        ['dpmm', 'Dot / millimeter', 'dot/mm', 1e3, 'SI'],
        ['px_in', 'Pixel / inch (PPI)', 'ppi', 1 / IN, 'DISP'],
        ['px_cm', 'Pixel / centimeter', 'px/cm', 100, 'DISP'],
        ['px_mm', 'Pixel / millimeter', 'px/mm', 1e3, 'DISP'],
        ['lpi', 'Line / inch (LPI)', 'lpi', 1 / IN, 'PRT'],
        ['lp_mm', 'Line pair / mm', 'lp/mm', 2e3, 'OPT']
      ]
    },
    {
      id: 'frequency-wavelength', category: 'light', name: 'Frequency Wavelength', mode: 'freq-wave',
      baseUnit: 'Hz', desc: 'RF & optical frequency (Hz–THz) paired with vacuum wavelength (λ = c/f)',
      // [id, name, symbol, factor (Hz for freq, m for wavelength), tag, isWavelength]
      units: [
        ['Hz', 'Hertz', 'Hz', 1, 'SI', false],
        ['kHz', 'Kilohertz', 'kHz', 1e3, 'SI', false],
        ['MHz', 'Megahertz', 'MHz', 1e6, 'RF', false],
        ['GHz', 'Gigahertz', 'GHz', 1e9, 'RF', false],
        ['THz', 'Terahertz', 'THz', 1e12, 'OPT', false],
        ['mHz', 'Millihertz', 'mHz', 1e-3, 'SI', false],
        ['rpm_f', 'Cycles / minute', 'cpm', 1 / 60, 'ENG', false],
        ['rad_s_f', 'Radian / second (ω)', 'rad/s', 1 / (2 * PI), 'SI', false],
        ['wl_m', 'Wavelength in Meters', 'm (λ)', 1, 'WAVE', true],
        ['wl_km', 'Wavelength in Kilometers', 'km (λ)', 1e3, 'WAVE', true],
        ['wl_cm', 'Wavelength in Centimeters', 'cm (λ)', 1e-2, 'WAVE', true],
        ['wl_mm', 'Wavelength in Millimeters', 'mm (λ)', 1e-3, 'WAVE', true],
        ['wl_um', 'Wavelength in Micrometers', 'µm (λ)', 1e-6, 'OPT', true],
        ['wl_nm', 'Wavelength in Nanometers', 'nm (λ)', 1e-9, 'OPT', true],
        ['wl_ang', 'Wavelength in Angstroms', 'Å (λ)', 1e-10, 'SCI', true],
        ['wl_in', 'Wavelength in Inches', 'in (λ)', IN, 'IMP', true],
        ['wl_ft', 'Wavelength in Feet', 'ft (λ)', FT, 'IMP', true]
      ]
    }
  ];

  const api = { CONVERTERS_PART2 };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.UnitedDataFluidsLight = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
