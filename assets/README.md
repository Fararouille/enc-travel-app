# ENC Travel — Native Asset Pipeline

Source assets for the Android & iOS launcher icons and splash screens.

## Brand palette

| Token      | Hex       | Usage                          |
|------------|-----------|--------------------------------|
| ENC navy   | `#0B1F3A` | Background, status bar, splash |
| ENC gold   | `#C9A227` | Wordmark, accents              |

## Source assets (this folder)

| File                 | Size    | Purpose                                   |
|----------------------|---------|-------------------------------------------|
| `icon-source.png`    | 1024×1024 | Master launcher icon (iOS AppIcon source) |
| `splash-source.png`  | 2732×2732 | Master splash image                       |
| `generate-icons.ps1` | —       | Regenerates every platform asset          |

## Regeneration

The current PNGs are **programmatic placeholders** (navy background + gold `ENC`
wordmark) generated with Windows PowerShell + System.Drawing — no npm deps.

```powershell
powershell -ExecutionPolicy Bypass -File assets\generate-icons.ps1
```

The script writes:

- `android/app/src/main/res/mipmap-{mdpi,hdpi,xhdpi,xxhdpi,xxxhdpi}/ic_launcher.png`
  `ic_launcher_round.png` `ic_launcher_foreground.png` (adaptive-icon foreground
  keeps content inside the central 66 % safe zone)
- `android/app/src/main/res/drawable*/splash.png` (portrait + landscape densities)
- `ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png`
- `ios/App/App/Assets.xcassets/Splash.imageset/splash-2732x2732*.png`

## Before store submission — replace placeholders with real artwork

1. **Icon**: provide a 1024×1024 PNG (no transparency for iOS App Store; Android
   adaptive icons need a foreground with the logo inside the central 66 % safe
   zone and a background color/layer). Drop it in as `icon-source.png` and
   re-run the script, or use `npx @capacitor/assets generate` with a
   `assets/icon-only.png` + `assets/splash.png` + `assets/icon-foreground.png`
   setup (see https://capacitorjs.com/docs/guides/splash-screens-and-icons).
2. **Splash**: provide a 2732×2732 PNG with the app name on the navy background.

## Deep links — server-side files you MUST host

Android App Links and iOS Universal Links only auto-open the app when the
verification files are live on the domains (HTTPS):

- Android: `https://enc-travel.fr/.well-known/assetlinks.json` (also on
  `www.enc-travel.fr` and `resa.egypt-nile-cruises.fr`). Content:
  ```json
  [
    {
      "relation": ["delegate_permission/common.handle_all_urls"],
      "target": {
        "namespace": "android_app",
        "package_name": "fr.enc.travel",
        "sha256_cert_fingerprints": ["<REPLACE: release signing cert SHA-256>"]
      }
    }
  ]
  ```
- iOS: `https://enc-travel.fr/.well-known/apple-app-site-association` (also on
  the other hosts). Content:
  ```json
  {
    "applinks": {
      "apps": [],
      "details": [
        {
          "appID": "<TEAMID>.fr.enc.travel",
          "paths": ["*"]
        }
      ]
    }
  }
  ```
  Replace `<TEAMID>` with the real Apple Developer Team ID. The associated
  domains are already declared in `ios/App/App/App.entitlements`.

## Push notifications — what to wire up (placeholders only, no secrets)

- **Android**: `android/app/build.gradle` has a `TODO(PUSH)` block — drop
  `google-services.json` (gitignored) into `android/app/` and the
  `com.google.gms.google-services` plugin applies automatically.
- **iOS**: `ios/App/App/App.entitlements` has `aps-environment` set to
  `development` (switch to `production` for store builds) and
  `ios/App/App/AppDelegate.swift` has the `TODO(PUSH)` block. Enable the Push
  Notifications capability for App ID `fr.enc.travel` and upload an APNs Auth
  Key (`.p8`) to your push provider. Never commit `.p8` / `.mobileprovision`.