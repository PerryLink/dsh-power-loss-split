# dsh-power-loss-split

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule
<!-- /automd:compat -->

## Aperçu

`dsh-power-loss-split` est un plugin de vérification hors ligne pour DeepSeek Harness (DSH) dédié aux tableaux de répartition et d'évaluation des pertes en ligne des réseaux électriques (JSON/YAML). Il contrôle l'équilibre entre énergie fournie et vendue, l'arithmétique du taux de pertes et la somme des points de comptage, avec des seuils internes optionnels pour les plages de pertes et le déséquilibre triphasé.

> **Avis sur les normes et limites** : Les règles intégrées s'alignent sur les principes publics de calcul de DL/T 686-2018 et GB/T 8170-2008. Les textes intégraux n'étant pas librement diffusés ni embarqués mot pour mot, toutes les sévérités sont plafonnées à `warn` et `info`. Les plages de pertes (`PL-003`) et le plafond de déséquilibre triphasé (`PL-005`) sont des indicateurs internes à `0` par défaut (ignorés). Les résultats signalent uniquement des écarts arithmétiques et ne constituent pas un avis réglementaire formel.

![Carte d'outil dsh-power-loss-split](docs/assets/dsh-power-loss-split-tool-card-2026-12-13.png)

## Démarrage rapide

1. Installez et activez le plugin dans DeepSeek Harness :

```bash
dsh plugin --profile <name> add dsh-power-loss-split
```

### À essayer juste après l'installation

> Lance cette vérification sur l'exemple fourni et indique-moi combien d'anomalies sont détectées et leur niveau de gravité.

*(Exemple fourni : `samples/quickstart/input/PL-001-unsafe.json`)*

2. Testez l'exemple (`samples/quickstart/input/PL-001-unsafe.json`) dans le chat ou via le script local :

```bash
node samples/quickstart/run.mjs
```

Sortie attendue : `2 issue(s) — error 0, warn 2, info 0` et `skipped: 3`.

![Résultat du démarrage rapide](docs/assets/quickstart.png)

## Capacités principales

- **Équilibre énergétique et taux de pertes (`PL-001`, `PL-002`)** : Vérifie `supplied − sold = loss` (`toleranceKwh: 0`) et `loss / supplied × 100 = lossRate` (`tolerancePoints: 0.01`).
- **Cohérence des points de comptage (`PL-004`)** : Vérifie que la somme des compteurs individuels correspond au total vendu ou fourni.
- **Indicateurs internes optionnels (`PL-003`, `PL-005`)** : Permet de définir `[minRate, maxRate]` et `maxUnbalancePercent` via un `rulesFile` personnalisé.
- **Filtrage par appel** : Accepte `rulesFile` et `only` à chaque appel pour auditer un départ ou un poste spécifique.

## Fonctionnement

Le plugin lit une feuille locale JSON/YAML (ou un objet `material` en ligne) hors ligne et en lecture seule, exécute le jeu de règles YAML actif et renvoie un rapport structuré ainsi que la liste des règles ignorées dans la carte DSH.

![Diagramme de flux dsh-power-loss-split](docs/assets/dsh-power-loss-split-flow-v5-light.svg)

## Commandes, outils et interface

Le plugin enregistre 1 outil en lecture seule dans DeepSeek Harness :

| Outil | Entrées | Résumé de sortie |
|---|---|---|
| `power_loss_split` | `file` ou `material` (l'un requis), `rulesFile` et `only` optionnels | `issueCount`, décompte par gravité (`error` / `warn` / `info`), détails et liste `skipped` |

Le schéma complet et les 5 règles sont détaillés dans [docs/configuration.md](docs/configuration.md).

## Configuration

Les trois règles arithmétiques (`PL-001`, `PL-002`, `PL-004`) fonctionnent immédiatement. Configurez `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` ou `timeoutMs` (`120000` ms par défaut) pour activer des seuils internes ou ajuster les tolérances :

```yaml
dsh-power-loss-split:
  rulesFile: ./custom-power-loss-rules.yaml
  disabledRules:
    - PL-005
```

Toutes les options et exemples YAML figurent dans [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et restrictions connues

- **Hors ligne et lecture seule** : Déclare `network: false`, `writes: []` et `external: []`—aucun appel réseau ni écriture disque.
- **Plafond de gravité** : Sans texte intégral de DL/T 686-2018, aucune règle n'émet `error` ; le maximum est `warn`.
- **Périmètre des données** : Vérifie uniquement la cohérence numérique ; ne détecte pas les erreurs de rapport TC/TP, fraudes ou relevés manquants.
- **Sécurité** : Signalez toute vulnérabilité via [SECURITY.md](SECURITY.md).

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`)
- **Node.js** : `^24.22.3 || >=26.13.1`
- **Gestionnaire de paquets** : `pnpm@11.28.5`
- **Plateformes** : Windows, macOS, Linux (ESM pur, zéro dépendance runtime)

## Extensions et utilisation avancée

- **Jeux de règles par niveau de tension** : Maintenez des fichiers YAML distincts pour les départs 10 kV et les zones basse tension via `rulesFile`.
- **Suivi du déséquilibre triphasé** : Ajoutez les valeurs des phases A/B/C et configurez `maxUnbalancePercent` pour activer `PL-005`.
- **Dépannage** : Consultez [TROUBLESHOOTING.md](TROUBLESHOOTING.md) pour le schéma et les arrondis.

## FAQ

**Pourquoi 3 règles sont-elles ignorées sur l'exemple ?**
`PL-003` et `PL-005` sont des KPI internes fixés à `0` par défaut ; les règles dont les champs optionnels sont absents sont aussi ignorées.

**Comment gérer les écarts d'arrondi sur le taux de pertes ?**
`PL-002` utilise `tolerancePoints: 0.01` par défaut. Ajustez `tolerancePoints` ou `toleranceKwh` dans votre `rulesFile`.

**Puis-je fournir directement un fichier Excel ?**
L'outil lit directement JSON ou YAML ; convertissez Excel/CSV en JSON dans DSH avant d'appeler `power_loss_split`.

## Écosystème et interopérabilité

`dsh-power-loss-split` appartient à la famille de plugins DeepSeek Harness de PerryLink et complète `dsh-power-ticket-check` et `dsh-forecast-penalty`. Liste complète dans [docs/family.md](docs/family.md).

## Développement et licence

Installez les dépendances, compilez et lancez toute la suite de vérification :

```bash
pnpm install
pnpm run build
pnpm run check
```

Historique des versions dans [CHANGELOG.md](CHANGELOG.md). Sous licence [Apache-2.0](LICENSE).
