# Goal — um vídeo de teste por sistema na VPS6, entregue no @inemaccvps6bot

Pedido do Nei (02/12/2026, citado):
> "coloque a tabela da trascricao no projeto guia, e que o heygenapi. entao o q fica faltando apra ele rodar videos. faz um video em cada um dos systemas e mande apra o bot para mim ver. se nao rodar algo manda sem o avatr , coolque uma imagem e quero ver como0 ficou"

Decisões anteriores (mesma conversa): a VPS6 é um sistema independente (nada muda na spark); o avatar na VPS sai só pela API do HeyGen, engine avatar_iii; a transcrição usa Groq ou Gemini (recomendado: Groq turbo); Metricool e Blotato ficam para depois; o yt-pub-x3 entra no projeto do container.

Travas:
- Nada é publicado em canal do YouTube nem em rede social: o vídeo de teste vai só para o chat do Nei no @inemaccvps6bot.
- Nada muda na spark: timers e serviços de lá ficam intocados; mudança de código só com o padrão antigo mantido quando a variável não está ligada.
- O token do bot nunca vai para o git (o repo é público).

## Critérios de pronto
1. Guia `guia/docker` (PT/EN/ES) com a tabela da transcrição e a nota "avatar pela API do HeyGen (avatar_iii)": `curl -s https://inematds.github.io/inemaccbot/guia/docker/ | grep -c "whisper-large-v3-turbo"` → ≥ 1 (idem `/en/` e `/es/`).
2. Chave HeyGen por API: com `HEYGEN_VIA=api`, `node engine/heygen-studio.mjs --seco` mostra o pedido da API sem abrir navegador. Sem a variável, o comportamento é o mesmo de antes (estúdio).
3. Um vídeo por sistema (promoavatar, rtex, explicavideo, refazvideo, eventosextremos, radar-viral/nicho), com MP4 entregue no chat do Nei pelo bot da VPS. Quando o avatar falhar, o vídeo vai sem avatar, com imagem no lugar, e a mensagem diz o que falhou.
4. A lista do que falta para rodar vídeos na VPS está escrita no README do docker e no state.md.
