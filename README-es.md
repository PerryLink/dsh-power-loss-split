# dsh-power-loss-split

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC predeterminado de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local de solo lectura sin conexión
<!-- /automd:compat -->

## Descripción general

`dsh-power-loss-split` es un plugin de verificación sin conexión para DeepSeek Harness (DSH) que revisa hojas de desglose y evaluación de pérdidas de energía en redes eléctricas (JSON/YAML). Comprueba el balance entre energía suministrada y vendida, la aritmética de la tasa de pérdidas y la suma de puntos de medición, y admite comprobaciones opcionales definidas por la empresa eléctrica para bandas de pérdidas y desequilibrio trifásico.

> **Aviso de normas y alcance**: Las reglas integradas siguen los principios públicos de cálculo de DL/T 686-2018 y GB/T 8170-2008. Dado que los textos completos no son de distribución libre ni se incluyen literalmente, todas las severidades tienen tope en `warn` e `info`. Las bandas objetivo (`PL-003`) y el límite de desequilibrio trifásico (`PL-005`) son métricas internas en `0` por defecto (omitidas). Los hallazgos señalan discrepancias aritméticas y no constituyen dictámenes regulatorios formales.

![Tarjeta de herramienta dsh-power-loss-split](docs/assets/dsh-power-loss-split-tool-card-2026-12-13.png)

## Inicio rápido

1. Instala y habilita el plugin en DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-power-loss-split
```

### Prueba esto primero tras instalar

> Ejecuta esta comprobación con el ejemplo incluido y dime cuántos problemas encontró y de qué gravedad son.

*(Ejemplo incluido: `samples/quickstart/input/PL-001-unsafe.json`)*

2. Ejecuta el ejemplo incluido (`samples/quickstart/input/PL-001-unsafe.json`) en el chat o mediante el script local:

```bash
node samples/quickstart/run.mjs
```

Salida esperada: `2 issue(s) — error 0, warn 2, info 0` y `skipped: 3`.

![Resultado de inicio rápido](docs/assets/quickstart.png)

## Capacidades principales

- **Balance energético y tasa de pérdidas (`PL-001`, `PL-002`)**: Verifica `supplied − sold = loss` (`toleranceKwh: 0`) y `loss / supplied × 100 = lossRate` (`tolerancePoints: 0.01`).
- **Consistencia de puntos de medición (`PL-004`)**: Confirma que la suma de medidores individuales concuerda con la energía total vendida o suministrada.
- **Umbrales internos opcionales (`PL-003`, `PL-005`)**: Permite configurar `[minRate, maxRate]` y `maxUnbalancePercent` en un `rulesFile` personalizado.
- **Filtrado por ejecución**: Acepta `rulesFile` y `only` en cada invocación para auditorías focalizadas por circuito o transformador.

## Cómo funciona

El plugin lee una hoja local JSON/YAML (o un objeto `material` en línea) en modo sin conexión y solo lectura, evalúa el paquete de reglas YAML activo y devuelve el informe graduado y los elementos omitidos a la tarjeta de herramientas de DSH.

![Diagrama de flujo dsh-power-loss-split](docs/assets/dsh-power-loss-split-flow-v5-light.svg)

## Comandos, herramientas e interfaz

Registra 1 herramienta de solo lectura en DeepSeek Harness:

| Herramienta | Entradas | Resumen de salida |
|---|---|---|
| `power_loss_split` | `file` o `material` (uno obligatorio), `rulesFile` y `only` opcionales | `issueCount`, conteo por gravedad (`error` / `warn` / `info`), detalles de discrepancia y lista `skipped` |

Consulta el esquema completo y las 5 reglas en [docs/configuration.md](docs/configuration.md).

## Configuración

Las tres reglas aritméticas (`PL-001`, `PL-002`, `PL-004`) funcionan sin configuración adicional. Usa `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` o `timeoutMs` (por defecto `120000` ms) para activar umbrales internos o ajustar tolerancias:

```yaml
dsh-power-loss-split:
  rulesFile: ./custom-power-loss-rules.yaml
  disabledRules:
    - PL-005
```

Todas las opciones y ejemplos YAML están en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y solo lectura**: Declara `network: false`, `writes: []` y `external: []`—sin tráfico externo ni escrituras en disco.
- **Tope de gravedad**: Sin texto literal de DL/T 686-2018, ninguna regla emite `error`; el máximo es `warn`.
- **Alcance de entrada**: Valida solo coherencia numérica; no detecta errores físicos de relación CT/PT, hurtos ni lecturas omitidas.
- **Política de seguridad**: Reporta vulnerabilidades mediante [SECURITY.md](SECURITY.md).

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC predeterminado de `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gestor de paquetes**: `pnpm@11.28.5`
- **Plataformas**: Windows, macOS y Linux (ESM puro, cero dependencias en tiempo de ejecución)

## Extensiones y uso avanzado

- **Paquetes por nivel de tensión**: Mantén YAML separados para circuitos de 10 kV y áreas de baja tensión pasando `rulesFile` en cada ejecución.
- **Monitoreo de desequilibrio trifásico**: Incluye valores de fases A/B/C en la entrada y configura `maxUnbalancePercent` para activar `PL-005`.
- **Solución de problemas**: Consulta [TROUBLESHOOTING.md](TROUBLESHOOTING.md) para esquemas y redondeo.

## Preguntas frecuentes

**¿Por qué se omiten 3 reglas en el ejemplo inicial?**
`PL-003` y `PL-005` son KPI internos con umbral `0` por defecto; además se omiten las reglas cuyos campos opcionales no aparecen en el ejemplo.

**¿Cómo gestionar diferencias de redondeo en la tasa de pérdidas?**
`PL-002` usa `tolerancePoints: 0.01` por defecto. Ajusta `tolerancePoints` o `toleranceKwh` en tu `rulesFile`.

**¿Se puede pasar directamente una hoja de Excel?**
La herramienta lee JSON o YAML directamente; convierte Excel o CSV a JSON dentro de DSH antes de invocar `power_loss_split`.

## Ecosistema e interoperabilidad

`dsh-power-loss-split` forma parte de la familia de plugins DeepSeek Harness de PerryLink y se complementa con `dsh-power-ticket-check` y `dsh-forecast-penalty`. Lista completa en [docs/family.md](docs/family.md).

## Desarrollo y licencia

Instala dependencias, compila y ejecuta la verificación completa:

```bash
pnpm install
pnpm run build
pnpm run check
```

Consulta [CHANGELOG.md](CHANGELOG.md) para el historial de versiones. Publicado bajo licencia [Apache-2.0](LICENSE).
