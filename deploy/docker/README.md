# inema-motores — inemaccbot + motores de vídeo num Docker na VPS6, tudo pelo Codex

Pedido do Nei (02/12/2026): rodar o **inemaccbot** com **promoavatar**, **explicavideos**,
**refazvideo**, **rtex**, **radar-viral** e **eventosextremos** num Docker numa VPS, **usando o
Codex para tudo**.

📖 Guia para leigos ("Fábrica numa caixa", PT/EN/ES): https://inematds.github.io/inemaccbot/guia/docker/

- **Onde:** VPS6 (4 vCPU, 15 GB, sem GPU; IP e chave em `~/projetos/wifi/VPS.md`, fora deste repo público), container `inema-motores`.
- **IA:** só Codex (assinatura ChatGPT, conta inematds, `~/.codex` do nmaldaner montado).
  Não há Claude no container: `claude` é um aviso que sai com 127 e diz qual passo trocar.
- **Código:** não fica na imagem. Os repos moram em `/home/nmaldaner/projetos` no host e entram
  no MESMO caminho (os `ia.yaml`, `.env` e links usam caminho absoluto).

## O que roda dentro

| Peça | Como entra | Pelo Codex como |
|---|---|---|
| inemaccbot | processo principal (`node dist/index.js`) | `MOTOR_PADRAO=codex` (runner `codex exec`) |
| promoavatar, rtex, explicavideo | fluxos do bot (`/promoavatar`, `/rtex`, `/explicavideo`) | fases de agente pelo motor do bot; `rtex/producao/ia.yaml` convertido; críticos do explicavideos com `CRITICO_MOTOR=codex` |
| refazvideo | skill nova do bot (`/refazvideo … \| avatar=sim`, regra proposta: precisa do OK do Nei) | agente Codex seguindo `refazvideo/AGENTS.md`; sem `avatar=sim` para no portão do HeyGen |
| eventosextremos | timers `clima*` (supercronic) | `eventosextremospub/auto/ia.yaml` convertido |
| radar-viral | timer `radar-viral` + os 5 nichos (fin, fut, conta, saúde, adv) | `*/auto/ia.yaml` convertidos |
| tradutor central | `inema-traduz` | `INEMA_TRADUCAO_MOTOR=codex` |

A conversão dos `ia.yaml` é feita no boot por `inema-codex-ia` (cópia em
`~/.local/state/inema-motores/ia/`, apontada por `INEMA_IA_CONFIG_<REPO>_<PASTA>`): os repos
não mudam e a spark segue com a configuração dela.

## O processo, do início ao fim

1. 🧠 **Sincronizar** (na spark): `deploy/docker/sincronizar.sh` mostra; `--aplicar` copia o
   código dos 14 repos + `wifi/scripts` + `modelos.env` e gera `fluxos.vps.json`/`skills.vps.json`
   (só os itens cujos repos estão na VPS).
2. 🧠 **Token** (uma vez): bot novo no @BotFather → `BOT_TOKEN=` em
   `/home/nmaldaner/projetos/inemaccbot/.env` na VPS (modelo: `env.bot.exemplo`). Nunca o token
   do bot da spark.
3. ⚙️ **Subir** (na VPS, pasta `deploy/docker`): `docker compose up -d --build`. O entrypoint
   sobe o Xvfb `:99`, confere o login do Codex, converte os `ia.yaml`, faz `npm ci`/build x86 quando
   o código mudou, liga o supercronic e roda o bot. Sem token, fica de pé só com os timers.
4. 🧠 **Parear**: `/ping` no bot novo. `ALLOWED_CHAT_IDS` já vem com os chats do bot da spark.
5. 🧠 **Virar os timers** (motor por motor, nunca os dois lados juntos): na spark
   `systemctl --user disable --now <timers>`; na VPS `MOTORES_TIMERS=clima` (ou `radar`, `todos`)
   no `deploy/docker/.env` e `docker compose up -d`.
6. ⚙️ **Rodar**: o bot atende os pedidos; o supercronic dispara os timers nos horários da spark
   (crontab no fuso America/Sao_Paulo); `inema-timer` registra em `inemaccbot/state/timers/<nome>.log`.
