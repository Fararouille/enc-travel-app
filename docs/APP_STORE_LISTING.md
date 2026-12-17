# ENC Travel: Store Listing Content

Ready-to-paste copy for Google Play and Apple App Store. Everything here is grounded in the actual app: native tabs (Accueil / Voyages / Favoris / Contact), on-device favorites, `tel:` contact, curated links to `www.enc-travel.fr` and the booking engine `resa.egypt-nile-cruises.fr`.

**Push notifications are intentionally NOT mentioned anywhere in this copy.** The plugin is installed but not wired (no `google-services.json`, no APNs key, no `register()` call). If you ship push later, update copy and privacy declarations together.

---

## 1. Identity

| Field | Value | Limits |
|---|---|---|
| App name | `ENC Travel` | ≤30 chars both stores |
| Apple subtitle (EN) | `Egypt Nile Cruises & Circuits` | ≤30 chars |
| Apple subtitle (FR) | `Croisières Nil et circuits` | ≤30 chars |
| Google short description (FR) | `Spécialiste de l'Égypte depuis 1985 : croisières sur le Nil, circuits et plongée.` | ≤80 chars |
| Google short description (EN) | `Egypt specialist since 1985: Nile cruises, tours and Red Sea diving.` | ≤80 chars |
| Category | `Travel` (both stores) | |
| Primary language | French (both stores) | |
| Website | `https://www.enc-travel.fr` | |
| Contact email | agency email (set in each console) | |
| Privacy policy URL | `https://www.enc-travel.fr/politique-confidentialite` | **verify it resolves before submitting** |

---

## 2. Apple keywords (≤100 chars, comma-separated)

```
egypte,voyage,croisiere,nil,circuits,plongee,mer-rouge,tourisme,enc,nile
```

(≈80 chars. French keywords match the French-language listing; add `egypt,nile,cruise` if you also localize the listing to English.)

---

## 3. Full description , French (Google Play + Apple)

```
ENC Travel, spécialiste des voyages en Égypte depuis 1985, vous accompagne
dans la préparation de votre séjour sur le Nil et en mer Rouge.

L'application ENC Travel vous donne accès, en quelques gestes, à toute
l'expertise de l'agence :

• Accueil : actualités et accès rapide à nos destinations.
• Voyages : nos croisières sur le Nil, circuits, séjours en mer Rouge,
  offres de plongée et notre flotte de bateaux.
• Favoris : enregistrez les voyages qui vous plaisent pour les retrouver
  instantanément, même hors connexion.
• Contact : appelez-nous directement ou accédez à nos coordonnées.

Fonctionnalités :
• Navigation par onglets simple et rapide.
• Favoris sauvegardés sur votre appareil.
• Appel direct de l'agence en un toucher.
• Liens directs vers notre site et notre moteur de réservation en ligne
  (resa.egypt-nile-cruises.fr).

ENC Travel, c'est plus de 35 ans d'expérience au service de votre voyage
en Égypte : croisières sur le Nil, circuits culturels, plongée en mer
Rouge et séjours sur mesure.

Pour toute question, contactez-nous au +33 (0)1 45 43 00 20.
```

## 4. Full description , English (Apple, if localized)

```
ENC Travel, an Egypt travel specialist since 1985, helps you plan your
trip on the Nile and the Red Sea.

The ENC Travel app puts the agency's expertise at your fingertips:

• Home: news and quick access to our destinations.
• Trips: Nile cruises, cultural tours, Red Sea stays, diving offers and
  our fleet of boats.
• Favorites: save the trips you like and find them instantly, even
  offline.
• Contact: call us directly or view our details.

Features:
• Simple tab-based navigation.
• Favorites stored on your device.
• One-tap call to the agency.
• Direct links to our website and online booking engine
  (resa.egypt-nile-cruises.fr).

Over 35 years of experience serving your trip to Egypt: Nile cruises,
cultural tours, Red Sea diving and tailor-made stays.

Questions? Call us at +33 (0)1 45 43 00 20.
```

## 5. "What's New" template (both stores)

