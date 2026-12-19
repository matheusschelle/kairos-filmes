# Série "IA pronta x IA sob medida": um nicho por dia

Pedido do Matheus (18/12/2026): vídeos para vários nichos, para o dono de cada negócio ver que a KAIROS faz o robô
dele. Fecha sempre com a chamada para ação ("Manda um oi no direct").

Molde: `src/videos/nicho` (composição `FilmeNicho`). Cada episódio é um `serie/<id>.json` (19 falas, 7 cenas, mesmo
elenco do molde). `serie/gerar.py ts` escreve o visual; `serie/gerar.py roteiro` escreve o roteiro que a VPS narra.

Regras de verdade: a IA da KAIROS responde com o que o dono cadastrou (catálogo, preços, regras), não inventa preço
nem produto, chama o dono quando é com ele, e o dono vê conversas e pedidos no painel. Saúde e advocacia: a IA agenda
e faz triagem, nunca dá diagnóstico, dieta nem promessa de resultado. Nenhum cliente real citado.

Cartão final: até 23/12 "NATAL: IMPLANTAÇÃO R$ 297 ATÉ 23/12"; depois "DEMONSTRAÇÃO GRÁTIS NO SEU NEGÓCIO".

| Ordem | Nicho | Conflito (robô pronto x IA sob medida) | Arquivo |
|---|---|---|---|
| já postados | confeitaria (3 eps), pizzaria, barbearia | | |
| 1 | supermercado | robô manda oferta velha e promete entrega que não existe; IA manda só a oferta do dia, para quem pediu, e anota o pedido com frete grátis | supermercado.json |
| 2 | açougue | robô de "digite 1"; IA conversa, oferta do sábado, frete grátis acima de R$ 150, pedido sai pra entrega | acougue.json |
| 3 | loja de roupas | robô diz que tem todos os tamanhos; IA consulta o estoque cadastrado, oferece outro tamanho e avisa quando chega | |
| 4 | clínica odontológica | robô diz "aceitamos todos os convênios"; IA responde a lista real e agenda avaliação; dor forte vai pra recepção | |
| 5 | clínica médica | robô marca em horário ocupado; IA vê a agenda e oferece horário livre; sintoma: "quem avalia é o médico" | |
| 6 | nutricionista | robô manda dieta pronta; IA agenda a consulta e diz o que levar; dieta só com a nutri | |
| 7 | advocacia | robô promete "você ganha com certeza"; IA faz a triagem e marca conversa com o advogado, sem prometer resultado | |
| 8 | contabilidade | robô responde prazo errado; IA manda a lista de documentos do escritório e avisa o contador | |
| 9 | loja na Shopee | robô responde "obrigado pela mensagem" e o comprador vai pro concorrente; IA responde tamanho e prazo pelo anúncio | |
| 10 | Mercado Livre | pós-venda com defeito: robô ignora; IA abre a troca pela política da loja e avisa o dono | |
| 11 | Instagram | comentário "quanto custa?": robô manda "chama no direct" e some; IA responde no direct com o preço cadastrado | |
| 12 | pet shop | robô agenda banho sem saber o porte; IA pergunta o porte, dá o preço certo e agenda | |
| 13 | tráfego pago | precisa de outro formato (o dono e o anúncio, não cliente no WhatsApp): agente que acompanha o anúncio e avisa o dono | molde novo |

## Fábrica contínua (18/12/2026, noite)

Matheus: "nunca para de fazer filme... vai colocando os vídeos no workflow" e "faz uma imagem de capa para cada vídeo".

- Roteiros novos entram em `/root/kairos-videos-diarios/fabrica/roteiros/NN_<id>.json` (mesmo formato de `serie/*.json`,
  mais `legenda`, `story` e `capa: {tag, titulo, segundo?}`). O pm2 `fabrica-filmes` (fabrica.py) faz vozes, voz clonada
  e montagem; o `fabrica_render.sh` (PC com gh) renderiza aqui, junta na VPS, faz a capa e põe na `fila-filmes`.
- Postagem: cron 12h e 19h (`postar_fila.sh`), Reel com `cover_url` = capa.jpg; stories em seguida.
- Painel Elf → Prospecção → aba Filmes: produção, fila com capa e horário previsto, Reels já postados.
- Cartão final dos episódios novos: "DEMONSTRAÇÃO GRÁTIS NO SEU NEGÓCIO" (não depende do Natal).

Na fábrica: 05 clínica médica (horário ocupado), 06 nutricionista (dieta pronta), 07 advocacia (promessa de vitória),
08 contabilidade (só o RG), 09 Shopee (só agradeceu), 10 Mercado Livre (ignorou o defeito), 11 Instagram (não disse o preço).
