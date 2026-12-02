# Goal — inemaccbot + motores num Docker na VPS6, tudo pelo Codex

Pedido do Nei (02/12/2026): "quero poder rodar o inemaccbot com o promoavatar e o explicavideos e refazvideos e rtex radar-viral e eventosextremos todos rodando em um docker numa vps, e usando o codex para rodar tudo. faca isso e me entrega o docker pronto rodando em um vps".

Alvo: VPS6 (Hostinger 72.60.148.187, 4 vCPU, 15 GB, sem GPU), usuário nmaldaner (uid 1001), Codex já logado na conta inematds.

## Critérios de pronto (comando → saída esperada)

1. `ssh vps6 docker compose -f /home/nmaldaner/inema-motores/compose.yaml ps` → serviço `motores` `Up` com `restart: unless-stopped`.
2. `docker exec inema-motores codex exec ... "Responda só: OK"` → `OK` (Codex logado dentro do container, conta inematds).
3. `docker exec inema-motores sh -c 'claude --version'` → falha com "claude desativado" (nenhum Claude no container).
4. `docker exec inema-motores node -e ...` / log do inemaccbot → boot sem erro, `MOTOR_PADRAO=codex`, fluxos promoavatar, rtex, explicavideo e skill refazvideo no registro.
5. `/ping` no bot da VPS → responde (depende do BOT_TOKEN novo — do Nei).
6. `docker restart inema-motores` → volta sozinho e o bot sobe de novo.
7. Timers radar-viral / eventosextremos: cron dentro do container, DESLIGADO por padrão (`MOTORES_TIMERS=0`); um `--dry` de cada roda sem publicar.
8. `docker stats` → teto de memória (mem_limit) respeitado; OpenBot, Nod e open-webui seguem Up.

## Fora (precisa do Nei)
- BOT_TOKEN novo (ou parar o bot da spark).
- Virada dos timers (spark → VPS).
- Transcrição sem GPU (Whisper CPU / spark via Tailscale / Groq).
- Logins só dele: HeyGen no perfil, Metricool MCP.
