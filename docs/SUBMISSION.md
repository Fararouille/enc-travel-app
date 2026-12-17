# ENC Travel: Store Submission Guide

Pipeline for shipping this Capacitor 7 app to **Google Play** and the **Apple App Store**.

Repo facts this guide is built from:

| Fact | Value |
|---|---|
| appId / bundle id | `fr.enc.travel` (`capacitor.config.ts`, `android/app/build.gradle`, `ios/.../project.pbxproj`) |
| App name | `ENC Travel` |
| Version | `1.0` / `versionCode 1` (Android), `MARKETING_VERSION 1.0`, `CURRENT_PROJECT_VERSION 1` (iOS) |
| Stack | Capacitor 7, Vite 6, TypeScript 5.7 |
| Web output | `dist/` (`webDir: 'dist'`) |
| Android SDK | minSdk 23, compile/target 35 |
| Dev machine | Windows. **iOS builds REQUIRE a Mac with Xcode.** |
| Secrets | `.gitignore` already blocks `*.jks`, `*.keystore`, `*.p12`, `*.mobileprovision`, `google-services.json`, `GoogleService-Info.plist` |

---

## 0. CRITICAL decisions to make FIRST

Do these before creating any store listing. Reversing them later means rebuilding both store presences from scratch.

### 0.1 App ID ownership (BLOCKER)

`fr.enc.travel` is reverse-DNS under a French TLD. Two separate requirements get confused here:

1. **Registering the identifier:** Apple lets you register any unique App ID, but an ID under `fr.` implies you control the domain `enc-travel.fr`. Google does not care. If you do not own that domain, or if the agency wants the ID namespaced to your own team, use `com.yourteam.enc.travel` style instead.
2. **Universal Links (iOS deep links):** these DO require domain control, because you must host `apple-app-site-association` on `www.enc-travel.fr`. If your team cannot edit that domain's `/.well-known/`, iOS Universal Links are impossible regardless of App ID choice.

**Recommendation:** decide today between

