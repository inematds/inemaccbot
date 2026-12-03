# Estado — 03/12/2026

FEITO
- Bot @inemaccvps6bot no ar (token no .env da VPS, .bak guardado); sendMessage ao 1º ALLOWED_CHAT_IDS → ok.
- Guia guia/docker PT/EN/ES: seção "sem-placa" (tabela da transcrição + avatar pela API do HeyGen, estado real), item do login e FAQ atualizados. Revisor: 7 → 7 → 6,5 → 8 (aprovado na 4ª). Commit 76c6b4e (0.32.12), Pages 200 nas 3 línguas.
- README do docker: tabela "O que falta para a VPS rodar vídeos".

BLOQUEADO (precisa do Nei)
- Avatar E voz: carteira API HeyGen = US$ 0,02 (GET /v3/users/me, 03/12); OAuth da CLI heygen vencido; CLI só existe em arm64 na spark (a VPS é x86).
  Todo motor depende disso para a voz (explicavideos sem_avatar mantém a voz do avatar; finviral cai no chatterbox = GPU).
- YouTube: yt-dlp bloqueado em 5 clientes → refazvideo e clima param no download.
- avatar_id do promoavatar (fda4a62…) dá 404 em /v2/avatars/<id>/details — conferir o look antes de gastar (TEMPLATE-AVATAR16 = look "computador").

PRÓXIMO
1. Nei escolhe: recarregar carteira (API) ou OAuth da assinatura na VPS.
2. FEITO: heygen-api.mjs no container por cima dos 2 estúdios; --seco ok dentro do container nos 2 caminhos; .env do docker na VPS com HEYGEN_VIA=api + ids do promoavatar (CONFERIR o look). Status enviado ao Nei pelo bot da VPS.
3. Um vídeo por sistema, sem publicar (SEM_YT/SEM_BOT/SEM_GIT ou | portao), entregue no chat do Nei.

## 03/12/2026 (tarde) — vídeos de teste sem HeyGen
Pedido do Nei: "usa o elevenlabs em um video o edge em outro e kokoro em outro em vez do heygen coloca uma imagem e usa cada um dos motores".
- Imagem reconstruída (voz.py corrigido dentro da imagem) + `HEYGEN_VIA=imagem`, `heygen-baixar-vps.mjs`, `inema-whisper-groq` (7871), skill reel-edita-inema montada. 0.33.12.
- 1/3 rtex + ElevenLabs → enviado (msg 12). Fala × roteiro 98% pelo Groq. QA reprovaria: 137 ppm, 99,8 s, trecho parado 5,1 s, -14,5 LUFS.
- 2/3 promoavatar (A#43 jovens) + Kokoro → enviado (msg 13). 8 imagens pelo Codex image_gen (sem flux na VPS).
- 3/3 explicavideo + Edge → em andamento (ficha → avatar.sh → visual → render, sem a parte de publicação do entrega.sh).
- Fora: eventosextremos, refazvideo e radares virais (coleta/download do YouTube bloqueado na VPS).
- Armadilhas: `docker exec` não carrega `ambiente.sh` (crítico do rtex cai no claude); pasta `~/projetos/output` criada como root trava o prepare.