```
Version 1.0
Première version de l'application ENC Travel : navigation par onglets,
favoris hors connexion et accès direct à nos croisières, circuits et
offres de plongée.
```

---

## 6. Screenshots checklist

Capture on a real device or emulator at the exact sizes below. Show the **native shell** (tab bar visible), not a bare browser page. Minimum set: Home, Trips, Favorites (with at least one saved item), Contact. Add a booking-engine screen only if it renders cleanly in-app.

### Google Play

| Asset | Size / spec | Count |
|---|---|---|
| App icon | 512×512 PNG, 32-bit, no transparency | 1 |
| Feature graphic | 1024×500 PNG/JPG | 1 |
| Phone screenshots | 16:9 or 9:16, longest side ≤3840 px, shortest ≥320 px (1080×1920 recommended) | 2-8 |
| Tablet screenshots (7") | 16:9 or 9:16, same rules | optional, recommended |
| Tablet screenshots (10") | 16:9 or 9:16, same rules | optional, recommended |
| Promo video | optional, YouTube link | 0-1 |

### Apple App Store

| Asset | Size (portrait) | Required? |
|---|---|---|
| App icon | 1024×1024 PNG, no alpha, no rounded corners (Apple rounds it) | yes |
| iPhone 6.9" screenshot | 1290×2796 px (or 1320×2868) | **yes for new submissions** , verify current requirement in App Store Connect |
| iPhone 6.5" screenshot | 1242×2688 px (or 1284×2778) | yes |
| iPhone 5.5" screenshot | 1242×2208 px | optional |
| iPad Pro 12.9" screenshot | 2048×2732 px | **only if the app is submitted as Universal** |
| App preview video | optional, 60-90 s, 6.9" size | 0-1 |

Notes:

- The app's `Info.plist` declares iPad orientations, so it is technically Universal. If you do not want to maintain iPad screenshots, set the app to **iPhone-only** in App Store Connect (iPhone-only apps still run on iPad in compatibility mode). Decide before submitting; changing later resets the listing.
- Apple requires at least one 6.9" screenshot for new apps as of 2025; the exact minimum set is shown in App Store Connect when you upload , follow the console, this table is the current baseline.
- Never reuse a screenshot that shows a feature the build does not have (e.g. a notification banner while push is not wired).

---

## 7. Content rating questionnaire guidance

Both stores use the same IARC-style questions; answers below are the expected ones for this app **as built**.

| Question | Answer | Why |
|---|---|---|
| Violence / horror | None | Travel content only |
| Gambling | None | No casino, no betting, no loot boxes |
| Alcohol / tobacco / drugs | None | Site may show cruise photos; no promotion of substances |
| Profanity / hate | None | Agency content |
| Sexual content / nudity | None | |
| User-generated content | No | No accounts, no comments, no uploads |
| Unrestricted web access | **No** (Apple) | Links are curated (`SITE_PATHS` + booking engine), not an open browser. If the app ever lets users type arbitrary URLs, answer Yes and expect 17+ |
| Location / contacts / camera / microphone | Not used | No permissions requested beyond INTERNET |
| Expected result | **Everyone** (Google) / **4+** (Apple) | |

If the IARC questionnaire surfaces extra questions (region-specific), answer truthfully; the result is what matters, not the guess above.

---

## 8. Privacy declarations (both stores)

As built, the app:

- Collects **no personal data** (no analytics SDK in `package.json`).
- Stores favorites **on-device** via `@capacitor/preferences` (Android SharedPreferences / iOS UserDefaults) , not transmitted.
- Opens `tel:` for calls (no data leaves the device beyond the call itself).
- Loads `https://www.enc-travel.fr` and `https://resa.egypt-nile-cruises.fr` over HTTPS.

Declarations:

- **Google Data safety:** No data collected, no data shared. Data encrypted in transit: yes. If the embedded site sets cookies, disclose third-party collection conservatively.
- **Apple App Privacy:** "Data Not Collected" (or "Data Not Linked to You" if you later add FCM push: Device ID for push, not linked to identity).

Re-run both declarations the moment push or analytics is added , a mismatch is a rejection on both stores.