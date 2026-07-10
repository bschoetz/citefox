# citefox

Firefox-Add-on: liest die Metadaten einer Webseite aus (Open Graph, JSON-LD,
Standard-Meta-Tags) und bereitet daraus einen Citation-Shortcode für das
[bedarfsfokus](https://bedarfsfokus.de)-Blog auf (`cite` / `quelle`).

## Was es tut

- **Diese Seite auslesen:** Auf der Quellseite das Toolbar-Icon anklicken →
  „Diese Seite auslesen & zitieren". Ein Content-Script liest den *gerenderten*
  DOM (funktioniert auch hinter Paywall/Login, weil die Seite ohnehin offen ist)
  und öffnet den Builder mit vorbefüllten Feldern.
- **Von URL auslesen:** URL ins Popup einfügen → das Add-on holt die Seite
  serverlos per `fetch` und parst sie. Kein Server, kein Dritt-Proxy.
- **Builder leer öffnen:** startet den Citation-Builder ohne Vorbelegung.

Extrahiert werden `url`, `titel`, `autor`, `via`, `datum`, `typ` (aus der
Domain abgeleitet) und `doi`. Alles ist ein **Vorschlag zum Prüfen** — der
Builder bleibt die Kontrollinstanz.

### Grenzen (ehrlich)

- **JS-gerenderte Social-Plattformen** (X, Instagram, TikTok) liefern wenig
  brauchbare Meta-Tags; die Felder bleiben dort oft leer.
- **`autor`** ist am unzuverlässigsten (uneinheitliche Konventionen).
- **Monatsnamen in URLs** (`…/2026/mar/09/`) werden nicht geraten.

## Aufbau

```
manifest.json          MV3 (Firefox), Background-Scripts + Popup-Action
icons/citefox.svg      Toolbar-Icon
src/extract.js         Extraktionslogik (DOM → Feld-Objekt), in beiden Kontexten
src/background.js      Orchestriert Tab-Auslesen / URL-fetch, öffnet den Builder
src/popup.html/.js     Popup-Steuerung
src/builder.html       Citation-Builder (Extension-Seite; läuft auch standalone)
```

`src/builder.html` ist eine Schwesterversion von
`bedarfsfokus/tools/citation-builder.html` — dieselbe UI, zusätzlich liest sie
eine von citefox via `storage.local` übergebene Vorbelegung.

## Installieren

### Temporär (zum Ausprobieren)

1. `about:debugging#/runtime/this-firefox` öffnen
2. **Temporäres Add-on laden** → `manifest.json` auswählen

Hält bis zum nächsten Firefox-Neustart. Für Entwicklung bequemer:

```
npx web-ext run          # startet ein Firefox-Profil mit geladenem Add-on
npx web-ext lint         # prüft das Manifest/den Code
```

### Dauerhaft

Firefox verlangt für dauerhaft installierte Add-ons eine **Mozilla-Signatur**:

```
npx web-ext sign --channel unlisted --api-key … --api-secret …
```

(API-Schlüssel unter addons.mozilla.org → *Manage API Keys*; „unlisted" =
nicht öffentlich gelistet.) Alternativ Firefox Developer Edition / ESR mit
`xpinstall.signatures.required = false` in `about:config`.

## Berechtigungen

- `activeTab` + `scripting` — die aktuelle Seite auf Klick auslesen.
- `host_permissions: <all_urls>` — nur für den **URL-fetch**-Modus nötig. In
  MV3 ist das opt-in; falls „Von URL auslesen" nichts tut, unter *Add-ons →
  citefox → Berechtigungen* den Host-Zugriff erlauben. Das „Diese Seite
  auslesen" läuft ohne diese Freigabe.
- `storage` — Übergabe der Vorbelegung an den Builder.

Es werden keine Daten an Dritte gesendet; alles bleibt lokal im Browser.
