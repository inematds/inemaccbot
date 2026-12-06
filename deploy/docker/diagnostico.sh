#!/usr/bin/env bash
# Diagnóstico local, somente leitura. Nenhuma chamada a provedores de IA.
set -euo pipefail

cd "$(dirname "$0")"
projetos="$(cd ../../.. && pwd)"
campo() {
    local arquivo="$1" nome="$2"
    [[ -r "$arquivo" ]] || return 0
    awk -v nome="$nome" '$0 ~ "^[[:space:]]*" nome "[[:space:]]*=" {
        sub(/^[^=]+=[[:space:]]*/, ""); valor=$0
    } END { if (valor != "") print valor }' "$arquivo"
}
home_caixa="$(campo .env INEMA_HOME_HOST)"
home_caixa="${home_caixa#\'}"
home_caixa="${home_caixa%\'}"
home_caixa="${home_caixa:-/home/nmaldaner}"
presente() {
    if [[ -f "$2" ]]; then printf '%s: presente\n' "$1"; else printf '%s: falta\n' "$1"; fi
}
configurado() {
    local rotulo="$1" chave="$2" valor arquivo
    shift 2
    for arquivo in "$@"; do
        valor=$(campo "$arquivo" "$chave")
        if [[ -n "$valor" && "$valor" != '""' && "$valor" != "''" ]]; then
            printf '%s: configurado\n' "$rotulo"
            return
        fi
    done
    printf '%s: falta configurar\n' "$rotulo"
}

printf 'Servidor: %s | CPUs: %s\n' "$(hostname)" "$(nproc)"
free -h | awk '/^Mem:/ {print "Memória do servidor: " $2 " total, " $7 " disponível"}'
df -h . | awk 'NR==2 {print "Disco livre: " $4}'
printf '\nArquivos de instalação\n'
presente 'Dockerfile' Dockerfile
presente 'Configuração do Docker' .env
presente 'Catálogo de fluxos' fluxos.vps.json
presente 'Catálogo de comandos' skills.vps.json
presente 'Código do x3' "$projetos/yt-pub-x3/hub.py"
presente 'Código do painel' "$projetos/yt-pub-x3/dashboard/server.py"
presente 'Script de narração' voz.py
presente 'Integração HeyGen' heygen-api.mjs
presente 'Integração Groq' whisper-groq.py
presente 'Rede privada (cliente Tailscale)' "$(command -v tailscale || true)"

printf '\nConfiguração privada (somente presença)\n'
configurado 'Token do Telegram' BOT_TOKEN ../../.env
configurado 'Lista de chats' ALLOWED_CHAT_IDS ../../.env
configurado 'Senha do painel' X3_PAINEL_SENHA .env
configurado 'IDs do avatar' HEYGEN_AVATAR_ID .env
for item in GROQ_API_KEY HEYGEN_API_KEY ELEVENLABS_API_KEY FISH_AUDIO_API_KEY; do
    configurado "$item" "$item" .env "$projetos/wifi/.env" "$home_caixa/.config/inema/.env" "$home_caixa/.config/inema/openpcbotv2.env"
done

printf '\nEstado do container\n'
if ! command -v docker >/dev/null; then
    echo 'Docker: falta instalar.'
    exit 0
fi
if ! docker info >/dev/null 2>&1; then
    echo 'Docker: daemon indisponível para este usuário.'
    exit 0
fi
container="$(docker compose ps --status running -q motores 2>/dev/null || true)"
if [[ -z "$container" ]]; then
    echo 'Container desta instalação: parado ou ausente. Confira os arquivos acima antes de subir.'
    exit 0
fi
docker exec "$container" sh -c '
    for nome in VOZ_ATIVA WHISPER_GROQ X3 X3_PUBLICAR; do
        valor=$(printenv "$nome" || true)
        case "$valor" in 0) texto=desligado;; 1) texto=ligado;; *) texto=indefinido;; esac
        printf "%s: %s\n" "$nome" "$texto"
    done
    case "${HEYGEN_VIA:-}" in estudio|api|creditos|imagem|desativado) printf "Avatar: %s\n" "$HEYGEN_VIA";; *) echo "Avatar: configuração indefinida";; esac
    if command -v heygen >/dev/null; then
        printf "CLI HeyGen: %s\n" "$(heygen --version)"
        python3 -c "import json, os, pathlib
p = pathlib.Path(os.environ.get(\"HEYGEN_CONFIG_DIR\") or pathlib.Path.home() / \".heygen\") / \"credentials\"
try:
    oauth = bool(json.loads(p.read_text()).get(\"oauth\"))
except (OSError, ValueError, AttributeError):
    oauth = False
print(\"Login OAuth do HeyGen: \" + (\"arquivo presente\" if oauth else \"pendente\"))"
    fi
    if [ -n "${MOTORES_TIMERS:-}" ]; then echo "Horários: há grupos habilitados"; else echo "Horários: desligados"; fi
    codex login status >/dev/null 2>&1 && echo "Codex: login presente" || echo "Codex: login pendente"
    python3 -c "import importlib.util as u; print(\"Edge TTS: \" + (\"presente\" if u.find_spec(\"edge_tts\") else \"ausente\"))"
    for pasta in "${KOKORO_DIR:-$HOME/.local/state/inema-motores/kokoro}" /opt/kokoro; do
        if [ -s "$pasta/kokoro-v1.0.onnx" ] && [ -s "$pasta/voices-v1.0.bin" ]; then echo "Modelo Kokoro: presente"; break; fi
        if [ "$pasta" = /opt/kokoro ]; then echo "Modelo Kokoro: pendente de download"; fi
    done
    ps -eo args | awk '"'"'
        /^node dist\/index.js$/ {bot=1}
        /^python3 .*inema-whisper-groq / {groq=1}
        /^python3 hub.py$/ {x3=1}
        /^python3 dashboard\/server.py / {painel=1}
        END {
            print "Bot Telegram:", bot?"em execução":"parado";
            print "Transcrição Groq:", groq?"em execução":"parada";
            print "Fila x3:", x3?"em execução":"parada";
            print "Painel x3:", painel?"em execução":"parado"
        }'"'"'
'