- `fr.enc.travel` , only if your team controls `enc-travel.fr` (likely, since this is the agency's own app), or
- `com.yourteam.enc` , safer if domain control is shared or unclear.

Changing the appId later means: new Android applicationId = new Play listing (no transfer of reviews/ratings), new bundle ID = new App Store app. **Do not start uploads until this is fixed.**

### 0.2 Mac requirement (BLOCKER for iOS)

Windows can build and sign Android. iOS archives only compile on macOS with Xcode. Budget access to a Mac (owned machine, Mac in the agency, or CI with macOS runners) before starting Section B.

### 0.3 Push notifications are optional for v1

`@capacitor/push-notifications` is installed and configured in `capacitor.config.ts`, but no `google-services.json` / APNs key exists in the repo (and both are gitignored). The Android build **explicitly tolerates their absence** , `android/app/build.gradle` applies the Google services plugin only if the file exists. Ship v1 without push if you want; see Section D for implications.

### 0.4 Privacy policy URL

Both stores require a public privacy policy URL. Candidate: `https://www.enc-travel.fr/politique-confidentialite`. There is no copy of this page in the repo, so **open that URL in a browser and confirm it resolves and actually describes the app** (local favorites storage, `tel:` contact, links to `www.enc-travel.fr` and `resa.egypt-nile-cruises.fr`) before pasting it into either console. If the path 404s, publish the page first. This guide never fetched it, so treat it as unverified.

---

## Accounts

| Store | Account | Cost | Notes |
|---|---|---|---|
| Google Play | Google Developer Account | **$25 USD, one-time** | play.google.com/console, identity verification required (individual or org) |
| Apple App Store | Apple Developer Program | **$99 USD / year** | developer.apple.com, org enrollment takes 1-48 h; personal allowed but org recommended for an agency app |

Mark anything else you encounter as "verify on the developer store console" , fee structures for payouts/ tax forms change; this guide only asserts the two figures above.

---

# SECTION A , Google Play Store

## A1. Signing keystore (Windows, one time)

Android release builds must be signed. `keytool` ships with any JDK (Android Studio's bundled JDK works). Run in a **safe folder outside the repo** (keystores are gitignored, but keep them out of the project tree anyway):

```bat
keytool -genkey -v -keystore C:\secure\enc-travel.keystore -alias enc-travel ^
  -keyalg RSA -keysize 2048 -validity 10000
```

- Choose a strong password; store it in a password manager. **Losing this keystore = losing the ability to update the app** (unless Play App Signing recovery is done).
- 10000 days ≈ 27 years, fine for a v1.
- Never commit it: `.gitignore` already excludes `*.keystore` / `*.jks`.

### Wire it into Gradle (edit `android/app/build.gradle`)

The current `release` block has **no `signingConfig`** (verified in this repo), so `gradlew bundleRelease` would emit an unsigned bundle. Add inside `android { ... }`:

```gradle
signingConfigs {
    release {
        storeFile file(System.getenv("ENC_KEYSTORE") ?: "C:/secure/enc-travel.keystore")
        storePassword System.getenv("ENC_STORE_PASS")
        keyAlias "enc-travel"
        keyPassword System.getenv("ENC_KEY_PASS")
    }
}
buildTypes {
    release {
        minifyEnabled false
        proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'
        signingConfig signingConfigs.release
    }
}
```

(Env-var style keeps passwords out of git. A hardcoded path also works if you accept the risk on a single dev machine.)

## A2. Build the App Bundle (AAB)

```powershell
npm run build          # tsc --noEmit && vite build -> dist/
npm run sync:android   # copies dist/ into android/ and regenerates capacitor.config.json
cd android
.\gradlew.bat bundleRelease
```

Output: `android/app/build/outputs/bundle/release/app-release.aab`.

Notes grounded in `package.json`:

- The `build:android` script runs `gradlew assembleRelease`, which produces an **APK**. Play Console accepts AAB only for production; run `bundleRelease` yourself (above) for store uploads. Use the APK from `assembleRelease` for local sideload testing.
- If you added FCM later: drop `google-services.json` into `android/app/` first (see D1). Build works either way.

## A3. Play Console , create app

1. play.google.com/console → **Create app** → Name `ENC Travel`, language French, Free, App (not game).
2. **App signing by Google Play:** when first uploading, choose **enroll in Play App Signing** (now effectively mandatory for new apps). Flow: you sign the AAB with your upload key, Google generates and holds the app-signing key. Record both certificates:
   ```powershell
   keytool -list -v -keystore C:\secure\enc-travel.keystore -alias enc-travel
   ```
   You need the SHA-256 fingerprint later for the Android App Links `assetlinks.json` (use the **app signing key** fingerprint shown in Play Console → Setup → App integrity, not just your upload key).

## A4. Store listing (content in `docs/APP_STORE_LISTING.md`)

Order in the console:

1. **Main store listing:** app name (≤50 chars Play trims after ~30), short description (≤80), full description (≤4000), app icon **512×512 PNG, 32-bit, no transparency**, phone screenshots (min 2, max 8, 16:9 or 9:16, longest side ≤3840 px, shortest ≥320 px; 1080×1920 is the safe standard), feature graphic **1024×500**. Tablet screenshots recommended (see listing doc for sizes).
2. **App category:** `Travel`. Contact email + website `https://www.enc-travel.fr`.
3. **Privacy policy URL:** the verified URL from 0.4. Required before data safety can be completed.
4. **Content rating:** complete the IARC questionnaire (guidance in listing doc). Travel app with no user accounts, no UGC, no gambling → expected "Everyone". Ratings from IARC unlock Play availability.
5. **Target audience:** set age range honestly (13+ or all ages per questionnaire result).
6. **Data safety form:** this app as it exists today:
   - No personal data collected by the developer, no data shared.
   - Favorites (`src/utils/favorites.ts`) are stored **on-device** via `@capacitor/preferences` , local storage, not transmitted. Not collected data.
   - Traffic to `www.enc-travel.fr` / `resa.egypt-nile-cruises.fr` is encrypted in transit (HTTPS; `androidScheme: 'https'`). If asked for transmission encryption: yes.
   - If you ship FCM push later, re-declare: device identifiers collected for push, data retained per Firebase policy.
   - If the embedded site sets its own cookies, Play treats third-party collection as needing disclosure when your app transmits to it , answer the "collected vs third-party" prompts conservatively and truthfully.
7. **Ads:** none → declare "This app does not contain ads".

## A5. Upload & release

1. **Testing** → Internal testing → create release → upload `app-release.aab` → add tester emails (agency staff).
2. Smoke-test on a real device from the internal track (install via Play, not sideload).
3. **Production** → Create release → upload same AAB → fill release notes → roll out.
4. First release can go straight to production once listing, content rating, and data safety are complete; otherwise the console blocks the rollout (see Troubleshooting).
5. Staged rollout (10% → 50% → 100%) recommended for v1.0.x updates.

---

# SECTION B , Apple App Store (requires a Mac)

## B1. One-time Mac setup

1. Enroll at developer.apple.com ($99/year), wait for approval.
2. Mac with current Xcode (verify minimum Xcode version on developer.apple.com; Capacitor 7 needs a recent one).
3. On the Mac, clone this repo (or copy it over). Run `npm install`, `npm run sync:ios`.
4. `npm run ios` opens `ios/App/App.xcworkspace` in Xcode.
5. **Signing:** select the `App` target → Signing & Capabilities → pick your Team. Repo state: `project.pbxproj` has `PRODUCT_BUNDLE_IDENTIFIER = fr.enc.travel` and **no `DEVELOPMENT_TEAM` set** , you must set the team or signing fails. Automatic signing is fine for v1.
6. Confirm the bundle ID matches your decision in 0.1. If you chose `com.yourteam.enc`, change `PRODUCT_BUNDLE_IDENTIFIER` in Xcode (both Debug and Release configurations) **and** `capacitor.config.ts` appId together, then re-run `npm run sync:ios` and `npm run sync:android`.

## B2. Versioning

`MARKETING_VERSION` (1.0) is what users see; `CURRENT_PROJECT_VERSION` (1) is the build number. Every upload to App Store Connect needs a **higher build number** than the previous one. Android: bump `versionCode` in `android/app/build.gradle` (currently 1) every Play upload, and keep `versionName` in sync with the marketing version.

## B3. Archive & upload

1. On the Mac: `npm run build && npm run sync:ios` (the `ios` script does this).
2. Xcode → scheme `App` → destination **Any iOS Device (arm64)** → **Product → Archive**.
3. Organizer → **Distribute App → App Store Connect → Upload** (defaults are fine; no push capability yet, skip if prompted).
4. App Store Connect → My Apps → **+ New App**: platform iOS, name `ENC Travel`, primary language French, bundle ID `fr.enc.travel`, SKU `enc-travel-1`.
5. The uploaded build appears under TestFlight (processing ~5-30 min).

## B4. TestFlight (optional but recommended)

- Add internal testers (up to 100, no review needed for your own team once you answer the export-compliance question).
- External testers (up to 10,000) require Beta App Review , same scrutiny as App Review; skip for v1 unless wanted.

## B5. App Store listing & submit

1. Fill App Information (category **Travel**, privacy policy URL from 0.4).
2. Version 1.0 page: description/subtitle/keywords/screenshots from `docs/APP_STORE_LISTING.md`, age rating questionnaire (listing doc), **App Privacy "nutrition label"** , as built, declare **Data Not Collected** (favorites stay on-device; no analytics SDKs in `package.json`). If push ships later, re-declare Device ID usage.
3. Submit for review. Expect Guideline **4.2** scrutiny on website-wrapper apps , mitigation analysis in `docs/REVIEW_RISK.md`.
4. Approval → release manually or automatically.

---

# SECTION C , Deep links

## C1. Current repo state (verified)

- Android `AndroidManifest.xml` has **only the LAUNCHER intent filter** , no VIEW/deep-link filter yet. `strings.xml` defines `custom_url_scheme = fr.enc.travel`, but nothing consumes it yet.
- iOS `Info.plist` has **no `CFBundleURLTypes`** and no Associated Domains capability.
- Router (`src/router.ts`) handles hash routes `#accueil|voyages|favoris|contact` , deep links must land on those tabs.

## C2. Android App Links (https links on enc-travel.fr)

Add to `MainActivity` in `android/app/src/main/AndroidManifest.xml` (inside `<activity>`):

```xml
<intent-filter android:autoVerify="true">
    <action android:name="android.intent.action.VIEW" />
    <category android:name="android.intent.category.DEFAULT" />
    <category android:name="android.intent.category.BROWSABLE" />
    <data android:scheme="https" android:host="www.enc-travel.fr" />
    <data android:scheme="https" android:host="enc-travel.fr" />
</intent-filter>
```

Host verification requires `https://www.enc-travel.fr/.well-known/assetlinks.json` on the domain (whoever controls the site must deploy it):

```json
{
  "relation": ["delegate_permission/common.handle_all_urls"],
  "target": {
    "namespace": "android_app",
    "package_name": "fr.enc.travel",
    "sha256_cert_fingerprints": ["YOUR_APP_SIGNING_KEY_SHA256"]
  }
}
```

Get the fingerprint from Play Console → Setup → App integrity. Test: `adb shell pm verify-app-links --re-verify fr.enc.travel`, then open `https://www.enc-travel.fr/nos-croisieres` on device.

## C3. iOS Universal Links , AASA file

The domain owner must host **exactly** this at `https://www.enc-travel.fr/.well-known/apple-app-site-association` (no file extension, served `Content-Type: application/json`):

```json
{
  "applinks": {
    "apps": [],
    "details": [
      {
        "appID": "TEAMID.fr.enc.travel",
        "paths": [
          "/", "/nos-croisieres", "/nos-circuits", "/nos-sejours",
          "/nos-offres-plongee", "/nos-bateaux", "/nos-contacts",
          "/specialiste-des-voyages-en-egypte", "/quotation/*"
        ]
      }
    ]
  }
}
```

- Replace `TEAMID` with your 10-character Apple Team ID (Xcode → Membership, or developer.apple.com → Membership).
- If you changed the bundle id in 0.1, the value is `TEAMID.<bundle.id>` (e.g. `TEAMID.com.yourteam.enc`).
- Path list mirrors `SITE_PATHS` in `src/utils/platform.ts`.
- In Xcode, add capability **Associated Domains** → `applinks:www.enc-travel.fr`.
- Verify: `curl https://www.enc-travel.fr/.well-known/apple-app-site-association` returns the JSON; then on device, long-press a link in Notes/Safari → should offer "Open in ENC Travel". Universal Links also require the app to be **installed from the store** (they don't trigger in Xcode debug runs for stored domains unless you check "Transfer associations" / use the team domain).

## C4. Custom scheme fallback

Android: the `custom_url_scheme` string exists but no scheme intent filter , add `<data android:scheme="fr.enc.travel" />` in the same VIEW filter if you want `fr.enc.travel://` links. iOS: add `CFBundleURLTypes` with scheme `fr.enc.travel`. Useful as a fallback; Universal Links are the primary mechanism.

---

# SECTION D , Push notifications (optional for v1)

## D1. Android / FCM

1. Firebase console → add project → add Android app with package name `fr.enc.travel`.
2. Download `google-services.json` → place at `android/app/google-services.json` (already gitignored).
3. Nothing else: `android/app/build.gradle` applies the plugin automatically when the file exists (verified: try/catch around `servicesJSON.text`).
4. Rebuild, then `PushNotifications.register()` from app code (not yet called anywhere in `src/` , plugin is installed but dormant).

## D2. iOS / APNs

1. Apple Developer → Certificates → push key (`.p8`) download once; upload to Firebase Cloud Messaging project settings → iOS app `fr.enc.travel`.
2. Download `GoogleService-Info.plist` → add to `ios/App/App/` via Xcode (gitignored).
3. Xcode → App target → Signing → enable **Push Notifications** capability (adds aps-environment).
4. Test on a real device (simulator cannot receive APNs reliably).

## D3. Store-listing implications

- Push is **not required** for approval on either store. Do not block v1 on it.
- If any screenshot, preview video, or description mentions notifications, they must actually work in the submitted build , reviewers test what you advertise. Otherwise omit push from all listing copy (the draft in `docs/APP_STORE_LISTING.md` is push-free on purpose).
- Shipping push later = Play Data safety update + Apple privacy label update, before the push build goes out.

---

# Release checklist (ordered by dependency)

**Once, before anything**

- [ ] Decision 0.1: appId final (`fr.enc.travel` vs `com.yourteam.enc`) , update `capacitor.config.ts` + both native projects together if changed
- [ ] Google developer account created ($25 one-time)
- [ ] Apple developer account enrolled ($99/year), org verified
- [ ] Mac with Xcode available for iOS
- [ ] Privacy policy URL verified live and matching app behavior
- [ ] Keystore created (`keytool`), passwords in password manager, `signingConfig` wired into `android/app/build.gradle`
- [ ] Team set in Xcode signing; `DEVELOPMENT_TEAM` effectively configured

**Shared content**

- [ ] Store listing copy final (`docs/APP_STORE_LISTING.md`)
- [ ] App icon 512×512 PNG (Play) and 1024×1024 (Apple, no alpha) exported from same source as `mipmap-*` / `AppIcon.appiconset`
- [ ] Screenshots captured on device/emulator per `docs/APP_STORE_LISTING.md` sizes
- [ ] Privacy policy page published

**Android**

- [ ] `npm run build && npm run sync:android`
- [ ] `gradlew bundleRelease` → AAB produced and signed
- [ ] Internal testing track smoke test on a real device
- [ ] Play listing, category Travel, content rating (IARC) complete
- [ ] Data safety form complete (matches current app behavior)
- [ ] Production release created, staged rollout chosen

**iOS**

- [ ] `npm run build && npm run sync:ios` on the Mac
- [ ] Xcode Archive → Distribute → App Store Connect upload
- [ ] App Store Connect app record created (bundle id matches decision 0.1)
- [ ] Listing, screenshots, age rating, privacy nutrition label complete
- [ ] TestFlight internal smoke test on a real iPhone
- [ ] Submit for review; answer export compliance (encryption: standard HTTPS → exempt/includes standard)

**Deep links (can trail v1, but verify before claiming them in copy)**

- [ ] `assetlinks.json` deployed on www.enc-travel.fr with app-signing SHA-256
- [ ] `apple-app-site-association` deployed at `/.well-known/` with `TEAMID.fr.enc.travel`
- [ ] Android VIEW intent-filter added; iOS Associated Domains capability added
- [ ] Link opens app on both platforms

**Push (optional)**

- [ ] `google-services.json` in `android/app/`, `.p8` + `GoogleService-Info.plist` wired
- [ ] `PushNotifications.register()` actually called
- [ ] Only then: mention notifications in listing / update privacy declarations

---

# Troubleshooting

## Google Play rejections / blocks

| Symptom | Cause | Fix |
|---|---|---|
| "Data safety section incomplete" blocks rollout | Form not finished or policy URL missing | Complete Data safety + privacy policy URL (A4.3, A4.6) |
| "App icon missing/invalid" | Icon not 512×512, or transparency, or wrong format | Re-export 512×512 32-bit PNG, no alpha |
| Upload rejected: "invalid AAB / unsigned" | `signingConfig` not wired (repo default state) | Apply the Gradle snippet in A1 |
| "You must enroll in Play App Signing" | New app policy | Enroll; sign with upload key, Google holds signing key |
| "Version code already used" | `versionCode` not bumped | Increment in `android/app/build.gradle` |
| Rejected: data safety mismatch (e.g. push later) | Behavior changed after declaration | Re-run the form whenever behavior changes |
| Deep links don't open app | `assetlinks.json` missing/fingerprint wrong | Redeploy with Play Console app-signing SHA-256 |

## App Review rejections

| Guideline | Symptom | Fix |
|---|---|---|
| 4.2 | "Minimum functionality / website wrapper" | See `docs/REVIEW_RISK.md` , ship tabs, favorites, tel:, curated links working; do not submit a bare iframe |
| 2.1 | Crash on launch / incomplete | Test on device via TestFlight first; check `main.ts` bootstrap error path shows "Erreur de démarrage" (that screen = fail) |
| 2.1 | Broken links in UI | Click every listed `SITE_PATHS` destination before submit; `resa.egypt-nile-cruises.fr` must load |
| 2.3 | Screenshots/metadata don't match build | Screenshots must show the shipped UI (native tabs visible) |
| 5.1.1/5.1.2 | Privacy label or policy URL wrong/missing | "Data Not Collected" only if true; URL must resolve |
| 10.1 | Bundle id scheme conflicts | Keep scheme `fr.enc.travel` unique to your team |

**Golden rule for both stores:** submit only after the internal/alpha track build has been used as a daily driver on a real phone for at least a day: cold start, airplane mode behavior, every tab, add/remove favorite, one `tel:` call, three external links.
