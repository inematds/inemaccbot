#!/bin/bash
# inema-entrypoint — sobe, nesta ordem: tela :99 → ambiente "só Codex" →
# inemaccbot compilado → timers (supercronic) → bot em primeiro plano.
# Se o bot cair, o container cai e o Docker o reinicia (restart: unless-stopped).
set -euo pipefail
P="$HOME/projetos"
BOT="$P/inemaccbot"
EST="$HOME/.local/state/inema-motores"
mkdir -p "$EST" "$BOT/state"

echo "[inema-motores] $(date '+%F %T') subindo — motor padrão: ${MOTOR_PADRAO:-codex}"

# 1. Tela virtual :99 (estúdio HeyGen e render com Chromium com janela).
rm -f /tmp/.X99-lock
Xvfb :99 -screen 0 1920x1080x24 -nolisten tcp >/tmp/xvfb.log 2>&1 &

# 2. Codex logado? Sem login nada funciona: falha alto, com o remédio.
if ! codex login status >/dev/null 2>&1; then
  echo "[inema-motores] Codex SEM login em $HOME/.codex. No host: sudo -u nmaldaner codex login --device-auth" >&2
  exit 3
fi

# 3. Ambiente "só Codex": ia.yaml de cada motor convertido + tradutor + críticos.
{
  echo "# gerado pelo entrypoint em $(date '+%F %T')"
  echo "export INEMA_TRADUCAO_MOTOR=codex"
  echo "export INEMA_TRADUCAO_MODELO=${INEMA_TRADUCAO_MODELO:-gpt-6.2-sol}"
  echo "export CRITICO_MOTOR=codex"
  echo "export CRITICO_MODELO=${CRITICO_MODELO:-gpt-6.2-sol}"
  echo "export DISPLAY=:99"
  echo "export TZ=${TZ:-America/Sao_Paulo}"
  inema-codex-ia "$P" "$EST/ia" rtex/producao eventosextremospub/auto \
    finviral/auto saudeviral/auto advviral/auto futviral/auto contaviral/auto
} > "$EST/ambiente.sh"
# shellcheck disable=SC1091
. "$EST/ambiente.sh"
echo "[inema-motores] ambiente: $(grep -c '^export INEMA_IA_CONFIG' "$EST/ambiente.sh") motores com ia.yaml em Codex"

# 4. Dependências Node x86 (a spark é ARM: node_modules de lá não serve) e build
#    do inemaccbot — só quando o lock, o Node ou o código mudou.
for repo in "$BOT" "$P/rtex"; do
  [ -f "$repo/package-lock.json" ] || continue
  marca="$(sha1sum "$repo/package-lock.json" | cut -c1-12)-$(node -v)"
  if [ ! -f "$repo/node_modules/.inema-motores" ] || [ "$(cat "$repo/node_modules/.inema-motores")" != "$marca" ]; then
    echo "[inema-motores] npm ci em $repo (lock ou node mudou)"
    (cd "$repo" && PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm ci --no-audit --no-fund)
    echo "$marca" > "$repo/node_modules/.inema-motores"
  fi
done
cd "$BOT"
fonte="$(find src -name '*.ts' -newer dist/index.js 2>/dev/null | head -1 || true)"
if [ ! -f dist/index.js ] || [ -n "$fonte" ]; then
  echo "[inema-motores] npm run build"
  npm run build
fi

# 5. Timers: o supercronic sempre sobe; o inema-timer decide o que roda (MOTORES_TIMERS).
echo "[inema-motores] timers ligados: '${MOTORES_TIMERS:-}' (vazio = nenhum)"
supercronic -quiet /etc/inema-motores/crontab >"$BOT/state/supercronic.log" 2>&1 &
CRON=$!

# 5a. Transcrição sem GPU: o "Whisper residente" na 7871 (contrato do inemavox/whisper_daemon.py) pelo Groq turbo.
#     rtex/r7ex/cardshorts procuram essa porta antes do Whisper local (Nei, 02/12/2026: Groq liberado na VPS6).
if [ "${WHISPER_GROQ:-1}" = 1 ]; then
  inema-whisper-groq --porta 7871 >"$BOT/state/whisper-groq.log" 2>&1 &
  echo "[inema-motores] transcrição: Groq ${WHISPER_GROQ_MODELO:-whisper-large-v3-turbo} na 127.0.0.1:7871"
fi

# 5b. Pasta pública dos vídeos (o bot manda LINK, não anexo: vídeo passa de 50 MB).
#     O compose publica a 8202 só em 127.0.0.1; o host a expõe na Tailscale.
PUB="$(grep -E '^PUBLICO_DIR=' "$BOT/.env" 2>/dev/null | cut -d= -f2- || true)"
PUB="${PUB:-$BOT/state/publico}"; mkdir -p "$PUB"
python3 -m http.server 8202 --bind 0.0.0.0 --directory "$PUB" >"$BOT/state/publico-http.log" 2>&1 &

# 6. Bot em primeiro plano. SIGTERM do `docker stop` chega direto no node (exec),
#    que drena a fila em até 110 s (stop_grace_period: 120s no compose).
#    Sem BOT_TOKEN o container NÃO entra em laço de reinício: fica de pé só com
#    os timers e avisa no log (o mesmo token em duas máquinas derruba as duas).
token="$(grep -E '^BOT_TOKEN=' "$BOT/.env" 2>/dev/null | cut -d= -f2- | tr -d '[:space:]' || true)"
if [ -z "$token" ]; then
  echo "[inema-motores] BOT_TOKEN vazio em $BOT/.env — bot DESLIGADO, só timers. Ponha um token NOVO (não o da spark) e: docker compose restart" >&2
  trap 'kill $CRON 2>/dev/null; exit 0' TERM INT
  wait $CRON
  exit 5
fi
exec node dist/index.js
