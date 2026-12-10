#!/usr/bin/env python3
"""
Finanças BI — Motor de Relatório Financeiro via CLI (somente biblioteca padrão Python)

Lê arquivos CSV exportados pelo Finanças BI Dashboard (ou Excel/Power BI),
detecta automaticamente o delimitador (';' ou ',') e UTF-8 com BOM, e gera:
  - Resumo executivo (Receitas, Despesas, Saldo e Taxa de Economia)
  - Evolução mensal (Receitas, Despesas, Saldo e Taxa de Economia por mês)
  - Quebra de despesas por categoria com alerta de concentração (> 35%)
  - Diagnóstico pela Regra 50-30-20
  - Detecção de outliers (despesas individuais > 2x a média da categoria)
  - Projeção linear de reserva para 6 e 12 meses

Uso:
    python analytics/relatorio_financeiro.py sample_data/transacoes_exemplo.csv
    python analytics/relatorio_financeiro.py sample_data/transacoes_exemplo.csv --saida relatorio.md
"""

from __future__ import annotations

import argparse
import csv
import io
import json
import sys
import unicodedata
from collections import defaultdict
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path
from typing import Dict, List, Optional, Tuple

CATEGORIAS_ESSENCIAIS = {
    "Moradia",
    "Alimentação",
    "Transporte",
    "Estudos",
    "Saúde",
}

MESES_PT = [
    "Jan", "Fev", "Mar", "Abr", "Mai", "Jun",
    "Jul", "Ago", "Set", "Out", "Nov", "Dez",
]


@dataclass
class Transacao:
    id: str
    data: str  # YYYY-MM-DD
    descricao: str
    tipo: str  # Receita | Despesa
    categoria: str
    valor: float
    metodo_pagamento: str

    @property
    def mes(self) -> str:
        return self.data[:7]


def normalizar_texto(texto: str) -> str:
    sem_acento = "".join(
        ch for ch in unicodedata.normalize("NFD", str(texto or ""))
        if unicodedata.category(ch) != "Mn"
    )
    return sem_acento.lower().strip()


def formatar_brl(valor: float) -> str:
    sinal = "-" if valor < 0 else ""
    absoluto = abs(valor)
    inteiro, decimal = f"{absoluto:,.2f}".split(".")
    inteiro_br = inteiro.replace(",", ".")
    return f"{sinal}R$ {inteiro_br},{decimal}"


def formatar_pct(valor: float) -> str:
    return f"{valor:.1f}%".replace(".", ",")


def formatar_mes(ym: str) -> str:
    try:
        ano, mes = ym.split("-")
        return f"{MESES_PT[int(mes) - 1]}/{ano}"
    except (ValueError, IndexError):
        return ym


def parse_valor_flexivel(bruto: str) -> Optional[float]:
    s = str(bruto or "").strip().replace("R$", "").replace("r$", "").replace(" ", "")
    if not s:
        return None
    if "," in s and "." in s:
        if s.rfind(",") > s.rfind("."):
            s = s.replace(".", "").replace(",", ".")
        else:
            s = s.replace(",", "")
    elif "," in s:
        s = s.replace(",", ".")
    try:
        val = abs(float(s))
        return round(val, 2) if val > 0 else None
    except ValueError:
        return None


def parse_data_flexivel(bruto: str) -> Optional[str]:
    s = str(bruto or "").strip()
    for fmt in ("%Y-%m-%d", "%d/%m/%Y", "%Y/%m/%d"):
        try:
            return datetime.strptime(s, fmt).strftime("%Y-%m-%d")
        except ValueError:
            continue
    return None


def detectar_delimitador(primeira_linha: str) -> str:
    return ";" if primeira_linha.count(";") >= primeira_linha.count(",") else ","


