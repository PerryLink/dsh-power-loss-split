# dsh-power-loss-split

![dsh-power-loss-split tool card](docs/assets/dsh-power-loss-split-tool-card-2026-12-13.png)

**Português** | [中文](README.md) | [English](README-en.md) | [Español](README-es.md) | [हिन्दी](README-hi.md)

Plugin de verificação de divisão e rateio de perdas de linha elétrica para DeepSeek Harness (DSH), baseado em DL/T 686-2018 e GB/T 8170-2008. Verifica a conservação de energia, consistência de arredondamento, faixas de taxa de perda e equilíbrio do rateio entre trechos/clientes.

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **5,716** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-power-loss-split); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## O que resolve

Quando equipes de operação elétrica distribuem perdas de linha entre troncos, alimentadores e unidades consumidoras, erros de arredondamento ou taxas atípicas podem gerar divergências contábeis difíceis de auditar. O `dsh-power-loss-split` valida arquivos estruturados com regras reproduzíveis (`PL-001`–`PL-005`) e retorna achados com severidade `error`, `warn` ou `info`.

## Instalação

```bash
dsh plugin --profile <name> add dsh-power-loss-split
```

## Início rápido

![dsh-power-loss-split quickstart](docs/assets/quickstart.png)

Execute a amostra incluída:

```bash
node samples/quickstart/run.mjs
```

Com a entrada `samples/quickstart/input/PL-001-unsafe.json`, o comando retorna `2 issue(s) — error 0, warn 2, info 0` e `skipped: 3`.

## Como funciona

![dsh-power-loss-split flow](docs/assets/dsh-power-loss-split-flow-v5-light.svg)

A ferramenta `power_loss_split` aceita `file` ou `material`, além de `rulesFile` e `only` opcionais. Ela avalia o conjunto de regras de cálculo e retorna um relatório JSON com os problemas detectados, a regra acionada, o campo afetado e a sugestão de correção.

## Regras integradas

| Regra | Descrição | Parâmetros-chave |
| --- | --- | --- |
| `PL-001` | Conservação de energia e fechamento do rateio | `toleranceKwh: 0`, `tolerancePoints: 0.01` |
| `PL-002` | Consistência de arredondamento conforme GB/T 8170-2008 | `tolerancePoints: 0.01` |
| `PL-003` | Verificação de faixa da taxa de perda | `[minRate, maxRate]` |
| `PL-004` | Integridade de campos e valores numéricos de rateio | Valores não negativos e consistência |
| `PL-005` | Controle de desequilíbrio do rateio | `maxUnbalancePercent` |

## Referência de ferramentas

| Ferramenta | Parâmetros | Função |
| --- | --- | --- |
| `power_loss_split` | `file` / `material`, `rulesFile`, `only` | Verifica registros de rateio de perdas de linha conforme as regras configuradas |

## Configuração

| Chave | Padrão | Descrição |
| --- | --- | --- |
| `rulesFile` | — | Caminho para um arquivo de regras personalizado que estende ou substitui as regras padrão |
| `disabledRules` | `[]` | Lista de IDs de regras desativadas |
| `onlyRules` | `[]` | Executa apenas os IDs de regras especificados |
| `skipNotes` | `false` | Omite notas informativas (`info`) da saída |
| `timeoutMs` | `120000` | Tempo limite de execução em milissegundos |

## Limitações conhecidas

- As normas DL/T 686-2018 e GB/T 8170-2008 servem como referência técnica; o texto oficial completo não é distribuído com o pacote.
- Os resultados não substituem a revisão jurídica nem o fechamento oficial de medição da concessionária.
- Na amostra rápida, regras são ignoradas (`skipped: 3`) quando campos opcionais não estão presentes na entrada.

## Compatibilidade

- DeepSeek Harness (DSH): `>=0.4.0-alpha.1 <0.5.0-0`
- Node.js: `>=24.9.0 <25`
- Gerenciador de pacotes: `pnpm@11.7.0`

## Perguntas frequentes

**Por que algumas regras aparecem em `skipped`?**  
Quando o JSON de entrada não possui os campos exigidos por uma regra opcional, o motor a ignora e registra em `skipped` em vez de interromper a verificação.

**Posso ajustar os limites de tolerância?**  
Sim. Use `rulesFile` para configurar seus próprios valores de `toleranceKwh`, `tolerancePoints`, `[minRate, maxRate]` ou `maxUnbalancePercent`.

## Ecossistema

Relacionado a `dsh-power-ticket-check` e `dsh-forecast-penalty`. Veja o catálogo de 99 plugins em `docs/family.md`.

## Licença

Apache-2.0
