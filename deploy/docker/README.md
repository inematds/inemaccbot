# inema-motores — inemaccbot + motores de vídeo num Docker na VPS6, tudo pelo Codex

Pedido do Nei (02/12/2026): rodar o **inemaccbot** com **promoavatar**, **explicavideos**,
**refazvideo**, **rtex**, **radar-viral** e **eventosextremos** num Docker numa VPS, **usando o
Codex para tudo**.

- **Onde:** VPS6 (Hostinger 72.60.148.187, 4 vCPU, 15 GB, sem GPU), container `inema-motores`.
- **IA:** só Codex (assinatura ChatGPT, conta inematds, `~/.codex` do nmaldaner montado).
  Não há Claude no container: `claude` é um aviso que sai com 127 e diz qual passo trocar.
- **Código:** não fica na imagem. Os repos moram em `/home/nmaldaner/projetos` no host e entram
  no MESMO caminho (os `ia.yaml`, `.env` e links usam caminho absoluto).

## O que roda dentro

| Peça | Como entra | Pelo Codex como |
|---|---|---|
| inemaccbot | processo principal (`node dist/index.js`) | `MOTOR_PADRAO=codex` (runner `codex exec`) |
| promoavatar, rtex, explicavideo | fluxos do bot (`/promoavatar`, `/rtex`, `/explicavideo`) | fases de agente pelo motor do bot; `rtex/producao/ia.yaml` convertido; críticos do explicavideos com `CRITICO_MOTOR=codex` |
| refazvideo | skill nova do bot (`/refazvideo … \| avatar=sim`) | agente Codex seguindo `refazvideo/AGENTS.md`; sem `avatar=sim` para no portão do HeyGen |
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
ssh -i ~/.ssh/id_ed25519_inema root@72.60.148.187
cd /home/nmaldaner/projetos/inemaccbot/deploy/docker
docker compose ps                     # Up?
docker compose logs -f                # boot + bot
docker compose restart                # depois de mudar .env/token
docker compose exec motores bash      # entrar (usuário nmaldaner)
docker compose exec motores codex login status
```

## Testes feitos em 02/12/2026 (VPS6)

- Container `Up`, `restart: unless-stopped`, `mem_limit 8g`, `cpus 3`; volta sozinho após `docker restart`.
- `codex exec` dentro do container → `OK` (conta inematds).
- `claude --version` → "claude desativado…", saída 127.
- Boot do bot com token falso: carrega skills, os 3 fluxos e a recuperação da fila; só para no
  `getMe` 401, como esperado (falta o token real).
- `ia_motor.executar` real pelo Codex: rtex `critico`, eventosextremospub `ajuste_visual` (agente),
  finviral e saudeviral `roteiro_curto_diario` → `OK`. explicavideos `critico_motor` → `codex gpt-6.2-sol` → `OK`.
- `inema-traduz` → tradução pelo Codex.
- Porteiro dos timers: com `MOTORES_TIMERS` vazio nada roda; com o grupo ligado, roda.
- OpenBot, Nod e open-webui seguem de pé (VPS com 11 GB disponíveis).

## O que ainda não funciona na VPS (e por quê)

- **Sem GPU:** Whisper large-v3, voz local (chatterbox) e o inemaimg/flux do promoavatar não rodam
  aqui. Transcrição precisa de uma rota decidida pelo Nei (Whisper pequeno em CPU, spark pelo
  Tailscale, ou Groq com autorização). Imagens: Codex `image_gen`.
- **YouTube bloqueia a VPS6** ("Sign in to confirm you're not a bot", 429 — LIMITES 04/11): afeta
  o download da referência no refazvideo e a coleta de alguns motores.
- **radar-viral entrega no yt-pub-x3**, que roda na spark: na VPS não há x3. Antes de virar o
  grupo `radar`, decidir se o x3 vem junto ou se o depósito vai para a spark.
- **Metricool (MCP)**: as etapas `metricool_*` do eventos precisam do conector no `~/.codex/config.toml`
  (login do Nei).
- **HeyGen estúdio:** perfil copiado em 04/11; ver o resultado do teste `--seco` no canal do longrun.
- **Telethon**: nunca copiar a sessão da spark (AUTH_KEY_DUPLICATED derruba as duas).
