# dsh-power-loss-split

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den `0.4.1-alpha.1` PTC-Standardmodus) · Node `^24.22.3 || >=26.13.1` · Lokales Offline-Nur-Lese-Plugin
<!-- /automd:compat -->

## Überblick

`dsh-power-loss-split` ist ein Offline-Prüfplugin für DeepSeek Harness (DSH) zur Kontrolle von Netzverlust-Aufteilungs- und Bewertungstabellen (JSON/YAML). Es prüft die Energiebilanz zwischen eingespeister und verkaufter Energie, die Arithmetik der Verlustrate sowie die Summierung der Messpunkte und unterstützt optionale betriebsinterne Schwellenwerte für Verlustbänder und Drehstrom-Unsymmetrie.

> **Norm- und Abgrenzungshinweis**: Die integrierten Regeln orientieren sich an öffentlich dokumentierten Berechnungsprinzipien von DL/T 686-2018 und GB/T 8170-2008. Da Volltexte nicht frei verfügbar und nicht wörtlich enthalten sind, sind alle Schweregrade auf `warn` und `info` begrenzt. Verlustbänder (`PL-003`) und Unsymmetrie-Grenzen (`PL-005`) sind interne Kennzahlen und standardmäßig `0` (übersprungen). Befunde weisen lediglich auf Rechenabweichungen hin und stellen keine formelle regulatorische Bewertung dar.

![dsh-power-loss-split Werkzeugkarte](docs/assets/dsh-power-loss-split-tool-card-2026-12-13.png)

## Schnellstart

1. Plugin in DeepSeek Harness installieren und aktivieren:

```bash
dsh plugin --profile <name> add dsh-power-loss-split
```

### Direkt nach der Installation ausprobieren

> Führe diese Prüfung mit dem mitgelieferten Beispiel aus und nenne mir die Anzahl der Befunde sowie deren Schweregrade.

*(Mitgeliefertes Beispiel: `samples/quickstart/input/PL-001-unsafe.json`)*

2. Das Beispiel (`samples/quickstart/input/PL-001-unsafe.json`) im Chat oder über das lokale Skript ausführen:

```bash
node samples/quickstart/run.mjs
```

Erwartete Ausgabe: `2 issue(s) — error 0, warn 2, info 0` und `skipped: 3`.

![Schnellstart-Ergebnis](docs/assets/quickstart.png)

## Kernfunktionen

- **Energiebilanz & Verlustrate (`PL-001`, `PL-002`)**: Prüft `supplied − sold = loss` (`toleranceKwh: 0`) und `loss / supplied × 100 = lossRate` (`tolerancePoints: 0.01`).
- **Messpunkt-Summenprüfung (`PL-004`)**: Kontrolliert, ob die Summe einzelner Messpunkte mit der gesamten verkauften oder eingespeisten Energie übereinstimmt.
- **Optionale Betreiber-KPIs (`PL-003`, `PL-005`)**: Unterstützt `[minRate, maxRate]` und `maxUnbalancePercent` über eine eigene `rulesFile`.
- **Filterung pro Aufruf**: Akzeptiert `rulesFile` und `only` pro Ausführung für gezielte Prüfungen einzelner Leitungen oder Netzbezirke.

## Funktionsweise

Das Plugin liest eine lokale JSON/YAML-Tabelle (oder ein Inline-`material`-Objekt) offline und schreibgeschützt ein, wertet das aktive YAML-Regelwerk deterministisch aus und gibt Befunde samt übersprungener Regeln an die DSH-Werkzeugkarte zurück.

![dsh-power-loss-split Ablaufdiagramm](docs/assets/dsh-power-loss-split-flow-v5-light.svg)

## Befehle, Werkzeuge & UI

Das Plugin registriert 1 Nur-Lese-Werkzeug in DeepSeek Harness:

| Werkzeug | Eingaben | Ausgabekurzfassung |
|---|---|---|
| `power_loss_split` | `file` oder `material` (eines erforderlich), optional `rulesFile`, `only` | `issueCount`, Schweregrade (`error` / `warn` / `info`), Abweichungsdetails und `skipped`-Liste |

Vollständige Parameter und alle 5 Regeln finden sich in [docs/configuration.md](docs/configuration.md).

## Konfiguration

Die drei Rechenregeln (`PL-001`, `PL-002`, `PL-004`) laufen sofort ohne Konfiguration. Nutzen Sie `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` oder `timeoutMs` (Standard `120000` ms), um interne Schwellenwerte zu aktivieren oder Toleranzen anzupassen:

```yaml
dsh-power-loss-split:
  rulesFile: ./custom-power-loss-rules.yaml
  disabledRules:
    - PL-005
```

Alle Optionen und YAML-Beispiele stehen in [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Offline & Nur-Lese**: Deklariert `network: false`, `writes: []` und `external: []`—keine Netzwerkverbindungen, keine Dateischreibvorgänge.
- **Schweregrad-Obergrenze**: Ohne wörtlichen Text von DL/T 686-2018 meldet keine Regel `error`; das Maximum ist `warn`.
- **Eingabegrenzen**: Prüft nur numerische Konsistenz; physische Wandlerfehler, Stromdiebstahl oder fehlende Ablesungen werden nicht erkannt.
- **Sicherheitsrichtlinie**: Schwachstellen bitte über [SECURITY.md](SECURITY.md) melden.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den `0.4.1-alpha.1` PTC-Standardmodus)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Paketmanager**: `pnpm@11.28.5`
- **Plattformen**: Windows, macOS, Linux (reines ESM, keine Laufzeitabhängigkeiten)

## Erweiterungen & fortgeschrittene Nutzung

- **Regelpakete nach Spannungsebene**: Getrennte YAML-Dateien für 10-kV-Leitungen und Niederspannungsbereiche über `rulesFile` wechseln.
- **Drehstrom-Unsymmetrie**: Phasenwerte A/B/C in die Eingabe aufnehmen und `maxUnbalancePercent` für `PL-005` setzen.
- **Fehlerbehebung**: Hinweise zu Eingabeformat und Rundung stehen in [TROUBLESHOOTING.md](TROUBLESHOOTING.md).

## FAQ

**Warum werden im Schnellstart-Beispiel 3 Regeln übersprungen?**
`PL-003` und `PL-005` sind interne KPIs mit Standardwert `0`; Regeln für im Beispiel fehlende optionale Abschnitte werden ebenfalls übersprungen.

**Wie gehe ich mit Rundungsabweichungen bei der Verlustrate um?**
`PL-002` nutzt standardmäßig `tolerancePoints: 0.01`. Passen Sie `tolerancePoints` oder `toleranceKwh` in einer eigenen `rulesFile` an.

**Kann ich Excel-Tabellen direkt übergeben?**
Das Werkzeug liest direkt JSON oder YAML; wandeln Sie Excel/CSV in DSH vor dem Aufruf von `power_loss_split` in JSON um.

## Ökosystem & Interoperabilität

`dsh-power-loss-split` gehört zur PerryLink-Pluginfamilie für DeepSeek Harness und ergänzt `dsh-power-ticket-check` sowie `dsh-forecast-penalty`. Alle Plugins stehen in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

Abhängigkeiten installieren, bauen und die vollständige Prüfung ausführen:

```bash
pnpm install
pnpm run build
pnpm run check
```

Änderungshistorie in [CHANGELOG.md](CHANGELOG.md). Lizenziert unter [Apache-2.0](LICENSE).