def carregar_transacoes_csv(caminho: Path) -> Tuple[List[Transacao], str, int]:
    if not caminho.exists():
        raise FileNotFoundError(f"Arquivo não encontrado: {caminho}")

    conteudo = caminho.read_text(encoding="utf-8-sig")
    linhas_nao_vazias = [l for l in conteudo.splitlines() if l.strip()]
    if len(linhas_nao_vazias) < 2:
        raise ValueError("O arquivo CSV precisa conter cabeçalho e pelo menos 1 linha de dados.")

    delimitador = detectar_delimitador(linhas_nao_vazias[0])
    leitor = csv.reader(io.StringIO(conteudo), delimiter=delimitador)
    cabecalho_raw = next(leitor)
    cabecalho = [normalizar_texto(c) for c in cabecalho_raw]

    def achar_coluna(aliases: List[str]) -> Optional[int]:
        for idx, nome in enumerate(cabecalho):
            if nome in aliases:
                return idx
        return None

    idx_id = achar_coluna(["id", "codigo", "cod"])
    idx_data = achar_coluna(["data", "date", "dt", "dia"])
    idx_desc = achar_coluna(["descricao", "description", "desc", "titulo", "historico", "lancamento"])
    idx_tipo = achar_coluna(["tipo", "type", "natureza"])
    idx_cat = achar_coluna(["categoria", "category", "grupo"])
    idx_valor = achar_coluna(["valor", "value", "amount", "quantia", "preco"])
    idx_metodo = achar_coluna(["metodo_pagamento", "pagamento", "metodo", "forma_pagamento", "payment"])

    if idx_data is None or idx_desc is None or idx_valor is None:
        raise ValueError(
            "Colunas obrigatórias ausentes. Esperado ao menos: data, descricao e valor."
        )

    transacoes: List[Transacao] = []
    ignoradas = 0

    for num_linha, linha in enumerate(leitor, start=2):
        if not any(cell.strip() for cell in linha):
            continue

        def pegar(idx: Optional[int], padrao: str = "") -> str:
            if idx is None or idx >= len(linha):
                return padrao
            return linha[idx].strip() or padrao

        data_iso = parse_data_flexivel(pegar(idx_data))
        descricao = pegar(idx_desc)
        valor = parse_valor_flexivel(pegar(idx_valor))

        if not data_iso or not descricao or valor is None:
            ignoradas += 1
            continue

        tipo_raw = normalizar_texto(pegar(idx_tipo, "despesa"))
        tipo = "Receita" if tipo_raw in {"receita", "entrada", "income", "credito", "ganho"} else "Despesa"
        categoria = pegar(idx_cat, "Outros")
        metodo = pegar(idx_metodo, "Pix")
        trx_id = pegar(idx_id, f"ROW-{num_linha:03d}")

        transacoes.append(
            Transacao(
                id=trx_id,
                data=data_iso,
                descricao=descricao,
                tipo=tipo,
                categoria=categoria,
                valor=valor,
                metodo_pagamento=metodo,
            )
        )

    if not transacoes:
        raise ValueError("Nenhuma transação válida foi encontrada no arquivo CSV.")

    return transacoes, delimitador, ignoradas


def analisar_financas(transacoes: List[Transacao]) -> Dict[str, object]:
    total_receitas = sum(t.valor for t in transacoes if t.tipo == "Receita")
    total_despesas = sum(t.valor for t in transacoes if t.tipo == "Despesa")
    saldo = total_receitas - total_despesas
    taxa_economia = (saldo / total_receitas * 100.0) if total_receitas > 0 else 0.0

    # Totais mensais
    por_mes: Dict[str, Dict[str, float]] = defaultdict(lambda: {"receitas": 0.0, "despesas": 0.0})
    for t in transacoes:
        chave = "receitas" if t.tipo == "Receita" else "despesas"
        por_mes[t.mes][chave] += t.valor

    meses_ordenados = sorted(por_mes.keys())
    serie_mensal = []
    for ym in meses_ordenados:
        rec = por_mes[ym]["receitas"]
        desp = por_mes[ym]["despesas"]
        sal = rec - desp
        taxa = (sal / rec * 100.0) if rec > 0 else 0.0
        serie_mensal.append(
            {
                "mes": ym,
                "mes_label": formatar_mes(ym),
                "receitas": round(rec, 2),
                "despesas": round(desp, 2),
                "saldo": round(sal, 2),
                "taxa_economia": round(taxa, 2),
            }
        )

    # Despesas por categoria
    desp_cat: Dict[str, List[Transacao]] = defaultdict(list)
    for t in transacoes:
        if t.tipo == "Despesa":
            desp_cat[t.categoria].append(t)

    categorias = []
    for cat, itens in desp_cat.items():
        soma = sum(i.valor for i in itens)
        participacao = (soma / total_despesas * 100.0) if total_despesas > 0 else 0.0
        media = soma / len(itens)
        categorias.append(
            {
                "categoria": cat,
                "total": round(soma, 2),
                "participacao_pct": round(participacao, 2),
                "qtd": len(itens),
                "ticket_medio": round(media, 2),
            }
        )
    categorias.sort(key=lambda x: x["total"], reverse=True)

    # Detecção de outliers (> 2x a média da própria categoria, mínimo 3 lançamentos)
    outliers = []
    for cat, itens in desp_cat.items():
        if len(itens) < 3:
            continue
        media = sum(i.valor for i in itens) / len(itens)
        if media <= 0:
            continue
        for item in itens:
            if item.valor > media * 2.0:
                outliers.append(
                    {
                        "id": item.id,
                        "data": item.data,
                        "descricao": item.descricao,
                        "categoria": cat,
                        "valor": item.valor,
                        "media_categoria": round(media, 2),
                        "fator": round(item.valor / media, 2),
                    }
                )
    outliers.sort(key=lambda x: x["fator"], reverse=True)

    # Regra 50-30-20
    essenciais = sum(
        t.valor for t in transacoes if t.tipo == "Despesa" and t.categoria in CATEGORIAS_ESSENCIAIS
    )
    desejos = total_despesas - essenciais
    essenciais_pct = (essenciais / total_receitas * 100.0) if total_receitas > 0 else 0.0
    desejos_pct = (desejos / total_receitas * 100.0) if total_receitas > 0 else 0.0
    poupanca_pct = max(0.0, taxa_economia)

    qtd_meses = max(len(meses_ordenados), 1)
    media_mensal_liquida = saldo / qtd_meses

    return {
        "resumo": {
            "total_transacoes": len(transacoes),
            "meses_analisados": qtd_meses,
            "periodo_inicio": meses_ordenados[0] if meses_ordenados else None,
            "periodo_fim": meses_ordenados[-1] if meses_ordenados else None,
            "total_receitas": round(total_receitas, 2),
            "total_despesas": round(total_despesas, 2),
            "saldo_liquido": round(saldo, 2),
            "taxa_economia_pct": round(taxa_economia, 2),
            "media_mensal_liquida": round(media_mensal_liquida, 2),
            "projecao_6_meses": round(media_mensal_liquida * 6, 2),
            "projecao_12_meses": round(media_mensal_liquida * 12, 2),
        },
        "regra_50_30_20": {
            "essenciais_valor": round(essenciais, 2),
            "essenciais_pct": round(essenciais_pct, 2),
            "desejos_valor": round(desejos, 2),
            "desejos_pct": round(desejos_pct, 2),
            "poupanca_pct": round(poupanca_pct, 2),
        },
        "serie_mensal": serie_mensal,
        "categorias_despesa": categorias,
        "outliers": outliers,
    }


