#!/usr/bin/env python3
"""Um episódio do molde por nicho mora num arquivo serie/<id>.json. Este script tira dele:
  ts       -> src/videos/nicho/episodio.ts (o visual: nomes, cores, produto, conversa, painel, cartão final)
  roteiro  -> o roteiro de falas que o filme.py da VPS narra (19 falas, 7 cenas, mesmo elenco do molde)
Uso: gerar.py ts serie/supermercado.json   |   gerar.py roteiro serie/supermercado.json saida.json"""
import json, sys

CENAS = [("rua", 3), ("sala", 3), ("lojaA", 3), ("lojaB", 2), ("sala", 4), ("lojaB", 1), ("rua", 3)]
QUEM = ["narrador", "sonia", "bia", "paula", "robo", "narrador", "sonia", "paula", "narrador", "narrador",
        "bia", "paula", "ia", "paula", "ia", "bia", "sonia", "bia", "narrador"]
VOZ = {  # vozes do molde (o narrador depois vira a voz clonada do Matheus)
    "narrador": {"voz": "pt-BR-AntonioNeural", "rate": "+12%", "pitch": "+0Hz"},
    "sonia": {"voz": "pt-BR-FranciscaNeural", "rate": "+12%", "pitch": "-6Hz"},
    "bia": {"voz": "pt-BR-ThalitaMultilingualNeural", "rate": "+10%", "pitch": "+0Hz"},
    "paula": {"voz": "pt-BR-FranciscaNeural", "rate": "+14%", "pitch": "+6Hz"},
    "robo": {"voz": "pt-BR-AntonioNeural", "rate": "+22%", "pitch": "+18Hz"},
    "ia": {"voz": "pt-BR-ThalitaMultilingualNeural", "rate": "+8%", "pitch": "+10Hz"},
}
COR = {"narrador": "#f5b83d", "sonia": "#ff8a65", "bia": "#7ee081", "paula": "#c7a5ff", "robo": "#b0b6c4", "ia": "#5fd4ff"}

ep = json.load(open(sys.argv[2], encoding="utf-8"))
falas = ep["falas"]
assert len(falas) == 19, f"{len(falas)} falas (o molde tem 19)"
assert falas[11] == falas[3], "a fala 12 repete a pergunta da fala 4"

if sys.argv[1] == "ts":
    vis = {k: ep[k] for k in ("produto", "cor", "corClara", "canal", "moto", "amigo", "lojaA", "lojaB", "nomes", "chat",
                              "quadro", "painel", "gancho", "comentario", "fim")}
    if ep.get("looks"): vis["looks"] = ep["looks"]
    for k, linhas in vis["chat"].items():
        for l in linhas: assert len(l) <= 19, f"chat.{k}: linha longa demais pro celular: {l!r}"
    ts = ('import type { Nicho } from "./config";\n\n'
          f'// GERADO por serie/gerar.py a partir de serie/{ep["id"]}.json — editar o .json, não aqui.\n'
          f'export const NICHO: Nicho = {json.dumps(vis, ensure_ascii=False, indent=2)};\n')
    open("src/videos/nicho/episodio.ts", "w", encoding="utf-8").write(ts)
    print("episodio.ts <-", ep["id"])
else:
    elenco = []
    for q in ("narrador", "sonia", "bia", "paula", "robo", "ia"):
        e = {"id": q, "nome": "" if q == "narrador" else ep["nomes"][q].title(), "cor": COR[q], **VOZ[q], **ep.get("vozes", {}).get(q, {})}
        if q in ("robo", "ia"): e["tipo"] = "celular"; e["nome"] = "Robô pronto" if q == "robo" else "IA KAIROS"
        elenco.append(e)
    cenas, i = [], 0
    for fundo, n in CENAS:
        cenas.append({"fundo": fundo, "atores": [], "linhas": [{"quem": QUEM[i + j], "texto": falas[i + j]} for j in range(n)]})
        i += n
    r = {"id": ep["id"], "canal": "KAIROS DIGITAL", "cor": ep["cor"], "fimTitulo": ep["fim"]["titulo"], "fimSub": ep["fim"]["sub"],
         "legenda": "", "elenco": elenco, "cenas": cenas}
    json.dump(r, open(sys.argv[3], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("roteiro ->", sys.argv[3])
