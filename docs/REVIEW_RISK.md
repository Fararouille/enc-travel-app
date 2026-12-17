# ENC Travel: App Review Risk Analysis

Why a website-wrapper app gets rejected, what this codebase already does about it, and what to avoid at all costs on review day.

---

## 1. The core risk

ENC Travel is a Capacitor shell around `https://www.enc-travel.fr`. Both stores actively reject apps that are "just a website in a WebView":

- **Apple Guideline 4.2 (Minimum Functionality):** "Apps should be self-contained... Apps that are simply a website bundled as an app may be rejected." Also 4.2(b): apps that are "a marketing document, a web page, or a web-based content aggregator" without substantial native value.
- **Google Play Minimum Functionality / Spam policy:** apps with "limited functionality, content, or user engagement" , including "apps that are just a single webpage or website wrapper" , are removed or rejected.

The rejection is not automatic: reviewers look for **native value, working features, and honest metadata**. The mitigations below are the difference between "wrapper" and "app".

---

## 2. What is already implemented (verified in this repo)

| Mitigation | Where | What it does for review |
|---|---|---|
| Native tab navigation | `src/router.ts` , `TabId = 'accueil' \| 'voyages' \| 'favoris' \| 'contact'`, hash routing, `routechange` events | Real app structure, not a single iframe; back button handled (`main.ts` → `router.back()`) |
| On-device favorites | `src/utils/favorites.ts` via `@capacitor/preferences` | Persistent user data, works offline , a genuine native feature |
| `tel:` contact | `src/utils/platform.ts` , `CONTACT_PHONE_TEL = '+33145430020'` | Native call intent, not a web link |
| Curated external links | `SITE_PATHS` in `platform.ts` (cruises, circuits, Red Sea, diving, boats, quote, contact, about) | Links are intentional destinations, not an open browser |
| Booking engine integration | `BOOKING_BASE = 'https://resa.egypt-nile-cruises.fr'` | Real transactional value (quote/booking) beyond content |
| Native plugins installed | `@capacitor/app`, `browser`, `haptics`, `preferences`, `push-notifications`, `splash-screen`, `status-bar` (package.json + `capacitor.plugins.json`) | Native capabilities present; splash/status bar branded (`#0B1F3A`) |
| Graceful push absence | `android/app/build.gradle` applies Google services only if `google-services.json` exists | Build is complete and functional without push , no broken feature at review time |
| Error surface | `main.ts` bootstrap catch renders "Erreur de démarrage" | Failures are visible, not silent white screens (still: fix, don't ship) |
| HTTPS everywhere | `androidScheme: 'https'`, all URLs https | No ATS/cleartext rejections |

## 3. What is NOT yet in place (close before review)

| Gap | Impact | Action |
|---|---|---|
| Deep-link intent filter absent from `AndroidManifest.xml` (only LAUNCHER filter exists) | Android App Links won't open the app | Add VIEW filter + `assetlinks.json` (SUBMISSION.md C2) , or omit deep links from all copy |
| No `CFBundleURLTypes` / Associated Domains on iOS | No Universal Links | AASA + capability (SUBMISSION.md C3) , or omit from copy |
| Push plugin dormant (no `register()` call, no config files) | If copy/screenshots mention notifications → 2.1/4.2 rejection | Keep copy push-free for v1 (listing doc already is) |
| Privacy policy URL unverified | 5.1.1 / data-safety block | Confirm `https://www.enc-travel.fr/politique-confidentialite` resolves and describes the app |
| No `DEVELOPMENT_TEAM` in Xcode project | iOS build can't sign | Set team in Xcode (SUBMISSION.md B1) |
| Release build has no `signingConfig` | Unsigned AAB | Wire keystore (SUBMISSION.md A1) |

---

## 4. Apple guidelines , detailed exposure

| Guideline | What triggers it | Status for ENC Travel |
|---|---|---|
| **4.2 Minimum Functionality** | App is a bare WebView of a website; no native features; content is a marketing page | **Highest risk.** Mitigated by tabs + favorites + tel: + booking links. Reviewers must be able to *use* the app, not just read it |
| **4.2(b)** | App is a "marketing document" or web aggregator | Same mitigation; keep the Favoris tab visibly functional in screenshots and demo |
| **2.1 App Completeness** | Crashes, blank screens, placeholder content, broken links at review time | Every `SITE_PATHS` URL must load; favorites must persist across relaunch; no "coming soon" screens |
| **2.3 Accurate Metadata** | Screenshots/description show features the build lacks | Screenshots must show the real shipped UI (tab bar visible); no push imagery |
| **5.1.1 Data Collection** | Privacy label wrong, policy URL dead, undeclared collection | "Data Not Collected" is true today , keep it true or re-declare |
| **5.1.2 / 5.2** | Misleading content, third-party content without rights | All content is the agency's own site; fine |
| **10.1** | URL scheme conflicts with another app | Scheme `fr.enc.travel` is unique; keep it that way |

## 5. Google Play , detailed exposure

| Policy | What triggers it | Status |
|---|---|---|
| **Minimum functionality** | Wrapper with no engagement; app is "just a webpage" | Mitigated by native tabs + offline favorites + tel: |
| **Spam / repetitive content** | Thin content, placeholder screens | All four tabs must show real content at review |
| **Deceptive behavior** | Metadata promises features that don't work | Same as Apple 2.3 , no push claims until push ships |
| **Data safety mismatch** | Declared collection differs from actual behavior | Re-run the form if push/analytics is added |
| **Broken functionality** | Links 404, booking engine down | Pre-flight the site + booking engine before every release |

---

## 6. What NOT to do (hard rules for review day)

- **No bare browser.** Never submit a build whose primary screen is a full-screen iframe with no native chrome. The tab bar must be visible and functional.
- **No broken features.** Every tab, every favorite toggle, every link must work on the exact build you upload. A single dead link in the Contact tab is a 2.1 rejection.
- **No placeholder-only content.** No "Bientôt disponible", no empty Favoris screen with no empty-state copy, no lorem ipsum. If a tab has nothing to show, hide it or ship real content.
- **No push in screenshots or copy** until `register()` is called and a real notification was received on a device.
- **No deep-link claims** until `assetlinks.json` / AASA are live and verified on a device.
- **No offline claims** beyond what's true: favorites persist offline; the site itself does not. Don't write "works offline" in the description.
- **No dead privacy URL.** A 404 policy page is an instant block on both stores.
- **No version mismatch.** `versionName`/`MARKETING_VERSION` in the build must match the listing version.
- **No last-minute site changes.** Freeze `www.enc-travel.fr` and the booking engine during review; a site outage during review = rejection.

---

## 7. Pre-submission QA script (run on the exact build you upload)

On a real device, from the internal/TestFlight build:

1. Cold start → splash (`#0B1F3A`) → Home tab loads within ~5 s.
2. Tap each tab: Voyages, Favoris, Contact , all render, no white screens.
3. Add 2 favorites, kill the app, relaunch → favorites still there.
4. Remove a favorite → gone after relaunch.
5. Contact tab → tap phone → native dialer opens with `+33 1 45 43 00 20`.
6. Open 3 external links (cruises, circuits, quote) → each loads the live site; back returns to the app.
7. Booking engine link opens `resa.egypt-nile-cruises.fr` and renders.
8. Airplane mode: app opens, favorites readable, site tabs show a graceful error (not a crash).
9. Back button on Android: tab history unwinds, then exits at Home.
10. Screenshots for the listing are taken from THIS build, not an older one.

If any step fails, fix it before uploading. Reviewers run roughly this script; so should you.

---

## 8. If rejected anyway

- **4.2:** reply in App Review with a bullet list mapping each native feature to where it lives (tabs → `router.ts`, favorites → `favorites.ts` + Preferences, tel: → `platform.ts`, booking → `resa.egypt-nile-cruises.fr`). Offer a screen-recording walkthrough. Do not argue; demonstrate.
- **2.1 crash:** reproduce on the same OS version, fix, resubmit with a note.
- **2.3 metadata:** fix screenshots/copy to match the build exactly, resubmit.
- **Data safety / privacy:** correct the declaration, resubmit.

Both stores allow resubmission after addressing the exact reason; a clean, honest resubmit usually passes.