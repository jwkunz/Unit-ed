# Unit-ed

![Unit-ed logo](web/Unit_ed.svg)

Unit-ed converts values across all 79 measurement families from [unitconverters.net](https://www.unitconverters.net/), styled in burnt orange and dark grey with an engineering-tech wizard interface. It runs entirely on your device, works offline, and is available as a web app and as an Android app that wraps it.

## Get it

| Where | What |
|-------|------|
| **[jwkunz.github.io/Unit-ed](https://jwkunz.github.io/Unit-ed/)** | The web app, always the latest `main` (deployed by GitHub Pages) |
| **[Releases](https://github.com/jwkunz/Unit-ed/releases)** | `unit_ed_vX.Y.Z_single_file.html`, a single self-contained file you can save and open locally, and `unit_ed_vX.Y.Z_release.apk`, the signed Android app |

## Features

- Guided 3-step conversion wizard: pick a measurement family, enter your value and source unit, and view every unit in the family converted simultaneously
- Complete coverage of 79 converters across 9 domains (Common, Engineering, Heat, Fluids, Light, Electricity, Magnetism, Radiology, and Other)
- Instant search across converter names, descriptions, and unit symbols (e.g., `psi`, `Nm`, `MHz`, `GiB`)
- Handles linear units, affine temperature scales (8 scales), direct and inverse fuel consumption (`mpg`, `km/L`, `L/100km`), frequency–wavelength (`λ = c/f`), multi-base numbers (Base 2–36, Roman, scientific), text case transforms (17 styles), and currency (built-in offline reference rates plus optional live FX sync)
- Adjustable significant figures (`4` to `12`), result filtering, tap-to-copy per unit card, and Copy All (TSV)
- Scientific notation accepted (`2.5e-3`) alongside quick-entry presets
- Recent converter shortcuts and optional synced FX rates are remembered locally on the device

## Usage

1. Open the web app (or the downloaded HTML file, or the Android app).
2. **Step 01 — Measurement Type:** browse by category, use Quick Launch recents, or search by family name or unit symbol and tap a converter.
3. **Step 02 — Input Value:** enter the original value (or tap a preset) and select its source unit, then tap **Convert to All Units**.
4. **Step 03 — All Conversions:** inspect every unit in the family at once, filter the output list, change significant figures, or tap any card to copy its value.

On Android, the hardware/gesture Back button steps cleanly backward through the wizard (`Step 3 → Step 2 → Step 1 → Exit`).

## Converter coverage

| Domain | Count | Converters |
|--------|-------|------------|
| Common | 18 | Length, Weight & Mass, Volume, Temperature, Area, Pressure, Energy, Volume - Dry, Currency, Case Converter, Power, Force, Time, Speed, Angle, Fuel Consumption, Numbers, Data Storage |
| Engineering | 8 | Velocity - Angular, Acceleration, Acceleration - Angular, Density, Specific Volume, Moment of Inertia, Moment of Force, Torque |
| Heat | 10 | Fuel Efficiency - Mass, Fuel Efficiency - Volume, Temperature Interval, Thermal Expansion, Thermal Resistance, Thermal Conductivity, Specific Heat Capacity, Heat Density, Heat Flux Density, Heat Transfer Coefficient |
| Fluids | 10 | Flow, Flow - Mass, Flow - Molar, Mass Flux Density, Concentration - Molar, Concentration - Solution, Viscosity - Dynamic, Viscosity - Kinematic, Surface Tension, Permeability |
| Light | 5 | Luminance, Luminous Intensity, Illumination, Digital Image Resolution, Frequency Wavelength |
| Electricity | 15 | Charge, Linear/Surface/Volume Charge Density, Current, Linear/Surface Current Density, Electric Field Strength, Electric Potential, Electric Resistance, Electric Resistivity, Electric Conductance, Electric Conductivity, Electrostatic Capacitance, Inductance |
| Magnetism | 4 | Magnetomotive Force, Magnetic Field Strength, Magnetic Flux, Magnetic Flux Density |
| Radiology | 4 | Radiation, Radiation - Activity, Radiation - Exposure, Radiation - Absorbed Dose |
| Other | 5 | Prefixes, Data Transfer, Sound, Typography, Volume - Lumber |

## Repository layout

```
VERSION                    the one place the project version lives
web/                       the web app (edit here)
  index.html                 wizard shell
  styles.css                 burnt-orange & dark-grey engineering theme
  app.js                     3-step wizard controller
  engine.js                  conversion math & formatting engine
  data-*.js                  all 79 converter definitions across 9 domains
  Unit_ed.svg                logo
package.sh                 inlines CSS and JS into dist/unit_ed_single_file.html
tests/engine.test.mjs      automated unit tests covering all 79 converters
android/                   Gradle project: a WebView app that bundles the web build
.github/workflows/         release.yml (checks, builds, releases) and pages.yml (site deploy)
```

The web app is edited in exactly one place, `web/`. Both the GitHub Pages site and the Android app are built from it, so a push to `main` updates the site, and the next APK build picks up the same code.

## How it fits together

1. `./package.sh` inlines all CSS and JavaScript from `web/` into `dist/unit_ed_single_file.html` (git-ignored) and verifies no external asset references remain.
2. That file is:
   - copied to the site as `index.html` by `pages.yml`,
   - bundled by Gradle into the Android app as `assets/index.html`, which `MainActivity` loads in a WebView,
   - attached to each GitHub release alongside the signed Android APK.

## Building locally

**Web.** Needs only `bash` and `python3`. The unit tests need Node.js (v20+).

```bash
node --test tests/engine.test.mjs
./package.sh                        # builds dist/unit_ed_single_file.html; open it in a browser
```

**Android.** Needs JDK 17 and the Android SDK (API 35).

```bash
cd android
./gradlew :app:assembleDebug        # runs ../package.sh first, then builds the APK
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

Pass `-PskipWebBuild` to reuse an existing `dist/unit_ed_single_file.html`. Debug builds enable WebView remote debugging from `chrome://inspect`. To build a signed release APK locally, set `ANDROID_KEYSTORE_PATH`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, and `ANDROID_KEY_PASSWORD` and run `./gradlew :app:assembleRelease` (without them, `assembleRelease` produces an unsigned APK).

## Continuous integration

- **`release.yml`** runs on pushes to `main`, `v*` tags, and pull requests: runs the conversion engine tests, builds the single HTML file, and builds and signs the Android release APK.
- **On a `v*` tag** it verifies the tag points to `main` and matches `VERSION`, verifies the APK signature with `apksigner`, and publishes a GitHub release containing `unit_ed_vX.Y.Z_single_file.html` and `unit_ed_vX.Y.Z_release.apk`.
- **`pages.yml`** tests and builds the single HTML file and deploys it to GitHub Pages on every push to `main`.

Release signing in CI uses these repository secrets: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, and `ANDROID_KEY_PASSWORD`.

## Versioning and releasing

Update `VERSION`, commit, and push a matching tag:

```bash
echo 1.1.0 > VERSION
git commit -am "Bump version to 1.1.0"
git push origin main
git tag -a v1.1.0 -m "Release v1.1.0" && git push origin v1.1.0
```

CI refuses to release if the tag doesn't point to `main` or doesn't match `VERSION`. The Android `versionName` and `versionCode` (`major*10000 + minor*100 + patch`) are derived directly from `VERSION`.

## License

MIT. See [LICENSE](LICENSE).
