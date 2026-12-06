# Unit-ed for Android

Offline Android WebView wrapper bundling the self-contained Unit-ed single-file web app.

## Features

- Bundles `dist/unit_ed_single_file.html` directly into APK assets during Gradle `preBuild`.
- Native Android hardware/gesture Back button integrates with the 3-step wizard (`Step 3 -> Step 2 -> Step 1 -> Exit`).
- Native `AndroidClipboard` JavaScript bridge for instant tap-to-copy on result cards.
- Edge-to-edge dark system bars matching the `#0c0e11` / burnt-orange theme.
- Works completely offline; `INTERNET` permission is used only when the user manually taps **Sync Live Rates** in the Currency converter.

## Build & Install

Requires JDK 17 and Android SDK (API 35):

```bash
./gradlew :app:assembleDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

Pass `-PskipWebBuild` to reuse an existing `../dist/unit_ed_single_file.html` without re-running `../package.sh`.
