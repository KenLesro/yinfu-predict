# Shenji Bingzhan — Study Edition 7.0

This additive release turns the user's V6.1 single-file Yinfu prototype into a locally runnable web application and an iOS source project. Existing repository-root files are preserved. It is **not a signed or App Store-approved iOS release**, and its divination rules have not been validated against a critical edition or for predictive accuracy.

Open `dist/index.html` with all adjacent assets present. The calendar dependency is bundled locally; no account, backend, CDN or API key is needed. For a PWA installation, serve the complete `dist/` directory over HTTPS and wait for the offline-ready message. Relative URLs support subdirectory hosting.

```sh
cd mobile-v7
npm run build
npm test
```

These commands require Node.js 22+ but do not require npm dependencies. To maintain the native wrapper:

```sh
npm ci
npm run ios:sync
npm run ios:open
```

The generated `ios/App/App.xcodeproj` uses Capacitor 8.5.1 and Swift Package Manager. Xcode compilation, signing, physical-device validation and distribution remain outstanding.

The engine preserves V6.1's month-branch formula and midnight day boundary. Dates are explicitly interpreted as fixed UTC+08:00 civil time, independent of the device timezone. Solar-time corrections and historical DST are not implemented. The application retains the four original modules and exposes its assumptions. It separates modern interpretive prompts from unverified classical quotations and labels the available twelve observation entries accurately.

Ten automated test groups cover invalid input, all 25 five-element pairs, timezone consistency, day/hour/solar-term boundaries, 576 legacy-mapping combinations, missing dependencies and service-worker caching. These are software regression tests, not evidence of divination efficacy or browser/native QA.

Read `docs/AUDIT.md`, `docs/RULES.md` and `docs/IOS_RELEASE.md` for provenance and remaining work. The user's original code is not relicensed. Bundled lunar-javascript 1.6.12 retains its MIT license; Capacitor and its dependencies retain their respective package licenses.
