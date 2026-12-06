(function (root) {
  'use strict';

  const G0 = 9.80665;
  const LB = 0.45359237;
  const LBF = LB * G0; // 4.4482216152605 N
  const IN = 0.0254;
  const FT = 0.3048;
  const YD = 0.9144;
  const MI = 1609.344;
  const NMI = 1852;
  const GAL_US = 0.003785411784;
  const GAL_UK = 0.00454609;
  const BTU_IT = 1055.05585262;
  const CAL_IT = 4.1868;
  const CAL_TH = 4.184;
  const PI = Math.PI;

  const CATEGORIES = [
    { id: 'common', name: 'Common', code: 'COM', desc: 'Everyday physical, numeric, currency & text conversions' },
    { id: 'engineering', name: 'Engineering', code: 'ENG', desc: 'Kinematics, dynamics, inertia, density & torque' },
    { id: 'heat', name: 'Heat', code: 'THR', desc: 'Thermodynamics, conductivity, expansion & heat flux' },
    { id: 'fluids', name: 'Fluids', code: 'FLD', desc: 'Volumetric/mass/molar flow, viscosity & permeability' },
    { id: 'light', name: 'Light', code: 'OPT', desc: 'Photometry, illuminance, image DPI & EM spectrum' },
    { id: 'electricity', name: 'Electricity', code: 'ELC', desc: 'Charge, current, voltage, impedance & fields' },
    { id: 'magnetism', name: 'Magnetism', code: 'MAG', desc: 'MMF, magnetic field strength, flux & Tesla/Gauss' },
    { id: 'radiology', name: 'Radiology', code: 'RAD', desc: 'Radiation dose, activity, exposure & absorbed dose' },
    { id: 'other', name: 'Other', code: 'AUX', desc: 'SI prefixes, data transfer, acoustics, typography & lumber' }
  ];

  // Each unit in a standard linear converter: [id, name, symbol, factorToBase, systemTag]
  // Value in base = value * factorToBase; value in target = baseValue / targetFactor
  const CONVERTERS_PART1 = [
    // ======================== COMMON CONVERTERS (18) ========================
    {
      id: 'length', category: 'common', name: 'Length', mode: 'linear',
      baseUnit: 'm', desc: 'Linear distance across SI, Imperial, Nautical & Astronomical scales',
      units: [
        ['m', 'Meter', 'm', 1, 'SI'],
        ['km', 'Kilometer', 'km', 1e3, 'SI'],
        ['dm', 'Decimeter', 'dm', 1e-1, 'SI'],
        ['cm', 'Centimeter', 'cm', 1e-2, 'SI'],
        ['mm', 'Millimeter', 'mm', 1e-3, 'SI'],
        ['um', 'Micrometer', 'µm', 1e-6, 'SI'],
        ['nm', 'Nanometer', 'nm', 1e-9, 'SI'],
        ['pm', 'Picometer', 'pm', 1e-12, 'SI'],
        ['angstrom', 'Angstrom', 'Å', 1e-10, 'SCI'],
        ['in', 'Inch', 'in', IN, 'IMP'],
        ['ft', 'Foot', 'ft', FT, 'IMP'],
        ['yd', 'Yard', 'yd', YD, 'IMP'],
        ['mi', 'Mile (statute)', 'mi', MI, 'IMP'],
        ['nmi', 'Nautical Mile', 'nmi', NMI, 'NAV'],
        ['mil', 'Mil / Thou', 'mil', IN / 1000, 'IMP'],
        ['fathom', 'Fathom', 'ftm', 6 * FT, 'NAV'],
        ['furlong', 'Furlong', 'fur', 201.168, 'IMP'],
        ['chain', 'Chain', 'ch', 20.1168, 'IMP'],
        ['rod', 'Rod / Perch', 'rd', 5.0292, 'IMP'],
        ['league', 'League', 'lea', 3 * MI, 'IMP'],
        ['au', 'Astronomical Unit', 'AU', 149597870700, 'AST'],
        ['ly', 'Light Year', 'ly', 9.4607304725808e15, 'AST'],
        ['pc', 'Parsec', 'pc', 3.0856775814913673e16, 'AST'],
        ['ft_us', 'Foot (US Survey)', 'ft (US)', 1200 / 3937, 'US']
      ]
    },
    {
      id: 'weight-mass', category: 'common', name: 'Weight & Mass', mode: 'linear',
      baseUnit: 'kg', desc: 'Mass units across Metric, Avoirdupois, Troy & Scientific systems',
      units: [
        ['kg', 'Kilogram', 'kg', 1, 'SI'],
        ['g', 'Gram', 'g', 1e-3, 'SI'],
        ['mg', 'Milligram', 'mg', 1e-6, 'SI'],
        ['ug', 'Microgram', 'µg', 1e-9, 'SI'],
        ['t', 'Metric Ton (Tonne)', 't', 1e3, 'SI'],
        ['kt', 'Kiloton (Metric)', 'kt', 1e6, 'SI'],
        ['lb', 'Pound (avoirdupois)', 'lb', LB, 'IMP'],
        ['oz', 'Ounce (avoirdupois)', 'oz', LB / 16, 'IMP'],
        ['st', 'Stone (UK)', 'st', 14 * LB, 'IMP'],
        ['ton_us', 'Short Ton (US)', 'ton (US)', 2000 * LB, 'US'],
        ['ton_uk', 'Long Ton (UK)', 'ton (UK)', 2240 * LB, 'IMP'],
        ['ct', 'Carat', 'ct', 2e-4, 'GEM'],
        ['gr', 'Grain', 'gr', 0.00006479891, 'IMP'],
        ['ozt', 'Troy Ounce', 'oz t', 0.0311034768, 'TROY'],
        ['lbt', 'Troy Pound', 'lb t', 0.3732417216, 'TROY'],
        ['dwt', 'Pennyweight', 'dwt', 0.00155517384, 'TROY'],
        ['slug', 'Slug', 'slug', LB * G0 / FT, 'ENG'],
        ['amu', 'Atomic Mass Unit (Dalton)', 'u', 1.66053906660e-27, 'SCI'],
        ['kip', 'Kip (mass)', 'kip', 1000 * LB, 'ENG'],
        ['cwt_us', 'Hundredweight (US)', 'cwt (US)', 100 * LB, 'US'],
        ['cwt_uk', 'Hundredweight (UK)', 'cwt (UK)', 112 * LB, 'IMP'],
        ['dr', 'Dram', 'dr', LB / 256, 'IMP']
      ]
    },
    {
      id: 'volume', category: 'common', name: 'Volume', mode: 'linear',
      baseUnit: 'm3', desc: 'Liquid & geometric capacity across SI, US Customary & Imperial units',
      units: [
        ['m3', 'Cubic Meter', 'm³', 1, 'SI'],
        ['l', 'Liter', 'L', 1e-3, 'SI'],
        ['ml', 'Milliliter', 'mL', 1e-6, 'SI'],
        ['cl', 'Centiliter', 'cL', 1e-5, 'SI'],
        ['dl', 'Deciliter', 'dL', 1e-4, 'SI'],
        ['cm3', 'Cubic Centimeter', 'cm³', 1e-6, 'SI'],
        ['mm3', 'Cubic Millimeter', 'mm³', 1e-9, 'SI'],
        ['km3', 'Cubic Kilometer', 'km³', 1e9, 'SI'],
        ['gal_us', 'Gallon (US)', 'gal (US)', GAL_US, 'US'],
        ['qt_us', 'Quart (US)', 'qt (US)', GAL_US / 4, 'US'],
        ['pt_us', 'Pint (US)', 'pt (US)', GAL_US / 8, 'US'],
        ['cup_us', 'Cup (US)', 'cup (US)', GAL_US / 16, 'US'],
        ['floz_us', 'Fluid Ounce (US)', 'fl oz (US)', GAL_US / 128, 'US'],
        ['tbsp_us', 'Tablespoon (US)', 'tbsp (US)', GAL_US / 256, 'US'],
        ['tsp_us', 'Teaspoon (US)', 'tsp (US)', GAL_US / 768, 'US'],
        ['gal_uk', 'Gallon (UK)', 'gal (UK)', GAL_UK, 'IMP'],
        ['qt_uk', 'Quart (UK)', 'qt (UK)', GAL_UK / 4, 'IMP'],
        ['pt_uk', 'Pint (UK)', 'pt (UK)', GAL_UK / 8, 'IMP'],
        ['floz_uk', 'Fluid Ounce (UK)', 'fl oz (UK)', GAL_UK / 160, 'IMP'],
        ['ft3', 'Cubic Foot', 'ft³', FT * FT * FT, 'IMP'],
        ['in3', 'Cubic Inch', 'in³', IN * IN * IN, 'IMP'],
        ['yd3', 'Cubic Yard', 'yd³', YD * YD * YD, 'IMP'],
        ['bbl_oil', 'Barrel (Oil)', 'bbl', 42 * GAL_US, 'IND'],
        ['acre_ft', 'Acre-Foot', 'ac·ft', 43560 * FT * FT * FT, 'US'],
        ['ul', 'Microliter', 'µL', 1e-9, 'SI']
      ]
    },
    {
      id: 'temperature', category: 'common', name: 'Temperature', mode: 'temperature',
      baseUnit: 'K', desc: 'Absolute & relative thermodynamic temperature scales',
      units: [
        ['C', 'Celsius', '°C', null, 'SI'],
        ['F', 'Fahrenheit', '°F', null, 'IMP'],
        ['K', 'Kelvin', 'K', null, 'SI'],
        ['R', 'Rankine', '°R', null, 'ENG'],
        ['Re', 'Réaumur', '°Ré', null, 'HIST'],
        ['N', 'Newton', '°N', null, 'HIST'],
        ['De', 'Delisle', '°De', null, 'HIST'],
        ['Ro', 'Rømer', '°Rø', null, 'HIST']
      ]
    },
    {
      id: 'area', category: 'common', name: 'Area', mode: 'linear',
      baseUnit: 'm2', desc: 'Surface area from atomic barns to square miles & hectares',
      units: [
        ['m2', 'Square Meter', 'm²', 1, 'SI'],
        ['km2', 'Square Kilometer', 'km²', 1e6, 'SI'],
        ['cm2', 'Square Centimeter', 'cm²', 1e-4, 'SI'],
        ['mm2', 'Square Millimeter', 'mm²', 1e-6, 'SI'],
        ['um2', 'Square Micrometer', 'µm²', 1e-12, 'SI'],
        ['ha', 'Hectare', 'ha', 1e4, 'SI'],
        ['a', 'Are', 'a', 1e2, 'SI'],
        ['ac', 'Acre', 'ac', 43560 * FT * FT, 'IMP'],
        ['mi2', 'Square Mile', 'mi²', MI * MI, 'IMP'],
        ['yd2', 'Square Yard', 'yd²', YD * YD, 'IMP'],
        ['ft2', 'Square Foot', 'ft²', FT * FT, 'IMP'],
        ['in2', 'Square Inch', 'in²', IN * IN, 'IMP'],
        ['sq_rod', 'Square Rod / Perch', 'rd²', 5.0292 * 5.0292, 'IMP'],
        ['sq_ch', 'Square Chain', 'ch²', 20.1168 * 20.1168, 'IMP'],
        ['rood', 'Rood', 'rood', 1011.7141056, 'IMP'],
        ['township', 'Township (US)', 'twp', 36 * MI * MI, 'US'],
        ['section', 'Section (US)', 'sec', MI * MI, 'US'],
        ['barn', 'Barn', 'b', 1e-28, 'SCI'],
        ['circ_mil', 'Circular Mil', 'cmil', (PI / 4) * (IN / 1000) * (IN / 1000), 'ENG']
      ]
    },
    {
      id: 'pressure', category: 'common', name: 'Pressure', mode: 'linear',
      baseUnit: 'Pa', desc: 'Stress, gauge & barometric pressure units',
      units: [
        ['Pa', 'Pascal', 'Pa', 1, 'SI'],
        ['kPa', 'Kilopascal', 'kPa', 1e3, 'SI'],
        ['MPa', 'Megapascal', 'MPa', 1e6, 'SI'],
        ['GPa', 'Gigapascal', 'GPa', 1e9, 'SI'],
        ['hPa', 'Hectopascal', 'hPa', 1e2, 'SI'],
        ['bar', 'Bar', 'bar', 1e5, 'SI'],
        ['mbar', 'Millibar', 'mbar', 1e2, 'SI'],
        ['psi', 'Pound-force / sq in', 'psi', LBF / (IN * IN), 'IMP'],
        ['ksi', 'Kip-force / sq in', 'ksi', 1000 * LBF / (IN * IN), 'ENG'],
        ['psf', 'Pound-force / sq ft', 'psf', LBF / (FT * FT), 'IMP'],
        ['atm', 'Standard Atmosphere', 'atm', 101325, 'SCI'],
        ['at', 'Technical Atmosphere', 'at', 98066.5, 'ENG'],
        ['torr', 'Torr', 'Torr', 101325 / 760, 'SCI'],
        ['mmHg', 'Millimeter of Mercury (0°C)', 'mmHg', 133.322387415, 'MED'],
        ['inHg', 'Inch of Mercury (0°C)', 'inHg', 3386.388640341, 'AVI'],
        ['mmH2O', 'Millimeter of Water (4°C)', 'mmH₂O', 9.80665, 'ENG'],
        ['inH2O', 'Inch of Water (4°C)', 'inH₂O', 249.08891, 'ENG'],
        ['kgf_cm2', 'Kilogram-force / cm²', 'kgf/cm²', 98066.5, 'ENG'],
        ['kgf_m2', 'Kilogram-force / m²', 'kgf/m²', 9.80665, 'ENG'],
        ['dyn_cm2', 'Dyne / cm² (Barye)', 'Ba', 0.1, 'CGS']
      ]
    },
    {
      id: 'energy', category: 'common', name: 'Energy', mode: 'linear',
      baseUnit: 'J', desc: 'Mechanical work, thermal energy, electrical & particle energy',
      units: [
        ['J', 'Joule', 'J', 1, 'SI'],
        ['kJ', 'Kilojoule', 'kJ', 1e3, 'SI'],
        ['MJ', 'Megajoule', 'MJ', 1e6, 'SI'],
        ['GJ', 'Gigajoule', 'GJ', 1e9, 'SI'],
        ['mJ', 'Millijoule', 'mJ', 1e-3, 'SI'],
        ['Wh', 'Watt-hour', 'Wh', 3600, 'ELC'],
        ['kWh', 'Kilowatt-hour', 'kWh', 3.6e6, 'ELC'],
        ['MWh', 'Megawatt-hour', 'MWh', 3.6e9, 'ELC'],
        ['cal_th', 'Calorie (thermochemical)', 'cal', CAL_TH, 'SCI'],
        ['kcal_th', 'Kilocalorie (Food Cal)', 'kcal', 1000 * CAL_TH, 'NUT'],
        ['cal_it', 'Calorie (IT)', 'cal (IT)', CAL_IT, 'ENG'],
        ['btu_it', 'BTU (IT)', 'BTU', BTU_IT, 'ENG'],
        ['thm_us', 'Therm (US)', 'thm', 105480400, 'ENG'],
        ['ft_lbf', 'Foot-Pound Force', 'ft·lbf', FT * LBF, 'IMP'],
        ['in_lbf', 'Inch-Pound Force', 'in·lbf', IN * LBF, 'IMP'],
        ['erg', 'Erg', 'erg', 1e-7, 'CGS'],
        ['eV', 'Electron-volt', 'eV', 1.602176634e-19, 'SCI'],
        ['keV', 'Kiloelectron-volt', 'keV', 1.602176634e-16, 'SCI'],
        ['MeV', 'Megaelectron-volt', 'MeV', 1.602176634e-13, 'SCI'],
        ['GeV', 'Gigaelectron-volt', 'GeV', 1.602176634e-10, 'SCI'],
        ['hp_h', 'Horsepower-hour (mech)', 'hp·h', 745.6998715822702 * 3600, 'ENG'],
        ['t_tnt', 'Ton of TNT', 'tTNT', 4.184e9, 'SCI'],
        ['boe', 'Barrel of Oil Equivalent', 'BOE', 6.1178632e9, 'IND']
      ]
    },
    {
      id: 'volume-dry', category: 'common', name: 'Volume - Dry', mode: 'linear',
      baseUnit: 'l', desc: 'Dry agricultural & commodity volume measures (bushels, pecks, dry quarts)',
      units: [
        ['l', 'Liter', 'L', 1, 'SI'],
        ['m3', 'Cubic Meter', 'm³', 1000, 'SI'],
        ['pt_us_dry', 'Pint Dry (US)', 'pt (US dry)', 0.5506104713575, 'US'],
        ['qt_us_dry', 'Quart Dry (US)', 'qt (US dry)', 1.101220942715, 'US'],
        ['gal_us_dry', 'Gallon Dry (US)', 'gal (US dry)', 4.40488377086, 'US'],
        ['pk_us', 'Peck (US)', 'pk (US)', 8.80976754172, 'US'],
        ['bu_us', 'Bushel (US)', 'bu (US)', 35.23907016688, 'US'],
        ['bbl_us_dry', 'Barrel Dry (US)', 'bbl (US dry)', 115.627123584, 'US'],
        ['pt_uk', 'Pint (UK)', 'pt (UK)', 0.56826125, 'IMP'],
        ['qt_uk', 'Quart (UK)', 'qt (UK)', 1.1365225, 'IMP'],
        ['pk_uk', 'Peck (UK)', 'pk (UK)', 9.09218, 'IMP'],
        ['bu_uk', 'Bushel (UK)', 'bu (UK)', 36.36872, 'IMP'],
        ['cor', 'Cor (Biblical)', 'cor', 220, 'HIST'],
        ['homer', 'Homer (Biblical)', 'homer', 220, 'HIST'],
        ['ephah', 'Ephah (Biblical)', 'ephah', 22, 'HIST'],
        ['seah', 'Seah (Biblical)', 'seah', 22 / 3, 'HIST'],
        ['omer', 'Omer (Biblical)', 'omer', 2.2, 'HIST'],
        ['cab', 'Cab (Biblical)', 'cab', 11 / 9, 'HIST']
      ]
    },
    {
      id: 'currency', category: 'common', name: 'Currency', mode: 'currency',
      baseUnit: 'USD', desc: 'World fiat currencies, metals & crypto (offline reference rates + live sync)',
      // factor = value of 1 unit in USD (base = USD). Updated when live sync runs.
      units: [
        ['USD', 'US Dollar', '$', 1.0, 'FIAT'],
        ['EUR', 'Euro', '€', 1.085, 'FIAT'],
        ['GBP', 'British Pound', '£', 1.275, 'FIAT'],
        ['JPY', 'Japanese Yen', '¥', 0.00665, 'FIAT'],
        ['CAD', 'Canadian Dollar', 'CA$', 0.725, 'FIAT'],
        ['AUD', 'Australian Dollar', 'A$', 0.655, 'FIAT'],
        ['CHF', 'Swiss Franc', 'CHF', 1.135, 'FIAT'],
        ['CNY', 'Chinese Yuan', 'CN¥', 0.1385, 'FIAT'],
        ['INR', 'Indian Rupee', '₹', 0.0119, 'FIAT'],
        ['MXN', 'Mexican Peso', 'MX$', 0.0505, 'FIAT'],
        ['BRL', 'Brazilian Real', 'R$', 0.175, 'FIAT'],
        ['KRW', 'South Korean Won', '₩', 0.000725, 'FIAT'],
        ['SGD', 'Singapore Dollar', 'S$', 0.748, 'FIAT'],
        ['HKD', 'Hong Kong Dollar', 'HK$', 0.1285, 'FIAT'],
        ['NOK', 'Norwegian Krone', 'kr', 0.092, 'FIAT'],
        ['SEK', 'Swedish Krona', 'kr', 0.094, 'FIAT'],
        ['DKK', 'Danish Krone', 'kr', 0.1455, 'FIAT'],
        ['NZD', 'New Zealand Dollar', 'NZ$', 0.602, 'FIAT'],
        ['ZAR', 'South African Rand', 'R', 0.0555, 'FIAT'],
        ['PLN', 'Polish Złoty', 'zł', 0.252, 'FIAT'],
        ['TRY', 'Turkish Lira', '₺', 0.029, 'FIAT'],
        ['THB', 'Thai Baht', '฿', 0.0295, 'FIAT'],
        ['IDR', 'Indonesian Rupiah', 'Rp', 0.0000635, 'FIAT'],
        ['MYR', 'Malaysian Ringgit', 'RM', 0.228, 'FIAT'],
        ['PHP', 'Philippine Peso', '₱', 0.0173, 'FIAT'],
        ['CZK', 'Czech Koruna', 'Kč', 0.043, 'FIAT'],
        ['ILS', 'Israeli New Shekel', '₪', 0.272, 'FIAT'],
        ['AED', 'UAE Dirham', 'د.إ', 0.27229, 'FIAT'],
        ['SAR', 'Saudi Riyal', '﷼', 0.26667, 'FIAT'],
        ['TWD', 'New Taiwan Dollar', 'NT$', 0.031, 'FIAT'],
        ['XAU', 'Gold (Troy Ounce)', 'XAU', 2650.0, 'MTL'],
        ['XAG', 'Silver (Troy Ounce)', 'XAG', 31.5, 'MTL'],
        ['BTC', 'Bitcoin', '₿', 95000.0, 'CRYP'],
        ['ETH', 'Ethereum', 'Ξ', 3400.0, 'CRYP']
      ]
    },
    {
      id: 'case', category: 'common', name: 'Case Converter', mode: 'case',
      baseUnit: 'raw', desc: 'Transform any text string into all programming & typographic letter cases',
      units: [
        ['raw', 'Original Text', 'TXT', null, 'TXT'],
        ['upper', 'UPPERCASE', 'ABC', null, 'TXT'],
        ['lower', 'lowercase', 'abc', null, 'TXT'],
        ['title', 'Title Case', 'Abc', null, 'TXT'],
        ['sentence', 'Sentence case', 'Abc.', null, 'TXT'],
        ['camel', 'camelCase', 'aBc', null, 'DEV'],
        ['pascal', 'PascalCase', 'ABc', null, 'DEV'],
        ['snake', 'snake_case', 'a_b', null, 'DEV'],
        ['screaming_snake', 'SCREAMING_SNAKE_CASE', 'A_B', null, 'DEV'],
        ['kebab', 'kebab-case', 'a-b', null, 'DEV'],
        ['cobol', 'COBOL-CASE', 'A-B', null, 'DEV'],
        ['train', 'Train-Case', 'A-b', null, 'DEV'],
        ['dot', 'dot.case', 'a.b', null, 'DEV'],
        ['path', 'path/case', 'a/b', null, 'DEV'],
        ['alternating', 'aLtErNaTiNg CaSe', 'aBc', null, 'FMT'],
        ['inverse', 'iNVERSE cASE', 'aBC', null, 'FMT'],
        ['reverse', 'Reversed String', 'cba', null, 'FMT']
      ]
    },
    {
      id: 'power', category: 'common', name: 'Power', mode: 'linear',
      baseUnit: 'W', desc: 'Mechanical, electrical, refrigeration & thermal power output',
      units: [
        ['W', 'Watt', 'W', 1, 'SI'],
        ['mW', 'Milliwatt', 'mW', 1e-3, 'SI'],
        ['uW', 'Microwatt', 'µW', 1e-6, 'SI'],
        ['kW', 'Kilowatt', 'kW', 1e3, 'SI'],
        ['MW', 'Megawatt', 'MW', 1e6, 'SI'],
        ['GW', 'Gigawatt', 'GW', 1e9, 'SI'],
        ['hp_mech', 'Horsepower (mechanical)', 'hp', 745.6998715822702, 'IMP'],
        ['hp_metric', 'Horsepower (metric / PS)', 'PS', 735.49875, 'ENG'],
        ['hp_elec', 'Horsepower (electric)', 'hp (E)', 746, 'ELC'],
        ['hp_boiler', 'Horsepower (boiler)', 'bhp', 9809.5, 'ENG'],
        ['btu_h', 'BTU (IT) / hour', 'BTU/h', BTU_IT / 3600, 'HVAC'],
        ['btu_s', 'BTU (IT) / second', 'BTU/s', BTU_IT, 'HVAC'],
        ['ton_ref', 'Ton of Refrigeration', 'TR', 12000 * BTU_IT / 3600, 'HVAC'],
        ['cal_s', 'Calorie (IT) / second', 'cal/s', CAL_IT, 'SCI'],
        ['kcal_h', 'Kilocalorie (IT) / hour', 'kcal/h', 1000 * CAL_IT / 3600, 'SCI'],
        ['ft_lbf_s', 'Foot-pound force / second', 'ft·lbf/s', FT * LBF, 'IMP'],
        ['ft_lbf_min', 'Foot-pound force / min', 'ft·lbf/min', FT * LBF / 60, 'IMP'],
        ['erg_s', 'Erg / second', 'erg/s', 1e-7, 'CGS'],
        ['VA', 'Volt-Ampere', 'VA', 1, 'ELC']
      ]
    },
    {
      id: 'force', category: 'common', name: 'Force', mode: 'linear',
      baseUnit: 'N', desc: 'Mechanical force & thrust across SI, CGS & US engineering units',
      units: [
        ['N', 'Newton', 'N', 1, 'SI'],
        ['kN', 'Kilonewton', 'kN', 1e3, 'SI'],
        ['MN', 'Meganewton', 'MN', 1e6, 'SI'],
        ['mN', 'Millinewton', 'mN', 1e-3, 'SI'],
        ['uN', 'Micronewton', 'µN', 1e-6, 'SI'],
        ['dyn', 'Dyne', 'dyn', 1e-5, 'CGS'],
        ['kgf', 'Kilogram-force (Kilopond)', 'kgf', G0, 'ENG'],
        ['gf', 'Gram-force', 'gf', G0 * 1e-3, 'ENG'],
        ['tf', 'Metric Ton-force', 'tf', G0 * 1e3, 'ENG'],
        ['lbf', 'Pound-force', 'lbf', LBF, 'IMP'],
        ['kipf', 'Kip-force', 'kip', 1000 * LBF, 'ENG'],
        ['ozf', 'Ounce-force', 'ozf', LBF / 16, 'IMP'],
        ['pdl', 'Poundal', 'pdl', LB * FT, 'IMP'],
        ['sn', 'Sthene', 'sn', 1e3, 'HIST'],
        ['tonf_us', 'Short Ton-force (US)', 'tonf (US)', 2000 * LBF, 'US'],
        ['tonf_uk', 'Long Ton-force (UK)', 'tonf (UK)', 2240 * LBF, 'IMP']
      ]
    },
    {
      id: 'time', category: 'common', name: 'Time', mode: 'linear',
      baseUnit: 's', desc: 'Duration from picoseconds to millennia & sidereal intervals',
      units: [
        ['s', 'Second', 's', 1, 'SI'],
        ['ms', 'Millisecond', 'ms', 1e-3, 'SI'],
        ['us', 'Microsecond', 'µs', 1e-6, 'SI'],
        ['ns', 'Nanosecond', 'ns', 1e-9, 'SI'],
        ['ps', 'Picosecond', 'ps', 1e-12, 'SI'],
        ['min', 'Minute', 'min', 60, 'SI'],
        ['h', 'Hour', 'h', 3600, 'SI'],
        ['d', 'Day', 'd', 86400, 'SI'],
        ['wk', 'Week', 'wk', 7 * 86400, 'CAL'],
        ['fn', 'Fortnight', 'fn', 14 * 86400, 'CAL'],
        ['mo', 'Month (avg 30.4375 d)', 'mo', 30.4375 * 86400, 'CAL'],
        ['yr', 'Year (365 d)', 'yr', 365 * 86400, 'CAL'],
        ['yr_j', 'Julian Year (365.25 d)', 'a (J)', 365.25 * 86400, 'AST'],
        ['yr_g', 'Gregorian Year (365.2425 d)', 'yr (G)', 365.2425 * 86400, 'CAL'],
        ['dec', 'Decade', 'dec', 3652.425 * 86400, 'CAL'],
        ['cen', 'Century', 'cen', 36524.25 * 86400, 'CAL'],
        ['mil', 'Millennium', 'kyr', 365242.5 * 86400, 'CAL'],
        ['d_sid', 'Sidereal Day', 'd (sid)', 86164.0905, 'AST'],
        ['shake', 'Shake (nuclear)', 'shake', 1e-8, 'SCI']
      ]
    },
    {
      id: 'speed', category: 'common', name: 'Speed', mode: 'linear',
      baseUnit: 'm_s', desc: 'Linear velocity including knots, Mach & speed of light',
      units: [
        ['m_s', 'Meter / second', 'm/s', 1, 'SI'],
        ['km_h', 'Kilometer / hour', 'km/h', 1000 / 3600, 'SI'],
        ['km_s', 'Kilometer / second', 'km/s', 1000, 'SI'],
        ['cm_s', 'Centimeter / second', 'cm/s', 1e-2, 'CGS'],
        ['mm_s', 'Millimeter / second', 'mm/s', 1e-3, 'SI'],
        ['mph', 'Mile / hour', 'mph', MI / 3600, 'IMP'],
        ['mi_s', 'Mile / second', 'mi/s', MI, 'IMP'],
        ['ft_s', 'Foot / second', 'ft/s', FT, 'IMP'],
        ['ft_min', 'Foot / minute', 'ft/min', FT / 60, 'IMP'],
        ['in_s', 'Inch / second', 'in/s', IN, 'IMP'],
        ['yd_s', 'Yard / second', 'yd/s', YD, 'IMP'],
        ['kn', 'Knot (nautical mi/h)', 'kn', NMI / 3600, 'NAV'],
        ['mach', 'Mach (ISA sea level, 20°C)', 'Ma', 343.0, 'AVI'],
        ['mach_0', 'Mach (0°C, 1 atm)', 'Ma (0°C)', 331.3, 'AVI'],
        ['c', 'Speed of Light (vacuum)', 'c', 299792458, 'SCI'],
        ['cosmic_1', 'First Cosmic Velocity', 'v₁', 7900, 'AST']
      ]
    },
    {
      id: 'angle', category: 'common', name: 'Angle', mode: 'linear',
      baseUnit: 'rad', desc: 'Planar angular measures across geometry, navigation & ballistics',
      units: [
        ['deg', 'Degree', '°', PI / 180, 'GEO'],
        ['rad', 'Radian', 'rad', 1, 'SI'],
        ['mrad', 'Milliradian', 'mrad', 1e-3, 'SI'],
        ['grad', 'Gradian (Gon)', 'gon', PI / 200, 'GEO'],
        ['arcmin', 'Minute of Arc', '′', PI / 10800, 'AST'],
        ['arcsec', 'Second of Arc', '″', PI / 648000, 'AST'],
        ['rev', 'Revolution / Turn', 'rev', 2 * PI, 'ENG'],
        ['quad', 'Quadrant (Right Angle)', 'quad', PI / 2, 'GEO'],
        ['sextant', 'Sextant', 'sext', PI / 3, 'NAV'],
        ['octant', 'Octant', 'oct', PI / 4, 'NAV'],
        ['sign', 'Sign (30°)', 'sign', PI / 6, 'AST'],
        ['mil_nato', 'Mil (NATO 1/6400 rev)', 'mil', (2 * PI) / 6400, 'MIL'],
        ['point', 'Compass Point (1/32 rev)', 'pt', (2 * PI) / 32, 'NAV']
      ]
    },
    {
      id: 'fuel-consumption', category: 'common', name: 'Fuel Consumption', mode: 'fuel',
      baseUnit: 'm_m3', desc: 'Distance-per-volume (MPG, km/L) and inverse volume-per-distance (L/100km)',
      // Each unit: [id, name, symbol, factorToBase (m/m3 for direct, m3/m for inverse), tag, isInverse]
      units: [
        ['km_l', 'Kilometer / Liter', 'km/L', 1e6, 'SI', false],
        ['l_100km', 'Liter / 100 km', 'L/100km', 1e-8, 'SI', true],
        ['mpg_us', 'Mile / Gallon (US)', 'mpg (US)', MI / GAL_US, 'US', false],
        ['mpg_uk', 'Mile / Gallon (UK)', 'mpg (UK)', MI / GAL_UK, 'IMP', false],
        ['m_l', 'Meter / Liter', 'm/L', 1e3, 'SI', false],
        ['mi_l', 'Mile / Liter', 'mi/L', MI / 1e-3, 'IMP', false],
        ['nmi_l', 'Nautical Mile / Liter', 'nmi/L', NMI / 1e-3, 'NAV', false],
        ['nmi_gal_us', 'Nautical Mile / Gallon (US)', 'nmi/gal', NMI / GAL_US, 'NAV', false],
        ['l_km', 'Liter / Kilometer', 'L/km', 1e-6, 'SI', true],
        ['l_m', 'Liter / Meter', 'L/m', 1e-3, 'SI', true],
        ['gal_100mi_us', 'Gallon (US) / 100 miles', 'gal/100mi (US)', GAL_US / (100 * MI), 'US', true],
        ['gal_100mi_uk', 'Gallon (UK) / 100 miles', 'gal/100mi (UK)', GAL_UK / (100 * MI), 'IMP', true],
        ['km_gal_us', 'Kilometer / Gallon (US)', 'km/gal (US)', 1000 / GAL_US, 'US', false],
        ['km_gal_uk', 'Kilometer / Gallon (UK)', 'km/gal (UK)', 1000 / GAL_UK, 'IMP', false]
      ]
    },
    {
      id: 'numbers', category: 'common', name: 'Numbers', mode: 'numbers',
      baseUnit: 'base10', desc: 'Radix conversion across Binary, Octal, Decimal, Hex, Base-36 & Roman numerals',
      units: [
        ['base10', 'Decimal (Base-10)', 'DEC', 10, 'STD'],
        ['base2', 'Binary (Base-2)', 'BIN', 2, 'DEV'],
        ['base8', 'Octal (Base-8)', 'OCT', 8, 'DEV'],
        ['base16', 'Hexadecimal (Base-16)', 'HEX', 16, 'DEV'],
        ['base3', 'Ternary (Base-3)', 'B3', 3, 'RAD'],
        ['base4', 'Quaternary (Base-4)', 'B4', 4, 'RAD'],
        ['base5', 'Quinary (Base-5)', 'B5', 5, 'RAD'],
        ['base6', 'Senary (Base-6)', 'B6', 6, 'RAD'],
        ['base7', 'Septenary (Base-7)', 'B7', 7, 'RAD'],
        ['base12', 'Duodecimal (Base-12)', 'B12', 12, 'RAD'],
        ['base20', 'Vigesimal (Base-20)', 'B20', 20, 'RAD'],
        ['base32', 'Base-32', 'B32', 32, 'DEV'],
        ['base36', 'Base-36 (Alphanumeric)', 'B36', 36, 'DEV'],
        ['roman', 'Roman Numerals (1–3999)', 'ROM', 'roman', 'HIST'],
        ['sci', 'Scientific Notation', 'SCI', 'sci', 'ENG']
      ]
    },
    {
      id: 'data-storage', category: 'common', name: 'Data Storage', mode: 'linear',
      baseUnit: 'B', desc: 'Digital memory & disk storage across Decimal (SI) & Binary (IEC) units',
      units: [
        ['b', 'Bit', 'b', 0.125, 'BIN'],
        ['nibble', 'Nibble (4 bits)', 'nib', 0.5, 'BIN'],
        ['B', 'Byte', 'B', 1, 'STD'],
        ['KB', 'Kilobyte (10³ B)', 'KB', 1e3, 'SI'],
        ['MB', 'Megabyte (10⁶ B)', 'MB', 1e6, 'SI'],
        ['GB', 'Gigabyte (10⁹ B)', 'GB', 1e9, 'SI'],
        ['TB', 'Terabyte (10¹² B)', 'TB', 1e12, 'SI'],
        ['PB', 'Petabyte (10¹⁵ B)', 'PB', 1e15, 'SI'],
        ['EB', 'Exabyte (10¹⁸ B)', 'EB', 1e18, 'SI'],
        ['KiB', 'Kibibyte (2¹⁰ B)', 'KiB', 1024, 'IEC'],
        ['MiB', 'Mebibyte (2²⁰ B)', 'MiB', Math.pow(1024, 2), 'IEC'],
        ['GiB', 'Gibibyte (2³⁰ B)', 'GiB', Math.pow(1024, 3), 'IEC'],
        ['TiB', 'Tebibyte (2⁴⁰ B)', 'TiB', Math.pow(1024, 4), 'IEC'],
        ['PiB', 'Pebibyte (2⁵⁰ B)', 'PiB', Math.pow(1024, 5), 'IEC'],
        ['EiB', 'Exbibyte (2⁶⁰ B)', 'EiB', Math.pow(1024, 6), 'IEC'],
        ['kb', 'Kilobit (10³ b)', 'kb', 125, 'SI'],
        ['Mb', 'Megabit (10⁶ b)', 'Mb', 125000, 'SI'],
        ['Gb', 'Gigabit (10⁹ b)', 'Gb', 125e6, 'SI'],
        ['word16', 'Word (16-bit)', 'word', 2, 'DEV'],
        ['dword32', 'Double Word (32-bit)', 'dword', 4, 'DEV'],
        ['qword64', 'Quad Word (64-bit)', 'qword', 8, 'DEV'],
        ['cd700', 'CD (700 MB)', 'CD', 7e8, 'MED'],
        ['dvd47', 'DVD (4.7 GB)', 'DVD', 4.7e9, 'MED'],
        ['bd25', 'Blu-ray (25 GB)', 'BD', 25e9, 'MED']
      ]
    },

    // ======================== ENGINEERING CONVERTERS (8) ========================
    {
      id: 'velocity-angular', category: 'engineering', name: 'Velocity - Angular', mode: 'linear',
      baseUnit: 'rad_s', desc: 'Rotational speed in radians, degrees & revolutions per time',
      units: [
        ['rad_s', 'Radian / second', 'rad/s', 1, 'SI'],
        ['rad_min', 'Radian / minute', 'rad/min', 1 / 60, 'SI'],
        ['rad_h', 'Radian / hour', 'rad/h', 1 / 3600, 'SI'],
        ['deg_s', 'Degree / second', '°/s', PI / 180, 'GEO'],
        ['deg_min', 'Degree / minute', '°/min', PI / 10800, 'GEO'],
        ['deg_h', 'Degree / hour', '°/h', PI / 648000, 'GEO'],
        ['rpm', 'Revolution / minute (RPM)', 'rpm', (2 * PI) / 60, 'ENG'],
        ['rps', 'Revolution / second', 'rps', 2 * PI, 'ENG'],
        ['rph', 'Revolution / hour', 'rph', (2 * PI) / 3600, 'ENG'],
        ['rad_d', 'Radian / day', 'rad/d', 1 / 86400, 'AST'],
        ['deg_d', 'Degree / day', '°/d', PI / (180 * 86400), 'AST']
      ]
    },
    {
      id: 'acceleration', category: 'engineering', name: 'Acceleration', mode: 'linear',
      baseUnit: 'm_s2', desc: 'Linear acceleration including standard gravity (g₀) & Gal',
      units: [
        ['m_s2', 'Meter / second²', 'm/s²', 1, 'SI'],
        ['dm_s2', 'Decimeter / second²', 'dm/s²', 0.1, 'SI'],
        ['cm_s2', 'Centimeter / second² (Gal)', 'cm/s²', 1e-2, 'CGS'],
        ['mm_s2', 'Millimeter / second²', 'mm/s²', 1e-3, 'SI'],
        ['km_s2', 'Kilometer / second²', 'km/s²', 1e3, 'SI'],
        ['km_h_s', 'Kilometer / hour·second', 'km/(h·s)', 1000 / 3600, 'AUTO'],
        ['g0', 'Standard Gravity', 'g₀', G0, 'SCI'],
        ['gal', 'Gal (Galileo)', 'Gal', 1e-2, 'GEO'],
        ['mgal', 'Milligal', 'mGal', 1e-5, 'GEO'],
        ['ft_s2', 'Foot / second²', 'ft/s²', FT, 'IMP'],
        ['in_s2', 'Inch / second²', 'in/s²', IN, 'IMP'],
        ['yd_s2', 'Yard / second²', 'yd/s²', YD, 'IMP'],
        ['mi_s2', 'Mile / second²', 'mi/s²', MI, 'IMP'],
        ['mph_s', 'Mile / hour·second', 'mph/s', MI / 3600, 'AUTO'],
        ['kn_s', 'Knot / second', 'kn/s', NMI / 3600, 'NAV']
      ]
    },
    {
      id: 'acceleration-angular', category: 'engineering', name: 'Acceleration - Angular', mode: 'linear',
      baseUnit: 'rad_s2', desc: 'Rate of change of angular velocity',
      units: [
        ['rad_s2', 'Radian / second²', 'rad/s²', 1, 'SI'],
        ['rad_min2', 'Radian / minute²', 'rad/min²', 1 / 3600, 'SI'],
        ['deg_s2', 'Degree / second²', '°/s²', PI / 180, 'GEO'],
        ['rev_s2', 'Revolution / second²', 'rev/s²', 2 * PI, 'ENG'],
        ['rev_min_s', 'RPM / second', 'rpm/s', (2 * PI) / 60, 'ENG'],
        ['rev_min2', 'Revolution / minute²', 'rev/min²', (2 * PI) / 3600, 'ENG']
      ]
    },
    {
      id: 'density', category: 'engineering', name: 'Density', mode: 'linear',
      baseUnit: 'kg_m3', desc: 'Volumetric mass density across materials & fluids',
      units: [
        ['kg_m3', 'Kilogram / cubic meter', 'kg/m³', 1, 'SI'],
        ['g_cm3', 'Gram / cubic centimeter', 'g/cm³', 1e3, 'CGS'],
        ['g_ml', 'Gram / milliliter', 'g/mL', 1e3, 'SI'],
        ['kg_l', 'Kilogram / liter', 'kg/L', 1e3, 'SI'],
        ['g_l', 'Gram / liter', 'g/L', 1, 'SI'],
        ['mg_l', 'Milligram / liter', 'mg/L', 1e-3, 'SCI'],
        ['mg_m3', 'Milligram / cubic meter', 'mg/m³', 1e-6, 'SI'],
        ['t_m3', 'Tonne / cubic meter', 't/m³', 1e3, 'IND'],
        ['lb_ft3', 'Pound / cubic foot', 'lb/ft³', LB / (FT * FT * FT), 'IMP'],
        ['lb_in3', 'Pound / cubic inch', 'lb/in³', LB / (IN * IN * IN), 'IMP'],
        ['lb_yd3', 'Pound / cubic yard', 'lb/yd³', LB / (YD * YD * YD), 'IMP'],
        ['lb_gal_us', 'Pound / gallon (US)', 'lb/gal (US)', LB / GAL_US, 'US'],
        ['lb_gal_uk', 'Pound / gallon (UK)', 'lb/gal (UK)', LB / GAL_UK, 'IMP'],
        ['oz_in3', 'Ounce / cubic inch', 'oz/in³', (LB / 16) / (IN * IN * IN), 'IMP'],
        ['slug_ft3', 'Slug / cubic foot', 'slug/ft³', (LB * G0 / FT) / (FT * FT * FT), 'ENG']
      ]
    },
    {
      id: 'specific-volume', category: 'engineering', name: 'Specific Volume', mode: 'linear',
      baseUnit: 'm3_kg', desc: 'Volume occupied per unit mass (reciprocal of density)',
      units: [
        ['m3_kg', 'Cubic meter / kilogram', 'm³/kg', 1, 'SI'],
        ['cm3_g', 'Cubic centimeter / gram', 'cm³/g', 1e-3, 'CGS'],
        ['l_kg', 'Liter / kilogram', 'L/kg', 1e-3, 'SI'],
        ['l_g', 'Liter / gram', 'L/g', 1, 'SI'],
        ['ft3_lb', 'Cubic foot / pound', 'ft³/lb', (FT * FT * FT) / LB, 'IMP'],
        ['ft3_kg', 'Cubic foot / kilogram', 'ft³/kg', FT * FT * FT, 'ENG'],
        ['in3_lb', 'Cubic inch / pound', 'in³/lb', (IN * IN * IN) / LB, 'IMP'],
        ['gal_us_lb', 'Gallon (US) / pound', 'gal/lb (US)', GAL_US / LB, 'US'],
        ['gal_uk_lb', 'Gallon (UK) / pound', 'gal/lb (UK)', GAL_UK / LB, 'IMP']
      ]
    },
    {
      id: 'moment-of-inertia', category: 'engineering', name: 'Moment of Inertia', mode: 'linear',
      baseUnit: 'kg_m2', desc: 'Rotational mass moment of inertia for rigid bodies',
      units: [
        ['kg_m2', 'Kilogram·square meter', 'kg·m²', 1, 'SI'],
        ['kg_cm2', 'Kilogram·square centimeter', 'kg·cm²', 1e-4, 'SI'],
        ['kg_mm2', 'Kilogram·square millimeter', 'kg·mm²', 1e-6, 'SI'],
        ['g_cm2', 'Gram·square centimeter', 'g·cm²', 1e-7, 'CGS'],
        ['g_mm2', 'Gram·square millimeter', 'g·mm²', 1e-9, 'SI'],
        ['kgf_m_s2', 'Kilogram-force·m·s²', 'kgf·m·s²', G0, 'ENG'],
        ['lb_ft2', 'Pound·square foot', 'lb·ft²', LB * FT * FT, 'IMP'],
        ['lb_in2', 'Pound·square inch', 'lb·in²', LB * IN * IN, 'IMP'],
        ['oz_in2', 'Ounce·square inch', 'oz·in²', (LB / 16) * IN * IN, 'IMP'],
        ['slug_ft2', 'Slug·square foot', 'slug·ft²', (LB * G0 / FT) * FT * FT, 'ENG'],
        ['lbf_ft_s2', 'Pound-force·ft·s²', 'lbf·ft·s²', LBF * FT, 'ENG'],
        ['lbf_in_s2', 'Pound-force·in·s²', 'lbf·in·s²', LBF * IN, 'ENG']
      ]
    },
    {
      id: 'moment-of-force', category: 'engineering', name: 'Moment of Force', mode: 'linear',
      baseUnit: 'Nm', desc: 'Bending moments & static force-arm couples',
      units: [
        ['Nm', 'Newton·meter', 'N·m', 1, 'SI'],
        ['kNm', 'Kilonewton·meter', 'kN·m', 1e3, 'SI'],
        ['mNm', 'Millinewton·meter', 'mN·m', 1e-3, 'SI'],
        ['uNm', 'Micronewton·meter', 'µN·m', 1e-6, 'SI'],
        ['Ncm', 'Newton·centimeter', 'N·cm', 1e-2, 'SI'],
        ['Nmm', 'Newton·millimeter', 'N·mm', 1e-3, 'SI'],
        ['dyn_cm', 'Dyne·centimeter', 'dyn·cm', 1e-7, 'CGS'],
        ['kgf_m', 'Kilogram-force·meter', 'kgf·m', G0, 'ENG'],
        ['kgf_cm', 'Kilogram-force·centimeter', 'kgf·cm', G0 * 1e-2, 'ENG'],
        ['gf_cm', 'Gram-force·centimeter', 'gf·cm', G0 * 1e-5, 'ENG'],
        ['lbf_ft', 'Pound-force·foot', 'lbf·ft', LBF * FT, 'IMP'],
        ['lbf_in', 'Pound-force·inch', 'lbf·in', LBF * IN, 'IMP'],
        ['ozf_in', 'Ounce-force·inch', 'ozf·in', (LBF / 16) * IN, 'IMP'],
        ['pdl_ft', 'Poundal·foot', 'pdl·ft', LB * FT * FT, 'IMP'],
        ['tonf_ft_us', 'Short Ton-force·foot', 'tonf·ft', 2000 * LBF * FT, 'US']
      ]
    },
    {
      id: 'torque', category: 'engineering', name: 'Torque', mode: 'linear',
      baseUnit: 'Nm', desc: 'Shaft & fastener rotational torque across automotive & aerospace scales',
      units: [
        ['Nm', 'Newton-meter', 'N·m', 1, 'SI'],
        ['kNm', 'Kilonewton-meter', 'kN·m', 1e3, 'SI'],
        ['Ncm', 'Newton-centimeter', 'N·cm', 1e-2, 'SI'],
        ['Nmm', 'Newton-millimeter', 'N·mm', 1e-3, 'SI'],
        ['mNm', 'Millinewton-meter', 'mN·m', 1e-3, 'SI'],
        ['ft_lbf', 'Foot-pound force', 'ft·lbf', LBF * FT, 'IMP'],
        ['in_lbf', 'Inch-pound force', 'in·lbf', LBF * IN, 'IMP'],
        ['in_ozf', 'Inch-ounce force', 'in·ozf', (LBF / 16) * IN, 'IMP'],
        ['ft_ozf', 'Foot-ounce force', 'ft·ozf', (LBF / 16) * FT, 'IMP'],
        ['kgf_m', 'Kilogram-force meter', 'kgf·m', G0, 'ENG'],
        ['kgf_cm', 'Kilogram-force centimeter', 'kgf·cm', G0 * 1e-2, 'ENG'],
        ['kgf_mm', 'Kilogram-force millimeter', 'kgf·mm', G0 * 1e-3, 'ENG'],
        ['gf_cm', 'Gram-force centimeter', 'gf·cm', G0 * 1e-5, 'ENG'],
        ['dyn_m', 'Dyne-meter', 'dyn·m', 1e-5, 'CGS'],
        ['dyn_cm', 'Dyne-centimeter', 'dyn·cm', 1e-7, 'CGS']
      ]
    },

    // ======================== HEAT CONVERTERS (10) ========================
    {
      id: 'fuel-efficiency-mass', category: 'heat', name: 'Fuel Efficiency - Mass', mode: 'linear',
      baseUnit: 'J_kg', desc: 'Specific energy / calorific heating value per unit mass',
      units: [
        ['J_kg', 'Joule / kilogram', 'J/kg', 1, 'SI'],
        ['kJ_kg', 'Kilojoule / kilogram', 'kJ/kg', 1e3, 'SI'],
        ['MJ_kg', 'Megajoule / kilogram', 'MJ/kg', 1e6, 'SI'],
        ['cal_g', 'Calorie (IT) / gram', 'cal/g', 1000 * CAL_IT, 'SCI'],
        ['cal_th_g', 'Calorie (th) / gram', 'cal(th)/g', 1000 * CAL_TH, 'SCI'],
        ['kcal_kg', 'Kilocalorie (IT) / kilogram', 'kcal/kg', 1000 * CAL_IT, 'ENG'],
        ['btu_lb', 'BTU (IT) / pound', 'BTU/lb', BTU_IT / LB, 'IMP'],
        ['kWh_kg', 'Kilowatt-hour / kilogram', 'kWh/kg', 3.6e6, 'ELC'],
        ['hp_h_lb', 'Horsepower-hour / pound', 'hp·h/lb', (745.6998715822702 * 3600) / LB, 'IMP']
      ]
    },
    {
      id: 'fuel-efficiency-volume', category: 'heat', name: 'Fuel Efficiency - Volume', mode: 'linear',
      baseUnit: 'J_m3', desc: 'Volumetric heating value / energy density per unit volume',
      units: [
        ['J_m3', 'Joule / cubic meter', 'J/m³', 1, 'SI'],
        ['kJ_m3', 'Kilojoule / cubic meter', 'kJ/m³', 1e3, 'SI'],
        ['MJ_m3', 'Megajoule / cubic meter', 'MJ/m³', 1e6, 'SI'],
        ['MJ_l', 'Megajoule / liter', 'MJ/L', 1e9, 'SI'],
        ['kJ_l', 'Kilojoule / liter', 'kJ/L', 1e6, 'SI'],
        ['J_l', 'Joule / liter', 'J/L', 1e3, 'SI'],
        ['cal_cm3', 'Calorie (IT) / cm³', 'cal/cm³', CAL_IT * 1e6, 'SCI'],
        ['kcal_m3', 'Kilocalorie (IT) / m³', 'kcal/m³', 1000 * CAL_IT, 'ENG'],
        ['btu_ft3', 'BTU (IT) / cubic foot', 'BTU/ft³', BTU_IT / (FT * FT * FT), 'IMP'],
        ['btu_gal_us', 'BTU (IT) / gallon (US)', 'BTU/gal (US)', BTU_IT / GAL_US, 'US'],
        ['btu_gal_uk', 'BTU (IT) / gallon (UK)', 'BTU/gal (UK)', BTU_IT / GAL_UK, 'IMP'],
        ['thm_gal_us', 'Therm / gallon (US)', 'thm/gal', 105480400 / GAL_US, 'US'],
        ['kWh_l', 'Kilowatt-hour / liter', 'kWh/L', 3.6e9, 'ELC']
      ]
    },
    {
      id: 'temperature-interval', category: 'heat', name: 'Temperature Interval', mode: 'linear',
      baseUnit: 'K', desc: 'Temperature differences (ΔT) where scale offsets cancel',
      units: [
        ['K', 'Kelvin (ΔK)', 'ΔK', 1, 'SI'],
        ['C', 'Degree Celsius (Δ°C)', 'Δ°C', 1, 'SI'],
        ['F', 'Degree Fahrenheit (Δ°F)', 'Δ°F', 5 / 9, 'IMP'],
        ['R', 'Degree Rankine (Δ°R)', 'Δ°R', 5 / 9, 'ENG'],
        ['Re', 'Degree Réaumur (Δ°Ré)', 'Δ°Ré', 1.25, 'HIST']
      ]
    },
    {
      id: 'thermal-expansion', category: 'heat', name: 'Thermal Expansion', mode: 'linear',
      baseUnit: 'per_K', desc: 'Linear & volumetric thermal expansion coefficients',
      units: [
        ['per_K', 'Length / (length·Kelvin)', '1/K', 1, 'SI'],
        ['per_C', 'Length / (length·°C)', '1/°C', 1, 'SI'],
        ['ppm_K', 'Parts per million / Kelvin', 'ppm/K', 1e-6, 'ENG'],
        ['ppm_C', 'Parts per million / °C', 'ppm/°C', 1e-6, 'ENG'],
        ['per_F', 'Length / (length·°F)', '1/°F', 9 / 5, 'IMP'],
        ['per_R', 'Length / (length·°R)', '1/°R', 9 / 5, 'ENG'],
        ['ppm_F', 'Parts per million / °F', 'ppm/°F', 1.8e-6, 'IMP'],
        ['per_Re', 'Length / (length·°Ré)', '1/°Ré', 0.8, 'HIST']
      ]
    },
    {
      id: 'thermal-resistance', category: 'heat', name: 'Thermal Resistance', mode: 'linear',
      baseUnit: 'K_W', desc: 'Opposition to heat flow (heatsinks, packages & barriers)',
      units: [
        ['K_W', 'Kelvin / watt', 'K/W', 1, 'SI'],
        ['C_W', 'Degree Celsius / watt', '°C/W', 1, 'SI'],
        ['F_h_btu', '°F·hour / BTU (IT)', '°F·h/BTU', (5 / 9) * 3600 / BTU_IT, 'IMP'],
        ['F_s_btu', '°F·second / BTU (IT)', '°F·s/BTU', (5 / 9) / BTU_IT, 'IMP'],
        ['C_h_kcal', '°C·hour / kilocalorie', '°C·h/kcal', 3600 / (1000 * CAL_IT), 'ENG']
      ]
    },
    {
      id: 'thermal-conductivity', category: 'heat', name: 'Thermal Conductivity', mode: 'linear',
      baseUnit: 'W_mK', desc: 'Material ability to conduct heat (k-value)',
      units: [
        ['W_mK', 'Watt / (meter·K)', 'W/(m·K)', 1, 'SI'],
        ['W_cmC', 'Watt / (cm·°C)', 'W/(cm·°C)', 100, 'SI'],
        ['kW_mK', 'Kilowatt / (meter·K)', 'kW/(m·K)', 1e3, 'SI'],
        ['cal_s_cmC', 'Calorie (IT) / (s·cm·°C)', 'cal/(s·cm·°C)', 100 * CAL_IT, 'CGS'],
        ['kcal_h_mC', 'Kilocalorie (IT) / (h·m·°C)', 'kcal/(h·m·°C)', (1000 * CAL_IT) / 3600, 'ENG'],
        ['btu_h_ftF', 'BTU (IT) / (h·ft·°F)', 'BTU/(h·ft·°F)', BTU_IT / (3600 * FT * (5 / 9)), 'IMP'],
        ['btu_in_h_ft2F', 'BTU (IT)·in / (h·ft²·°F)', 'BTU·in/(h·ft²·°F)', (BTU_IT * IN) / (3600 * FT * FT * (5 / 9)), 'IMP'],
        ['btu_s_ftF', 'BTU (IT) / (s·ft·°F)', 'BTU/(s·ft·°F)', BTU_IT / (FT * (5 / 9)), 'IMP']
      ]
    },
    {
      id: 'specific-heat-capacity', category: 'heat', name: 'Specific Heat Capacity', mode: 'linear',
      baseUnit: 'J_kgK', desc: 'Heat energy required per unit mass per degree temperature rise',
      units: [
        ['J_kgK', 'Joule / (kilogram·K)', 'J/(kg·K)', 1, 'SI'],
        ['kJ_kgK', 'Kilojoule / (kilogram·K)', 'kJ/(kg·K)', 1e3, 'SI'],
        ['J_gC', 'Joule / (gram·°C)', 'J/(g·°C)', 1e3, 'SI'],
        ['cal_gC', 'Calorie (IT) / (g·°C)', 'cal/(g·°C)', 1000 * CAL_IT, 'SCI'],
        ['cal_th_gC', 'Calorie (th) / (g·°C)', 'cal(th)/(g·°C)', 1000 * CAL_TH, 'SCI'],
        ['kcal_kgC', 'Kilocalorie (IT) / (kg·°C)', 'kcal/(kg·°C)', 1000 * CAL_IT, 'ENG'],
        ['btu_lbF', 'BTU (IT) / (lb·°F)', 'BTU/(lb·°F)', BTU_IT / (LB * (5 / 9)), 'IMP'],
        ['btu_lbR', 'BTU (IT) / (lb·°R)', 'BTU/(lb·°R)', BTU_IT / (LB * (5 / 9)), 'IMP'],
        ['ft_lbf_lbF', 'Foot-pound / (lb·°F)', 'ft·lbf/(lb·°F)', (FT * LBF) / (LB * (5 / 9)), 'IMP']
      ]
    },
    {
      id: 'heat-density', category: 'heat', name: 'Heat Density', mode: 'linear',
      baseUnit: 'J_m2', desc: 'Thermal energy per unit surface area (fluence)',
      units: [
        ['J_m2', 'Joule / square meter', 'J/m²', 1, 'SI'],
        ['kJ_m2', 'Kilojoule / square meter', 'kJ/m²', 1e3, 'SI'],
        ['MJ_m2', 'Megajoule / square meter', 'MJ/m²', 1e6, 'SI'],
        ['cal_cm2', 'Calorie (th) / cm² (Langley)', 'cal/cm²', CAL_TH * 1e4, 'SCI'],
        ['kcal_m2', 'Kilocalorie (IT) / m²', 'kcal/m²', 1000 * CAL_IT, 'ENG'],
        ['btu_ft2', 'BTU (IT) / square foot', 'BTU/ft²', BTU_IT / (FT * FT), 'IMP'],
        ['btu_in2', 'BTU (IT) / square inch', 'BTU/in²', BTU_IT / (IN * IN), 'IMP'],
        ['Wh_m2', 'Watt-hour / square meter', 'Wh/m²', 3600, 'ELC'],
        ['kWh_m2', 'Kilowatt-hour / square meter', 'kWh/m²', 3.6e6, 'ELC']
      ]
    },
    {
      id: 'heat-flux-density', category: 'heat', name: 'Heat Flux Density', mode: 'linear',
      baseUnit: 'W_m2', desc: 'Rate of heat transfer per unit area (irradiance / flux)',
      units: [
        ['W_m2', 'Watt / square meter', 'W/m²', 1, 'SI'],
        ['kW_m2', 'Kilowatt / square meter', 'kW/m²', 1e3, 'SI'],
        ['W_cm2', 'Watt / square centimeter', 'W/cm²', 1e4, 'SI'],
        ['W_in2', 'Watt / square inch', 'W/in²', 1 / (IN * IN), 'IMP'],
        ['cal_s_cm2', 'Calorie (th) / (s·cm²)', 'cal/(s·cm²)', CAL_TH * 1e4, 'CGS'],
        ['cal_min_cm2', 'Calorie (th) / (min·cm²)', 'cal/(min·cm²)', (CAL_TH * 1e4) / 60, 'SCI'],
        ['kcal_h_m2', 'Kilocalorie (IT) / (h·m²)', 'kcal/(h·m²)', (1000 * CAL_IT) / 3600, 'ENG'],
        ['btu_h_ft2', 'BTU (IT) / (h·ft²)', 'BTU/(h·ft²)', BTU_IT / (3600 * FT * FT), 'IMP'],
        ['btu_s_ft2', 'BTU (IT) / (s·ft²)', 'BTU/(s·ft²)', BTU_IT / (FT * FT), 'IMP'],
        ['hp_ft2', 'Horsepower / square foot', 'hp/ft²', 745.6998715822702 / (FT * FT), 'IMP']
      ]
    },
    {
      id: 'heat-transfer-coefficient', category: 'heat', name: 'Heat Transfer Coefficient', mode: 'linear',
      baseUnit: 'W_m2K', desc: 'Convective & overall heat transfer coefficient (U-value / h-value)',
      units: [
        ['W_m2K', 'Watt / (m²·K)', 'W/(m²·K)', 1, 'SI'],
        ['W_m2C', 'Watt / (m²·°C)', 'W/(m²·°C)', 1, 'SI'],
        ['kW_m2K', 'Kilowatt / (m²·K)', 'kW/(m²·K)', 1e3, 'SI'],
        ['cal_s_cm2C', 'Calorie (IT) / (s·cm²·°C)', 'cal/(s·cm²·°C)', CAL_IT * 1e4, 'CGS'],
        ['kcal_h_m2C', 'Kilocalorie (IT) / (h·m²·°C)', 'kcal/(h·m²·°C)', (1000 * CAL_IT) / 3600, 'ENG'],
        ['btu_h_ft2F', 'BTU (IT) / (h·ft²·°F)', 'BTU/(h·ft²·°F)', BTU_IT / (3600 * FT * FT * (5 / 9)), 'IMP'],
        ['btu_s_ft2F', 'BTU (IT) / (s·ft²·°F)', 'BTU/(s·ft²·°F)', BTU_IT / (FT * FT * (5 / 9)), 'IMP'],
        ['chu_h_ft2C', 'CHU / (h·ft²·°C)', 'CHU/(h·ft²·°C)', (1899.100534716) / (3600 * FT * FT), 'ENG']
      ]
    }
  ];

  const api = { CATEGORIES, CONVERTERS_PART1 };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.UnitedDataCommon = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
