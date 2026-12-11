# Finanças BI

Aplicação web de controle financeiro pessoal e análise por categoria, com importação e exportação CSV compatível com Excel e Power BI, gráficos interativos (Chart.js), indicadores automáticos e script analítico em Python CLI.

Demo online: https://rafel057.github.io/financas-bi-dashboard/

---

## Visão geral

O projeto reúne uma interface web estática (persistida em `localStorage`, sem necessidade de backend) e um relatório em linha de comando escrito apenas com a biblioteca padrão do Python 3. O formato de dados foi estruturado para facilitar a integração direta com planilhas do Excel PT-BR, modelos no Power BI e rotinas de análise em Python.

### Funcionalidades

- **Indicadores principais (KPIs):** saldo atual (superávit ou déficit), receitas no período, despesas no período e taxa de economia (%) com barra de progresso e classificação de meta.
- **Filtros em tempo real:** seleção por mês (`MMM/AAAA`), tipo (`Receitas` ou `Despesas`), categoria, pesquisa textual e ordenação do histórico de lançamentos.
- **Gráficos interativos (Chart.js 4.4.7):**
  - **Despesas por categoria:** alternância entre gráfico de rosca e barras horizontais, com valores em `R$` e participação percentual no tooltip.
  - **Evolução mensal:** comparativo de receitas e despesas em barras ou linha, acompanhado pela curva de saldo líquido.
- **Análise automática:**
  - **Concentração de gastos:** alerta quando uma única categoria ultrapassa 35% das despesas.
  - **Regra 50-30-20:** distribuição percentual entre essenciais (<= 50%), desejos (<= 30%) e poupança (>= 20%).
  - **Detecção de outliers:** identifica despesas individuais acima de 2x a média histórica da própria categoria.
  - **Projeção de saldo:** estimativa linear para 6 e 12 meses com base na média líquida mensal.
  - **Comentário via Gemini API (opcional):** integração opcional client-side (chave armazenada apenas em `sessionStorage`) para gerar um resumo textual dos indicadores agregados.
- **Importação e exportação CSV (Excel e Power BI):**
  - Exportação em UTF-8 com BOM (`\uFEFF`), delimitador `;` e decimais com vírgula (`1250,50`) para abertura correta no Excel PT-BR e Power BI.
  - Importação com detecção automática de separador (`;` ou `,`), datas em `AAAA-MM-DD` ou `DD/MM/AAAA`, números em formato brasileiro (`1.250,50`) ou internacional (`1250.50`), e opções para mesclar ou substituir a base atual.
- **Tema claro e modo escuro:** interface clara como padrão, com alternância para modo escuro fosco e atualização automática da paleta dos gráficos.
- **Base de exemplo inclusa:** 53 lançamentos distribuídos em 6 meses (Jul/2026 a Dez/2026), restauráveis a qualquer momento pelo botão `Resetar`.

---

## Estrutura do projeto

```text
financas-bi-dashboard/
├── index.html                        # Estrutura do painel e modais
├── styles.css                        # Folha de estilos (tema claro padrão e modo escuro)
├── app.js                            # Estado, filtros, KPIs, Chart.js, CSV e análise automática
├── analytics/
│   └── relatorio_financeiro.py       # Script CLI em Python (apenas stdlib) para leitura de CSV
├── sample_data/
│   └── transacoes_exemplo.csv        # Base de exemplo com 53 transações (6 meses)
├── .gitignore
└── README.md
```

---

## Como executar

### 1. Painel web

Acesse a versão publicada em https://rafel057.github.io/financas-bi-dashboard/ ou execute localmente:

```bash
git clone https://github.com/rafel057/financas-bi-dashboard.git
cd financas-bi-dashboard

# Servidor estático local (opcional; também funciona abrindo index.html diretamente)
python -m http.server 8000
```

Abra `http://localhost:8000` no navegador.

### 2. Script analítico Python (CLI)

O script `analytics/relatorio_financeiro.py` utiliza apenas a biblioteca padrão do Python 3 e processa qualquer arquivo CSV exportado pelo painel ou localizado em `sample_data/`:

```bash
# Exibir relatório completo no terminal
python analytics/relatorio_financeiro.py sample_data/transacoes_exemplo.csv

# Salvar relatório em arquivo texto ou Markdown
python analytics/relatorio_financeiro.py sample_data/transacoes_exemplo.csv --saida relatorio_mensal.txt

# Exportar indicadores estruturados em JSON
python analytics/relatorio_financeiro.py sample_data/transacoes_exemplo.csv --json
```

---

## Esquema CSV

Exemplo do formato gerado na exportação e aceito na importação:

```csv
id;data;descricao;tipo;categoria;valor;metodo_pagamento
TRX-001;2026-07-05;Bolsa Estágio Dados & BI;Receita;Salário / Estágio;2400,00;Transferência
TRX-002;2026-07-06;Aluguel + Condomínio;Despesa;Moradia;1050,00;Pix
```

| Coluna | Formato aceito | Descrição |
| :--- | :--- | :--- |
| `id` | Texto (opcional) | Identificador do lançamento |
| `data` | `AAAA-MM-DD` ou `DD/MM/AAAA` | Data da transação |
| `descricao` | Texto | Descrição do lançamento |
| `tipo` | `Receita` ou `Despesa` | Natureza da movimentação |
| `categoria` | Texto | Categoria financeira (Moradia, Alimentação, Estudos, Freelance, etc.) |
| `valor` | `1250,50` ou `1250.50` | Valor numérico positivo |
| `metodo_pagamento` | Texto (opcional) | Pix, Cartão de Crédito, Cartão de Débito, Transferência, Boleto ou Dinheiro |

---

## Tecnologias utilizadas

- **Frontend:** HTML5, CSS3 (Custom Properties, Grid e Flexbox) e JavaScript ES6+ sem frameworks
- **Gráficos:** Chart.js 4.4.7 via jsDelivr CDN
- **Tipografia:** Inter e IBM Plex Mono (`tabular-nums` para valores em `R$`)
- **CLI Analítico:** Python 3 (stdlib: `argparse`, `csv`, `dataclasses`, `datetime`, `json`, `pathlib`, `unicodedata`)
- **Integração opcional:** Google Gemini API (`gemini-2.5-flash`) via chamada REST direta do navegador

---

## Licença

Projeto desenvolvido para portfólio em Análise de Dados e Business Intelligence. Livre para estudo e adaptação.
