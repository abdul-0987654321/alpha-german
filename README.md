# Alpha Kosmetik · Social Media Studio

Ein schlankes, deutschsprachiges Social-Media-Dashboard für **Alpha Kosmetik** (`https://alpha-kosmetik.ch`) mit KI-Texterstellung, Canva-Vorlagen, direktem Medien-Upload (inkl. CapCut-Videos), Planung in der Zeitzone `Europe/Zurich` und Veröffentlichung auf Instagram & Facebook über Zernio.

## Funktionen

- **Zweisprachige Oberfläche (DE / EN)**: Umschalter direkt oben im Header sowie auf der Anmeldeseite (`DE` Standard für die Salonleitung, `EN` für Testing/Admin).
- **Integrierter 4-Minuten-Keep-Alive-Ping**: Sendet alle 4 Minuten automatisch einen `GET /health`-Request an `RENDER_EXTERNAL_URL` bzw. `APP_BASE_URL` (deaktivierbar über `ENABLE_SELF_PING=false`).
- **Beitrag erstellen (3 Schritte + Live-Vorschau)**:
  - **Schritt 1 (Foto oder Video)**: Direkter Browser-Upload über Zernio Presigned URLs (0 MB Media-Traffic über Render) sowie **Canva-Vorlage** (`EAHd_QML3bk`) mit Titel, Untertitel und Foto.
  - **Schritt 2 (Text & Hashtags)**: Schnellwahl-Buttons für alle Signature-Behandlungen (`PowerShape 3MAX+`, `Cryolipolyse`, `Abnehmen im Liegen`, `Waxing Bikini`, `Hydro-Sauerstoff`, `Fett & Cellulite`, `Brazilianische Pediküre`) mit formeller «Sie»-Anrede und CTA auf `alpha-kosmetik.ch`.
  - **Schritt 3 (Veröffentlichen)**: Instagram & Facebook auswählen, sofort posten oder für Datum & Uhrzeit (`Europe/Zurich`) planen.
- **Geplant & Verlauf**: Übersicht aller geplanten, veröffentlichten, teilweisen und fehlgeschlagenen Beiträge inkl. Lösch- und Wiederholungsfunktion.
- **Einstellungen**: Status für Instagram/Facebook (Zernio), Canva Pro OAuth-Verbindung, OpenAI und Google Sheets Speicher.

## Projektstruktur

```text
├── server.js               # Express-App, Auth, API-Routen & Zernio-Webhook
├── src/
│   ├── config.js           # Umgebungsvariablen & Start-Diagnose
│   ├── auth.js             # Passwort-Login & signiertes HttpOnly-Session-Cookie
│   ├── store.js            # Google Sheets Persistenz (Posts & Tokens) + lokaler Dev-Fallback
│   ├── openai.js           # OpenAI Texterstellung im Alpha-Kosmetik-Stil
│   ├── zernio.js           # Zernio REST API v1 Client & HMAC-Webhook-Prüfung
│   └── canva.js            # Canva Connect OAuth 2.0 + PKCE, Asset-Upload, Autofill & Export
├── public/
│   ├── index.html          # Haupt-Dashboard (3 Reiter)
│   ├── login.html          # Anmeldeseite
│   ├── styles.css          # Marken-Design (#FBF8F1 / #8B1A1A / Cormorant Garamond & Inter)
│   └── app.js              # Frontend-Logik & Live-Vorschau
├── .env.example
└── .gitignore
```

## Lokale Einrichtung

1. Abhängigkeiten installieren:
   ```bash
   npm install
   ```
2. `.env` aus `.env.example` erstellen und ausfüllen:
   ```bash
   cp .env.example .env
   ```
3. Server starten:
   ```bash
   npm start
   ```
4. Im Browser `http://127.0.0.1:3000` öffnen.  
   *(Wenn `GOOGLE_SHEET_ID` und `GOOGLE_SERVICE_ACCOUNT_JSON` lokal nicht gesetzt sind, speichert das Dashboard automatisch in `data/store.json`.)*

## Deployment auf Render

1. Repository auf GitHub pushen (`https://github.com/abdul-0987654321/alpha-german`).
2. Auf [Render](https://render.com) einen neuen **Web Service** erstellen:
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/health`
3. Alle Umgebungsvariablen unter **Environment** setzen:

| Variable | Beschreibung |
| --- | --- |
| `PORT` | Wird von Render automatisch gesetzt (Standard `3000`) |
| `NODE_ENV` | `production` |
| `APP_BASE_URL` | Öffentliche Render-URL, z. B. `https://alpha-kosmetik-dashboard.onrender.com` |
| `ENABLE_SELF_PING` | Optional: `true` (Standard) für automatischen `/health`-Ping alle 4 Minuten |
| `DASHBOARD_PASSWORD` | Login-Passwort für das Dashboard |
| `SESSION_SECRET` | Langer, zufälliger String für Cookie-Signatur |
| `OPENAI_API_KEY` | OpenAI API-Schlüssel |
| `OPENAI_MODEL` | Standard: `gpt-4o-mini` |
| `ZERNIO_API_KEY` | Zernio API-Schlüssel |
| `ZERNIO_WEBHOOK_SECRET` | Zernio Webhook Signing Secret |
| `CANVA_CLIENT_ID` | `OC-AaKEL4TvHVgd` |
| `CANVA_CLIENT_SECRET` | Canva Connect Client Secret |
| `CANVA_REDIRECT_URI` | `<APP_BASE_URL>/api/canva/callback` |
| `CANVA_BRAND_TEMPLATE_ID` | `EAHd_QML3bk` |
| `GOOGLE_SHEET_ID` | ID des Google Sheets (aus der URL) |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | Vollständiger JSON-Inhalt des Service Accounts (oder Base64) |
| `RESEND_API_KEY` | Optional: Resend API-Key für Fehler-Benachrichtigungen |
| `ALERT_EMAIL_TO` | Optional: Empfänger-E-Mail bei fehlgeschlagenen Beiträgen |

## Wichtige URLs nach dem Render-Deployment registrieren

Sobald Render die öffentliche URL (`<APP_BASE_URL>`) bereitgestellt hat:

1. **Canva Developer Portal** (Redirect URI hinzufügen):
   - `<APP_BASE_URL>/api/canva/callback`
2. **Zernio Dashboard** (Webhook-Endpunkt registrieren):
   - `<APP_BASE_URL>/webhooks/zernio`
   - Events: `post.published`, `post.partial`, `post.failed`
3. **Google Sheet**:
   - Das Google Sheet mit der `client_email` aus dem Service Account (als **Bearbeiter**) teilen. Die Tabs `Posts` und `Tokens` werden beim ersten Zugriff automatisch angelegt.
4. **Canva verbinden**:
   - Im Dashboard einloggen, zu **Einstellungen** wechseln und einmalig auf **«Mit Canva verbinden»** klicken.
