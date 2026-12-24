# dsh-power-loss-split

![dsh-power-loss-split tool card](docs/assets/dsh-power-loss-split-tool-card-2026-12-13.png)

**Español** | [中文](README.md) | [English](README-en.md) | [Português](README-pt.md) | [हिन्दी](README-hi.md)

Plugin de verificación de división y reparto de pérdidas de línea eléctrica para DeepSeek Harness (DSH), basado en DL/T 686-2018 y GB/T 8170-2008. Comprueba la conservación de energía, coherencia de redondeo, rangos de tasa de pérdida y equilibrio de reparto entre tramos/clientes.

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **5,716** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-power-loss-split); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Qué resuelve

Cuando los equipos de operación eléctrica reparten pérdidas de línea entre líneas troncales, alimentadores y usuarios, los errores de redondeo o las tasas atípicas pueden generar diferencias contables difíciles de auditar. `dsh-power-loss-split` valida archivos de reparto estructurados mediante reglas reproducibles (`PL-001`–`PL-005`) y devuelve hallazgos estructurados con nivel `error`, `warn` o `info`.

## Instalación

```bash
dsh plugin --profile <name> add dsh-power-loss-split
```

## Inicio rápido

![dsh-power-loss-split quickstart](docs/assets/quickstart.png)

Ejecuta la muestra integrada:

```bash
node samples/quickstart/run.mjs
```

Con la entrada `samples/quickstart/input/PL-001-unsafe.json`, el comando devuelve `2 issue(s) — error 0, warn 2, info 0` y `skipped: 3`.

## Cómo funciona

![dsh-power-loss-split flow](docs/assets/dsh-power-loss-split-flow-v5-light.svg)

La herramienta `power_loss_split` acepta `file` o `material`, además de `rulesFile` y `only` opcionales. Evalúa el conjunto de reglas de cálculo y devuelve un informe JSON con los problemas detectados, la regla activada, el campo afectado y la sugerencia de corrección.

## Reglas integradas

| Regla | Descripción | Parámetros clave |
| --- | --- | --- |
| `PL-001` | Conservación de energía y cuadre de reparto | `toleranceKwh: 0`, `tolerancePoints: 0.01` |
| `PL-002` | Coherencia de redondeo según GB/T 8170-2008 | `tolerancePoints: 0.01` |
| `PL-003` | Comprobación de rango de tasa de pérdida | `[minRate, maxRate]` |
| `PL-004` | Integridad de campos y valores numéricos de reparto | Valores no negativos y consistencia |
| `PL-005` | Control de desequilibrio de reparto | `maxUnbalancePercent` |

## Referencia de herramientas

| Herramienta | Parámetros | Función |
| --- | --- | --- |
| `power_loss_split` | `file` / `material`, `rulesFile`, `only` | Verifica los registros de reparto de pérdidas de línea según las reglas configuradas |

## Configuración

| Clave | Predeterminado | Descripción |
| --- | --- | --- |
| `rulesFile` | — | Ruta a un archivo de reglas personalizado que amplía o reemplaza las reglas integradas |
| `disabledRules` | `[]` | Lista de IDs de reglas deshabilitadas |
| `onlyRules` | `[]` | Ejecuta únicamente los IDs de reglas especificados |
| `skipNotes` | `false` | Omite la salida de notas informativas (`info`) |
| `timeoutMs` | `120000` | Tiempo máximo de ejecución en milisegundos |

## Limitaciones conocidas

- Las normas DL/T 686-2018 y GB/T 8170-2008 se utilizan como referencia técnica; el texto oficial completo no se incluye en el paquete.
- Los resultados no sustituyen la revisión legal ni la conciliación oficial de medición de la compañía eléctrica.
- En el ejemplo rápido se omiten reglas (`skipped: 3`) cuando faltan campos opcionales en la entrada.

## Compatibilidad

- DeepSeek Harness (DSH): `>=0.4.0-alpha.1 <0.5.0-0`
- Node.js: `>=24.9.0 <25`
- Gestor de paquetes: `pnpm@11.7.0`

## Preguntas frecuentes

**¿Por qué aparecen reglas en `skipped`?**  
Cuando la entrada JSON no incluye los campos requeridos por una regla opcional, el motor la omite y lo indica en `skipped` en lugar de fallar.

**¿Puedo ajustar los umbrales de tolerancia?**  
Sí. Usa `rulesFile` para definir tus propios valores de `toleranceKwh`, `tolerancePoints`, `[minRate, maxRate]` o `maxUnbalancePercent`.

## Ecosistema

Relacionado con `dsh-power-ticket-check` y `dsh-forecast-penalty`. Consulta el catálogo de 99 plugins en `docs/family.md`.

## Licencia

Apache-2.0
