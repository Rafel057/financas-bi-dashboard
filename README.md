# 📊 Finanças BI Dashboard

**Painel Financeiro Pessoal & Business Intelligence com CSV/Excel/Power BI, Gráficos Interativos, Insights Inteligentes e Script Analítico em Python.**

[![Live Demo](https://img.shields.io/badge/Demo%20Online-GitHub%20Pages-10b981?style=for-the-badge&logo=github)](https://rafel057.github.io/financas-bi-dashboard/)
[![Chart.js](https://img.shields.io/badge/Chart.js-4.4.7-38bdf8?style=for-the-badge&logo=chartdotjs&logoColor=white)](https://www.chartjs.org/)
[![Python](https://img.shields.io/badge/Python%20CLI-Stdlib%20Only-fbbf24?style=for-the-badge&logo=python&logoColor=black)](analytics/relatorio_financeiro.py)
[![Excel & Power BI](https://img.shields.io/badge/CSV-Excel%20%26%20Power%20BI-22c55e?style=for-the-badge)](sample_data/transacoes_exemplo.csv)

> 🔗 **Acesse o painel ao vivo:** [https://rafel057.github.io/financas-bi-dashboard/](https://rafel057.github.io/financas-bi-dashboard/)

---

## ✨ Visão Geral

O **Finanças BI Dashboard** combina um painel web executivo (sem backend obrigatório, persistido em `localStorage`) com um motor analítico em linha de comando feito em **Python puro (apenas biblioteca padrão)**. Ele foi projetado para conectar controle financeiro pessoal ao ecossistema real de dados (**Excel**, **Power BI** e **Python**).

### Principais Funcionalidades

- **📈 4 Cartões de KPIs Dinâmicos:** Saldo Atual (Superávit/Déficit), Receitas do Período, Despesas do Período e **Taxa de Economia (%)** com indicador semântico de saúde financeira e barra de progresso.
- **🔎 Filtros Interativos em Tempo Real:** Filtro por mês (`MMM/AAAA`), tipo (`Todos` / `Receitas` / `Despesas`), categoria, busca textual instantânea e ordenação da tabela.
- **📊 2 Gráficos Interativos (Chart.js 4.4):**
  - **Despesas por Categoria:** alternância entre gráfico de **Rosca (Doughnut)** e **Barras horizontais**, com tooltips em `R$` e participação percentual.
  - **Evolução Mensal (Receitas vs. Despesas):** alternância entre **Barras** e **Linha**, incluindo curva de **Saldo Líquido**.
- **🧠 Painel de Insights Inteligentes (Motor BI Automático):**
  - **Concentração de Gastos:** dispara alerta quando uma única categoria ultrapassa **35%** das despesas.
  - **Regra 50-30-20:** mede visualmente a distribuição entre Essenciais (≤ 50%), Desejos (≤ 30%) e Poupança (≥ 20%).
  - **Detecção de Anomalias (Outliers):** sinaliza despesas individuais acima de **2× a média** histórica da própria categoria.
  - **Projeção de Reserva:** estima o acúmulo linear para **6 e 12 meses** com base no superávit médio mensal.
  - **Consultor Gemini AI (Opcional):** permite informar uma chave da API Google Gemini (armazenada apenas em `sessionStorage`) para gerar um parecer executivo personalizado diretamente no navegador.
- **📁 Importação e Exportação CSV Real (Excel & Power BI):**
  - Exportação em **UTF-8 com BOM (`\uFEFF`)** e delimitador `;` com valores em padrão brasileiro (`1250,50`) para abrir com acentuação e números corretos no Excel PT-BR e Power BI.
  - Importação inteligente com **detecção automática de separador (`;` ou `,`)**, suporte a datas `AAAA-MM-DD` ou `DD/MM/AAAA`, valores `1.250,50` ou `1250.50`, além de modos **Mesclar** ou **Substituir**.
- **🌓 Tema Escuro Executivo (Padrão) & Tema Claro:** alternância instantânea com atualização automática das cores dos gráficos.
- **🇧🇷 Dataset Demonstrativo Realista:** já vem populado com 6 meses de transações brasileiras (*Bolsa Estágio, Freelance, Rendimentos, Moradia, Alimentação, Transporte, Estudos, Lazer, Assinaturas e Saúde*) + botão **Resetar Demo**.

---

## 🗂️ Estrutura do Projeto

```text
financas-bi-dashboard/
├── index.html                        # Estrutura semântica do dashboard e modais
├── styles.css                        # Design executivo fintech/BI (Dark & Light)
├── app.js                            # Estado, KPIs, Chart.js, ETL CSV, Insights & Gemini AI
├── analytics/
│   └── relatorio_financeiro.py       # Script CLI em Python (stdlib) para análise de CSV
├── sample_data/
│   └── transacoes_exemplo.csv        # Base de exemplo PT-BR (53 transações em 6 meses)
├── .gitignore
└── README.md
```

---

## 🚀 Como Usar

### 1. Dashboard Web (Navegador)

Você pode abrir diretamente a versão online em [https://rafel057.github.io/financas-bi-dashboard/](https://rafel057.github.io/financas-bi-dashboard/) ou executar localmente:

```bash
# Clone o repositório
git clone https://github.com/rafel057/financas-bi-dashboard.git
cd financas-bi-dashboard

# Suba um servidor estático local com Python (opcional, também funciona abrindo index.html)
python -m http.server 8000
```

Depois acesse `http://localhost:8000` no navegador.

### 2. Script Analítico Python (CLI)

O script `analytics/relatorio_financeiro.py` usa **apenas a biblioteca padrão do Python 3** (zero dependências externas) e lê diretamente qualquer CSV exportado pelo dashboard ou pela pasta `sample_data/`:

```bash
# Gerar relatório executivo completo no terminal
python analytics/relatorio_financeiro.py sample_data/transacoes_exemplo.csv

# Salvar relatório em arquivo texto/Markdown
python analytics/relatorio_financeiro.py sample_data/transacoes_exemplo.csv --saida relatorio_mensal.txt

# Exportar métricas estruturadas em JSON (integração com pipelines)
python analytics/relatorio_financeiro.py sample_data/transacoes_exemplo.csv --json
```

---

## 📋 Esquema CSV (Compatível com Excel & Power BI)

O formato padrão utilizado na exportação e aceito na importação segue o esquema abaixo:

```csv
id;data;descricao;tipo;categoria;valor;metodo_pagamento
TRX-001;2026-07-05;Bolsa Estágio Dados & BI;Receita;Salário / Estágio;2400,00;Transferência
TRX-002;2026-07-06;Aluguel + Condomínio;Despesa;Moradia;1050,00;Pix
```

| Coluna | Formato Aceito | Descrição |
| :--- | :--- | :--- |
| `id` | Texto (opcional) | Identificador único do lançamento |
| `data` | `AAAA-MM-DD` ou `DD/MM/AAAA` | Data da transação |
| `descricao` | Texto | Descrição clara do lançamento |
| `tipo` | `Receita` ou `Despesa` | Natureza financeira da movimentação |
| `categoria` | Texto | Categoria (Moradia, Alimentação, Estudos, Freelance, etc.) |
| `valor` | `1250,50` ou `1250.50` | Valor numérico positivo |
| `metodo_pagamento` | Texto (opcional) | Pix, Cartão de Crédito, Débito, Transferência, Boleto |

---

## 🛠️ Stack Tecnológica

- **Frontend:** HTML5 Semântico, CSS3 (Custom Properties, Grid/Flexbox, Tema Dark/Light), JavaScript ES6+ Vanilla
- **Visualização de Dados:** Chart.js 4.4.7 via jsDelivr CDN
- **Tipografia:** Plus Jakarta Sans, Inter & JetBrains Mono (`tabular-nums` para moedas em `R$`)
- **Analytics CLI:** Python 3 (stdlib: `argparse`, `csv`, `dataclasses`, `datetime`, `json`, `pathlib`, `unicodedata`)
- **IA Opcional:** Google Gemini API (`gemini-2.5-flash`) via REST client-side

---

## 📄 Licença

Projeto desenvolvido para portfólio de **Análise de Dados & Business Intelligence**. Sinta-se livre para estudar, adaptar e evoluir.
