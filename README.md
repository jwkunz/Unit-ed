# Unit-ed

Unit-ed is a sleek, burnt-orange and dark-grey engineering-style unit converter paired as a self-contained single-file web app and an offline Android application.

It implements all **79 converters across 9 measurement domains** modeled on [unitconverters.net](https://www.unitconverters.net/) inside a guided 3-step conversion wizard:

1. **Select Measurement Type** — Browse by category or search by converter/unit symbol across all 79 families.
2. **Enter Original Value** — Enter your value, pick the source unit (or quick preset), and validate input.
3. **View All Output Units** — Inspect the input converted simultaneously into every unit in that family, filter results, adjust significant figures, or tap any card to copy.

## Converter Coverage (79 Families)

- **Common (18):** Length, Weight & Mass, Volume, Temperature, Area, Pressure, Energy, Volume - Dry, Currency (offline reference rates + optional live sync), Case Converter, Power, Force, Time, Speed, Angle, Fuel Consumption, Numbers (Base 2–36 & Roman), Data Storage.
- **Engineering (8):** Velocity - Angular, Acceleration, Acceleration - Angular, Density, Specific Volume, Moment of Inertia, Moment of Force, Torque.
- **Heat (10):** Fuel Efficiency - Mass, Fuel Efficiency - Volume, Temperature Interval, Thermal Expansion, Thermal Resistance, Thermal Conductivity, Specific Heat Capacity, Heat Density, Heat Flux Density, Heat Transfer Coefficient.
- **Fluids (10):** Flow, Flow - Mass, Flow - Molar, Mass Flux Density, Concentration - Molar, Concentration - Solution, Viscosity - Dynamic, Viscosity - Kinematic, Surface Tension, Permeability.
- **Light (5):** Luminance, Luminous Intensity, Illumination, Digital Image Resolution, Frequency Wavelength.
- **Electricity (15):** Charge, Linear/Surface/Volume Charge Density, Current, Linear/Surface Current Density, Electric Field Strength, Electric Potential, Electric Resistance, Electric Resistivity, Electric Conductance, Electric Conductivity, Electrostatic Capacitance, Inductance.
- **Magnetism (4):** Magnetomotive Force, Magnetic Field Strength, Magnetic Flux, Magnetic Flux Density.
- **Radiology (4):** Radiation, Radiation - Activity, Radiation - Exposure, Radiation - Absorbed Dose.
- **Other (5):** Prefixes, Data Transfer, Sound, Typography, Volume - Lumber.

## Project Organization

```text
Unit-ed/
├── web/                  # Modular web app source (HTML, CSS, engine, 4 data modules)
├── android/              # Android WebView app pairing (bundles packaged single-file web app)
├── tests/                # Node.js automated test suite covering all 79 converters
├── package.sh            # Builds dist/unit_ed_single_file.html
├── VERSION               # Single source of truth for app version
├── .github/workflows/    # Tag-based GitHub release workflow (HTML + Android APK)
└── LICENSE
```

## Usage

### Web Application

Use the hosted web app directly on GitHub Pages: [https://jwkunz.github.io/Unit-ed/](https://jwkunz.github.io/Unit-ed/)

Or run locally:

1. Open `web/index.html` directly in your browser, or build the portable single-file bundle:
   ```bash
   ./package.sh
   ```
2. Open `dist/unit_ed_single_file.html` in any browser (works completely offline).
3. Follow the 3-step wizard: select a measurement type, enter your source value and unit, then view/copy all converted values at once.

### Android Application

See [android/README.md](android/README.md) for full details. Quick build (requires JDK 17 and Android SDK):

```bash
./android/gradlew -p android :app:assembleDebug
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

The Gradle build automatically runs `./package.sh` and bundles `dist/unit_ed_single_file.html` as the offline WebView asset.

## Tests

Run the conversion engine verification suite with Node.js (v20+):

```bash
node --test tests/engine.test.mjs
```

## Storage

- Recent converter shortcuts and optional synced FX rates are persisted locally via `localStorage`.
- All 79 converters work 100% offline with zero external runtime dependencies.

## Releases

Pushing a version tag matching `v*` on `main` (matching `VERSION`) triggers `.github/workflows/release.yml`, which:

1. Verifies the tag commit is on `main` and matches `VERSION`.
2. Runs `node --test tests/engine.test.mjs`.
3. Builds `dist/unit_ed_v<version>_single_file.html` via `./package.sh`.
4. Builds and signs `dist/unit_ed_v<version>_release.apk` via `./android/gradlew -p android :app:assembleRelease` using GitHub Actions signing secrets (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`).
5. Publishes both versioned artifacts to the GitHub Release.

## License

MIT (see [LICENSE](LICENSE)).