7. 🧠 **Acompanhar**: `docker compose logs -f`, `state/timers/*.log`, `docker stats inema-motores`.

## Comandos

```bash
ssh -i ~/.ssh/<chave> root@<ip-da-vps6>        # ver wifi/VPS.md
cd /home/nmaldaner/projetos/inemaccbot/deploy/docker
docker compose ps                     # Up?
docker compose logs -f                # boot + bot
docker compose restart                # depois de mudar .env/token
docker compose exec motores bash      # entrar (usuário nmaldaner)
docker compose exec motores codex login status
```

## Testes feitos em 02/12/2026 (VPS6)

- Container `Up`, `restart: unless-stopped`, `mem_limit 8g`, `cpus 3`; volta sozinho após `docker restart`.
- `codex exec` dentro do container → `OK` (conta inematds). Com ferramentas
  (`-s danger-full-access`, o modo dos agentes do bot e das etapas `agente`): rodou `ffmpeg -version`
  e gravou arquivo em `state/`.
- `claude --version` → "claude desativado…", saída 127.
- Boot do bot com token falso: carrega o catálogo da VPS (fluxos promoavatar, rtex, explicavideo; skill
  refazvideo) e a recuperação da fila; só para no `getMe` 401, como esperado (falta o token real).
- `ia_motor.executar` real pelo Codex: rtex `critico`, eventosextremospub `ajuste_visual` (agente),
  finviral e saudeviral `roteiro_curto_diario` → `OK`. explicavideos `critico_motor` → `codex gpt-6.2-sol` → `OK`.
- `inema-traduz` → tradução pelo Codex.
- `supercronic -test` → crontab válido. Porteiro: com `MOTORES_TIMERS` vazio nada roda; com o grupo ligado, roda.
- `systemd-run` substituto: `--scope` em primeiro plano, serviço destacado com `WorkingDirectory`/`--setenv`.
- Link do vídeo: `http://<ip-tailscale>:8202/…` abre pela tailnet; a 8202 no IP público fica fechada.
- OpenBot, Nod e open-webui seguem de pé (VPS com 11 GB disponíveis).
- Ensaio do clima (eventosextremospub, sem publicar, sem bot, sem avatar, sem git): passou o aviso de teste e parou no
  download do boletim — YouTube "Sign in to confirm you're not a bot" (ver abaixo).

## Comportamentos do container que é bom saber

- **`codex exec -s read-only` não tem sandbox aqui** (o kernel da VPS não deixa o bubblewrap criar
  namespace de usuário). As etapas de texto/visão mandam o conteúdo anexado e não precisam rodar
  comando, então funcionam: o Codex só fica sem ferramentas nelas. As etapas de agente usam
  `danger-full-access` e rodam normalmente; o isolamento é o próprio container.
- **Chromium com janela precisa de `~/.config` do usuário** (a imagem cria; sem isso morre com SIGTRAP).
- **`HEYGEN_CHROME`** fixa um Chrome só (1248) para o perfil do HeyGen, para bot (Playwright 1.57)
  e rtex (1.64) não abrirem o perfil com versões diferentes.

## O que falta para a VPS rodar vídeos (03/12/2026)

Decisões do Nei (02/12): a VPS6 é um **sistema independente** (nada muda na spark; não há "virada"),
o avatar sai **só pela API do HeyGen, engine `avatar_iii`**, a transcrição vai para o **Groq
`whisper-large-v3-turbo`**, e Metricool/Blotato ficam para depois.