def gerar_relatorio_texto(
    analise: Dict[str, object],
    origem: Path,
    delimitador: str,
    ignoradas: int,
) -> str:
    resumo = analise["resumo"]  # type: ignore[assignment]
    regra = analise["regra_50_30_20"]  # type: ignore[assignment]
    mensal = analise["serie_mensal"]  # type: ignore[assignment]
    cats = analise["categorias_despesa"]  # type: ignore[assignment]
    outliers = analise["outliers"]  # type: ignore[assignment]

    taxa = resumo["taxa_economia_pct"]
    if taxa >= 20:
        status_taxa = "SAUDÁVEL (Meta >= 20%)"
    elif taxa >= 10:
        status_taxa = "ATENÇÃO (Entre 10% e 19%)"
    else:
        status_taxa = "CRÍTICO (Abaixo de 10%)"

    linhas = [
        "=" * 74,
        "FINANÇAS BI — RELATÓRIO ANALÍTICO DE FINANÇAS PESSOAIS",
        "=" * 74,
        f"Arquivo analisado : {origem.name} (separador detectado: '{delimitador}')",
        f"Período           : {formatar_mes(resumo['periodo_inicio'])} a {formatar_mes(resumo['periodo_fim'])} ({resumo['meses_analisados']} meses)",
        f"Registros válidos : {resumo['total_transacoes']}" + (f" ({ignoradas} ignorada(s))" if ignoradas else ""),
        "",
        "1. INDICADORES EXECUTIVOS (KPIs)",
        "-" * 74,
        f"  Receitas Totais    : {formatar_brl(resumo['total_receitas'])}",
        f"  Despesas Totais    : {formatar_brl(resumo['total_despesas'])}",
        f"  Saldo Líquido      : {formatar_brl(resumo['saldo_liquido'])}",
        f"  Taxa de Economia   : {formatar_pct(taxa)}  -> {status_taxa}",
        f"  Superávit Médio    : {formatar_brl(resumo['media_mensal_liquida'])} / mês",
        "",
        "2. EVOLUÇÃO MENSAL",
        "-" * 74,
        f"  {'Mês':<10} {'Receitas':>15} {'Despesas':>15} {'Saldo':>15} {'Economia':>11}",
        f"  {'-' * 10} {'-' * 15} {'-' * 15} {'-' * 15} {'-' * 11}",
    ]

    for m in mensal:
        linhas.append(
            f"  {m['mes_label']:<10} "
            f"{formatar_brl(m['receitas']):>15} "
            f"{formatar_brl(m['despesas']):>15} "
            f"{formatar_brl(m['saldo']):>15} "
            f"{formatar_pct(m['taxa_economia']):>11}"
        )

    linhas.extend(
        [
            "",
            "3. DESPESAS POR CATEGORIA",
            "-" * 74,
            f"  {'Categoria':<22} {'Qtd':>4} {'Total':>15} {'Share':>9} {'Ticket Médio':>15}",
            f"  {'-' * 22} {'-' * 4} {'-' * 15} {'-' * 9} {'-' * 15}",
        ]
    )

    for c in cats:
        linhas.append(
            f"  {c['categoria']:<22} "
            f"{c['qtd']:>4} "
            f"{formatar_brl(c['total']):>15} "
            f"{formatar_pct(c['participacao_pct']):>9} "
            f"{formatar_brl(c['ticket_medio']):>15}"
        )

    linhas.extend(
        [
            "",
            "4. INSIGHTS INTELIGENTES & ALERTAS",
            "-" * 74,
        ]
    )

    if cats:
        top = cats[0]
        if top["participacao_pct"] > 35:
            linhas.append(
                f"  [ALERTA CONCENTRAÇÃO] '{top['categoria']}' representa {formatar_pct(top['participacao_pct'])} "
                f"({formatar_brl(top['total'])}) das despesas — acima do limite sugerido de 35%."
            )
        else:
            linhas.append(
                f"  [CONCENTRAÇÃO OK] Principal categoria ('{top['categoria']}') representa "
                f"{formatar_pct(top['participacao_pct'])} das despesas (dentro do teto de 35%)."
            )

    linhas.append(
        f"  [REGRA 50-30-20] Essenciais: {formatar_pct(regra['essenciais_pct'])} (meta <= 50%) | "
        f"Desejos: {formatar_pct(regra['desejos_pct'])} (meta <= 30%) | "
        f"Poupança: {formatar_pct(regra['poupanca_pct'])} (meta >= 20%)"
    )

    if outliers:
        linhas.append(f"  [OUTLIERS DETECTADOS] {len(outliers)} gasto(s) acima de 2x a média da categoria:")
        for o in outliers:
            linhas.append(
                f"    - {o['data']} | {o['descricao']} ({o['categoria']}): "
                f"{formatar_brl(o['valor'])} ({o['fator']:.1f}x a média de {formatar_brl(o['media_categoria'])})"
            )
    else:
        linhas.append("  [OUTLIERS OK] Nenhuma despesa individual superou 2x a média da categoria.")

    linhas.extend(
        [
            f"  [PROJEÇÃO DE RESERVA] Mantendo {formatar_brl(resumo['media_mensal_liquida'])}/mês -> "
            f"6 meses: {formatar_brl(resumo['projecao_6_meses'])} | "
            f"12 meses: {formatar_brl(resumo['projecao_12_meses'])}",
            "=" * 74,
        ]
    )

    return "\n".join(linhas)


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")

    parser = argparse.ArgumentParser(
        description="Gera relatório financeiro executivo a partir de um CSV do Finanças BI Dashboard."
    )
    parser.add_argument(
        "arquivo_csv",
        type=Path,
        help="Caminho para o arquivo CSV de transações (ex.: sample_data/transacoes_exemplo.csv)",
    )
    parser.add_argument(
        "--saida",
        "-o",
        type=Path,
        default=None,
        help="Caminho opcional para salvar o relatório gerado em arquivo (.txt ou .md).",
    )
    parser.add_argument(
        "--json",
        action="store_true",
        dest="formato_json",
        help="Exibe o resultado analítico estruturado em JSON.",
    )

    args = parser.parse_args()

    try:
        transacoes, delimitador, ignoradas = carregar_transacoes_csv(args.arquivo_csv)
    except Exception as exc:
        print(f"Erro ao processar CSV: {exc}", file=sys.stderr)
        return 1

    analise = analisar_financas(transacoes)

    if args.formato_json:
        conteudo_final = json.dumps(analise, ensure_ascii=False, indent=2)
    else:
        conteudo_final = gerar_relatorio_texto(analise, args.arquivo_csv, delimitador, ignoradas)

    print(conteudo_final)

    if args.saida:
        args.saida.parent.mkdir(parents=True, exist_ok=True)
        args.saida.write_text(conteudo_final + "\n", encoding="utf-8")
        print(f"\nRelatório salvo com sucesso em: {args.saida}")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
