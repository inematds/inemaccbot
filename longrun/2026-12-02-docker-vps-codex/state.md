# Estado — 02/12/2026 ~20:20

FEITO (verificado na VPS6):
- Container `inema-motores` Up, unless-stopped, 8g/3cpu, volta após `docker restart`.
- Codex OK dentro (inematds); `claude` = aviso, saída 127.
- Boot do bot com token falso passa catálogos (fluxos promoavatar/rtex/explicavideo + 11 skills com refazvideo) e para só no getMe 401.
- ia_motor real pelo Codex: rtex critico, eventos ajuste_visual, finviral/saudeviral roteiro → OK; explicavideos critico_motor → OK; inema-traduz → OK.
- Porteiro dos timers ok; MOTORES_TIMERS vazio (nada roda). supercronic -test ok.
- Codex com ferramentas (danger-full-access) ok; read-only sem sandbox (bwrap sem userns) — etapas texto/visão não precisam.
- systemd-run substituto ok; link de vídeo pela Tailscale ok (IP público fechado).
- Rodada seca eventos `dia` (SEM_BOT/YT/AVATAR/GIT): passa o aviso em dry-run e PARA no boletim: YouTube bloqueia o download na VPS (Sign in to confirm you're not a bot).

FALTA (Nei):
1. BOT_TOKEN novo em /home/nmaldaner/projetos/inemaccbot/.env (VPS) + `docker compose restart` + /ping.
2. Virada dos timers clima/radar (desligar na spark antes). radar depende do yt-pub-x3, que não está na VPS.
3. Rota de transcrição sem GPU + fonte do boletim sem YouTube (cookies? spark via Tailscale?) — bloqueia eventos e refazvideo na VPS.
4. Login HeyGen em perfil novo na VPS (perfil copiado dá SIGTRAP — LIMITES 02/12).
5. Conector Metricool no ~/.codex/config.toml (etapas metricool_* do eventos).

## Publicação (02/12/2026, 21:10) — pedido "publcia no portal e no inema.vibe faz um video viral sobre o projeto na lives3"
- Guia "Fábrica numa caixa" em guia/docker (PT/EN/ES) — commit dd3facf, Pages 200. Revisor: 6 → 6 → 8 (aprovado na 3ª).
- Portal b2fd4c2 · inemabuscas 2401cbe · PRO 3c65d2e (card + quadro de projetos).
- INEMA.VIBE tópico 4515 (MENU msg 4530; INEMA.VIP 306 msg 35249).
- Vídeo lives3: cadeia `ev-fabrica-numa-caixa` (explicavideos/textos/fabrica-numa-caixa-lives3), fase 2 no continua (msg 2017 no v3).
