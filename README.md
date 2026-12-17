# ENC Travel 🌅

[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Capacitor](https://img.shields.io/badge/Capacitor-7-119EFF?logo=capacitor&logoColor=white)](https://capacitorjs.com/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
![CI](https://github.com/Fararouille/enc-travel-app/actions/workflows/ci.yml/badge.svg)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

Native **iOS / Android** shell for the ENC Travel website — a French travel
agency specialising in Egypt (est. 1985, Cairo). A Capacitor 7 + Vite +
TypeScript app with a native tab bar, offline favourites, and a
full store-submission kit.

## ✨ What's inside

| | |
|---|---|
| 📱 **Native shell** | Capacitor 7 wrapping a Vite/TS web app — one codebase, both stores |
| 🗂 **Four tabs** | `Accueil` (home), `Voyages` (trips), `Favoris` (offline favourites), `Contact` |
| 🎨 **Design system** | "Nile at dusk" — navy `#0B1F3A` / gold `#C9A227` / sand `#F6F1E7`, fully documented in [DESIGN.md](DESIGN.md) |
| 🤖 **Android project** | [`android/`](android/) — Gradle project, `assembleRelease` ready |
| 🍎 **iOS project** | [`ios/`](ios/) — Xcode project with splash/storyboard assets |
| 📄 **Store kit** | [App Store listing copy](docs/APP_STORE_LISTING.md), [submission checklist](docs/SUBMISSION.md), [review-risk audit](docs/REVIEW_RISK.md) |
| 🧰 **Scripts** | Screenshot capture, LAN APK installer, spinner verifier |

## 🚀 Quick start

```bash
npm install          # one-time
npm run dev          # web dev server with hot reload

npm run sync:android # build web app + sync into android/
npm run build:android # release APK (needs Android SDK)

npm run sync:ios     # build + sync into ios/
npm run doctor       # Capacitor environment check
npm test             # run the Vitest unit test suite (CI runs it too)
```

## 🧪 Testing

```bash
npm test             # vitest run — unit tests for router, favorites,
                     # platform utils, tab metadata and external links
```

Tests live in `src/**/__tests__/` and run in Node with the Capacitor
plugins mocked — no device, browser or network needed. Every push and pull
request is verified by GitHub Actions (type-check → build → tests):

![CI](https://github.com/Fararouille/enc-travel-app/actions/workflows/ci.yml/badge.svg)

## 📁 Structure

```
src/            TypeScript app — screens (Accueil/Voyages/Favoris/Contact),
                UI components (Header, TabBar, icons), favorites + platform utils
assets/         Static assets bundled by Vite
android/        Capacitor Android project (Gradle)
ios/            Capacitor iOS project (Xcode)
docs/           Store listing, submission guide, review-risk audit
scripts/        Dev tooling (screenshots, APK server, QA checks)
DESIGN.md       The full design system (palette, type, motion, copy rules)
```

## 🔐 Release signing

Signing material is **intentionally not in this repository** (`keystore/`,
`android/keystore.properties`, `*.jks` are gitignored). To build a release:

1. Create your own keystore: `keytool -genkey -v -keystore release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias enc`
2. Fill in `android/keystore.properties` (`storeFile`, `storePassword`, `keyAlias`, `keyPassword`)
3. `npm run build:android`

## License

[MIT](LICENSE) © Youssef Elgharib