| Trava | Estado | O que destrava |
|---|---|---|
| Bot | ✅ @inemaccvps6bot no ar; entrega no chat do Nei testada | — |
| Avatar do HeyGen | ❌ carteira da API do HeyGen com **US$ 0,02**; OAuth da CLI `heygen` (créditos da assinatura) vencido, e a CLI não está na VPS | recarregar a carteira **ou** `heygen auth login --oauth` (com `HEYGEN_NO_BROWSER=1` a CLI imprime o link) numa CLI x86 na VPS |
| Voz sem GPU | ✅ `inema-voz`: ElevenLabs (clone do Nei), Edge, Kokoro (CPU); Fish sem chave na VPS | — |
| Vídeo **sem** HeyGen (ensaio) | ✅ `HEYGEN_VIA=imagem`: imagem parada + voz do `inema-voz` no lugar do avatar (`AVATAR_IMAGEM_VOZ` escolhe o motor); testado em 03/12 no rtex, explicavideo e promoavatar | o padrão segue `api` |
| Transcrição sem GPU | ✅ `inema-whisper-groq` na 7871 (Groq turbo) para rtex/r7ex/cardshorts; explicavideos com `transcriber` ≠ `whisper-local` | — |
| Download do YouTube (refazvideo, boletim do clima) | ❌ "not a bot" em todos os clientes do yt-dlp (default, tv_simply, web_safari, mweb, android_vr — 03/12) | cookies de uma conta logada na VPS |
| yt-pub-x3 | ✅ no container desde 04/12: hub + painel na 8090 (Tailscale, usuário `x3`, senha no `.env`), banco próprio e vazio, **sem canal e em simulação** (`X3_PUBLICAR=0`). O x3 da spark não muda | publicar de verdade: escolher os canais da VPS (saem da fila da spark, senão dois hubs publicam no mesmo canal), pôr `canais/<canal>.yaml` + login pelo painel e `X3_PUBLICAR=1` |
| Metricool / Blotato | ⏸ depois | — |

## O que ainda não funciona na VPS (e por quê)

- **Sem GPU:** Whisper large-v3, voz local (chatterbox) e o inemaimg/flux do promoavatar não rodam
  aqui. Transcrição precisa de uma rota decidida pelo Nei (Whisper pequeno em CPU, spark pelo
  Tailscale, ou Groq com autorização). Imagens: Codex `image_gen`.
- **YouTube bloqueia a VPS6** ("Sign in to confirm you're not a bot", 429 — LIMITES 04/11): afeta
  o download da referência no refazvideo e a coleta de alguns motores.
- **yt-pub-x3 da VPS (04/12/2026)**: o `sincronizar.sh` leva só o código; `data/`, `entrada/`,
  `canais/*.yaml`, `.env` e logins ficam fora, para a fila da spark nunca ir para a VPS. Sem
  `canais/<canal>.yaml` o bot entrega como antes (`resolverEntradaX3` só usa o x3 quando o canal
  existe). Painel: `tailscale serve --bg --tcp 8090 tcp://localhost:8090` no host, e abrir pelo **nome
  curto** da máquina na tailnet (`http://<nome>:8090`, o mesmo de `X3_PAINEL_HOST`): o x3 recusa o
  IP e o nome completo `.ts.net` ("host recusado"). `X3_PAINEL_REDES=172.16.0.0/12` porque a
  conexão chega pelo gateway do Docker. Os avisos no Telegram (`avisos.py`) não sobem aqui.
- **Metricool (MCP)**: as etapas `metricool_*` do eventos precisam do conector no `~/.codex/config.toml`
  (login do Nei).
- **HeyGen estúdio:** o perfil copiado da spark em 04/11 derruba o Chromium (SIGTRAP), dentro e fora
  do Docker; perfil novo abre normal. Falta o Nei logar o HeyGen num perfil novo na VPS (tela `:99`).
  Até lá as fases de estúdio (promoavatar `estudio`, avatar do explicavideo/rtex/eventos) param ali.
- **Comando à mão** (`docker compose exec motores …`) não carrega o ambiente do bot: rode
  `. ~/.local/state/inema-motores/ambiente.sh` antes, senão o crítico do rtex cai no `claude` desativado.
- **Ensaio sem HeyGen:** `docker compose exec -e HEYGEN_VIA=imagem -e AVATAR_IMAGEM_VOZ=edge motores …`
  (elevenlabs | edge | kokoro | fish) — vale para explicavideos `bot/avatar.sh` e `rtex.py fazer`.
- **Telethon**: nunca copiar a sessão da spark (AUTH_KEY_DUPLICATED derruba as duas).
