# dsh-power-loss-split

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC padrão da `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local somente leitura e offline
<!-- /automd:compat -->

## Visão geral

`dsh-power-loss-split` é um plugin offline de verificação para DeepSeek Harness (DSH) voltado a planilhas de rateio e avaliação de perdas em redes elétricas (JSON/YAML). Ele verifica o balanço entre energia fornecida e vendida, a aritmética da taxa de perdas e a soma dos pontos de medição, além de suportar faixas internas de taxa de perdas e desequilíbrio trifásico.

> **Aviso de normas e limites**: As regras embutidas seguem princípios públicos de cálculo alinhados à DL/T 686-2018 e GB/T 8170-2008. Como os textos integrais não são distribuídos livremente nem incluídos literalmente, todas as severidades têm teto em `warn` e `info`. As faixas de perdas (`PL-003`) e o limite trifásico (`PL-005`) são KPIs internos definidos como `0` por padrão (ignorados). Os achados apontam apenas divergências aritméticas e não constituem parecer regulatório formal.

![Cartão da ferramenta dsh-power-loss-split](docs/assets/dsh-power-loss-split-tool-card-2026-12-13.png)

## Início rápido

1. Instale e ative o plugin no DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-power-loss-split
```

### Experimente logo após instalar

> Execute esta verificação no exemplo incluído e informe quantos problemas foram encontrados e seus níveis de severidade.

*(Exemplo incluído: `samples/quickstart/input/PL-001-unsafe.json`)*

2. Execute o exemplo (`samples/quickstart/input/PL-001-unsafe.json`) no chat ou rode o script local:

```bash
node samples/quickstart/run.mjs
```

Saída esperada: `2 issue(s) — error 0, warn 2, info 0` e `skipped: 3`.

![Resultado de início rápido](docs/assets/quickstart.png)

## Recursos principais

- **Balanço energético e taxa de perdas (`PL-001`, `PL-002`)**: Valida `supplied − sold = loss` (`toleranceKwh: 0`) e `loss / supplied × 100 = lossRate` (`tolerancePoints: 0.01`).
- **Consistência de pontos de medição (`PL-004`)**: Confirma que a soma dos medidores individuais fecha com o total vendido ou fornecido.
- **Limites internos opcionais (`PL-003`, `PL-005`)**: Permite configurar `[minRate, maxRate]` e `maxUnbalancePercent` em um `rulesFile` próprio.
- **Filtragem por chamada**: Aceita `rulesFile` e `only` por execução para auditorias direcionadas por alimentador ou área de transformador.

## Como funciona

O plugin lê uma planilha local JSON/YAML (ou objeto `material` inline) em modo offline somente leitura, avalia o pacote YAML ativo e retorna o relatório classificado e a lista de regras ignoradas no cartão de ferramentas do DSH.

![Fluxograma dsh-power-loss-split](docs/assets/dsh-power-loss-split-flow-v5-light.svg)

## Comandos, ferramentas e interface

Registra 1 ferramenta somente leitura no DeepSeek Harness:

| Ferramenta | Entradas | Resumo de saída |
|---|---|---|
| `power_loss_split` | `file` ou `material` (um obrigatório), `rulesFile` e `only` opcionais | `issueCount`, contagem por severidade (`error` / `warn` / `info`), detalhes e lista `skipped` |

Veja o esquema completo e as 5 regras em [docs/configuration.md](docs/configuration.md).

## Configuração

As três regras aritméticas (`PL-001`, `PL-002`, `PL-004`) funcionam de imediato. Configure `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` ou `timeoutMs` (padrão `120000` ms) para habilitar limites internos ou ajustar tolerâncias:

```yaml
dsh-power-loss-split:
  rulesFile: ./custom-power-loss-rules.yaml
  disabledRules:
    - PL-005
```

Todas as opções e exemplos YAML estão em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Offline e somente leitura**: Declara `network: false`, `writes: []` e `external: []`—sem conexões externas nem escrita em disco.
- **Teto de severidade**: Sem o texto literal da DL/T 686-2018, nenhuma regra emite `error`; divergências chegam no máximo a `warn`.
- **Escopo de entrada**: Valida apenas consistência numérica; não detecta erros físicos de relação TC/TP, furtos ou falhas de leitura.
- **Política de segurança**: Relate vulnerabilidades em [SECURITY.md](SECURITY.md).

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC padrão da `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gerenciador de pacotes**: `pnpm@11.28.5`
- **Plataformas**: Windows, macOS e Linux (ESM puro, zero dependências em runtime)

## Extensões e uso avançado

- **Pacotes por nível de tensão**: Mantenha YAMLs separados para alimentadores de 10 kV e áreas de baixa tensão via `rulesFile`.
- **Monitoramento de desequilíbrio trifásico**: Inclua leituras das fases A/B/C e configure `maxUnbalancePercent` para ativar `PL-005`.
- **Solução de problemas**: Consulte [TROUBLESHOOTING.md](TROUBLESHOOTING.md) para detalhes de formato e arredondamento.

## Perguntas frequentes

**Por que 3 regras são ignoradas no exemplo inicial?**
`PL-003` e `PL-005` são KPIs internos com limite `0` por padrão; regras cujos campos opcionais não existem no exemplo também são ignoradas.

**Como lidar com diferenças de arredondamento na taxa de perdas?**
`PL-002` usa `tolerancePoints: 0.01` por padrão. Ajuste `tolerancePoints` ou `toleranceKwh` em um `rulesFile` customizado.

**Posso enviar uma planilha Excel diretamente?**
A ferramenta lê JSON ou YAML diretamente; converta Excel/CSV para JSON no DSH antes de chamar `power_loss_split`.

## Ecossistema e interoperabilidade

`dsh-power-loss-split` integra a família de plugins DeepSeek Harness da PerryLink e atua em conjunto com `dsh-power-ticket-check` e `dsh-forecast-penalty`. Lista completa em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

Instale dependências, compile e execute toda a suíte de verificação:

```bash
pnpm install
pnpm run build
pnpm run check
```

Veja [CHANGELOG.md](CHANGELOG.md) para o histórico de versões. Licenciado sob [Apache-2.0](LICENSE).
