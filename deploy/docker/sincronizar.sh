#!/bin/bash
# sincronizar.sh — leva da spark para a VPS6 o código dos repos que o inema-motores usa
# e este pacote Docker. Só código: sem mídia, sem estado, sem node_modules (o
# container compila para x86), sem o .env/banco do bot e sem .git/config (a VPS
# tem remotos/chaves próprios — ver wifi/VPS6-MIGRACAO.md).
#
# Uso:  deploy/docker/sincronizar.sh            (mostra o que mudaria: --dry-run)
#       deploy/docker/sincronizar.sh --aplicar  (copia de verdade)
set -euo pipefail
# Destino e chave ficam FORA do git (o repo é público): deploy/docker/vps.local, com
#   VPS=root@<ip-da-vps>
#   CHAVE=$HOME/.ssh/<chave-que-entra-na-vps>
# (os valores da VPS6 estão em ~/projetos/wifi/VPS.md).
[ -f "$(dirname "$0")/vps.local" ] && . "$(dirname "$0")/vps.local"
VPS="${VPS:?defina VPS=root@<ip> em deploy/docker/vps.local}"
CHAVE="${CHAVE:?defina CHAVE=<arquivo da chave ssh> em deploy/docker/vps.local}"
DEST=/home/nmaldaner/projetos
SRC="$HOME/projetos"
SSH="ssh -i $CHAVE -o ConnectTimeout=15"

SECO="--dry-run"; [ "${1:-}" = "--aplicar" ] && SECO=""

REPOS=(inemaccbot promoavatar explicavideos refazvideo rtex r7ex radar-viral eventosextremospub
       finviral saudeviral advviral futviral contaviral inema-design yt-pubx yt-pub-x3)

COMUM=(--exclude=node_modules/ --exclude=.git/config --exclude=__pycache__/ --exclude='*.pyc'
       --exclude=edicoes/ --exclude=output/ --exclude=longrun/ --exclude='*.log'
       --exclude='*.bak*' --exclude='*.lock' --exclude=.env
       --exclude='/deploy/docker/vps.local' --max-size=40M)

# Gera os catálogos apenas ao aplicar. O ensaio do rsync continua só leitura.
if [ -z "$SECO" ]; then
  python3 "$(dirname "$0")/catalogos-vps.py" "${REPOS[@]}"
fi

for r in "${REPOS[@]}"; do
  extra=()
  case "$r" in
    inemaccbot) extra=(--exclude=/state/ --exclude=/.env --exclude='/.env.*' --exclude='/inemaccbot.db*'
                       --exclude=/dist/ --exclude=/backups/ --exclude=/deploy/docker/.env) ;;
    explicavideos) extra=(--exclude=/videos/ --exclude=/textos/) ;;
    rtex|r7ex) extra=(--exclude=/producao/saida/ --exclude=/producao/estado.json --exclude=/fila/fila.json) ;;
    # x3 da VPS = só o código (Nei, 04/12/2026). Fila, banco, canais e logins são da spark: copiar
    # faria dois hubs publicarem nos mesmos canais. A VPS nasce sem canal e em simulação.
    yt-pub-x3) extra=(--exclude=/data/ --exclude=/entrada/ --include=/canais/_exemplo.yaml
                      --exclude='/canais/*' --exclude=/.env --exclude=/handoffs/ --exclude='*.jsonl') ;;
  esac
  echo "== $r"
  rsync -az $SECO --info=stats0,name0 -e "$SSH" "${COMUM[@]}" "${extra[@]}" "$SRC/$r/" "$VPS:$DEST/$r/"
done

# Do wifi só os scripts (inema-traduz, fila-vaga, avisos) — o resto já está lá desde 04/11.
echo "== wifi/scripts"
rsync -az $SECO -e "$SSH" "${COMUM[@]}" "$SRC/wifi/scripts/" "$VPS:$DEST/wifi/scripts/"
# modelos.env: os níveis INEMA_CODEX_* que o ia_motor resolve (a cópia da VPS era de 04/11).
echo "== modelos.env"
rsync -az $SECO -e "$SSH" "$HOME/.config/inema/modelos.env" "$VPS:/home/nmaldaner/.config/inema/modelos.env"

if [ -z "$SECO" ]; then
  $SSH "$VPS" "chown -R nmaldaner:nmaldaner $DEST /home/nmaldaner/.config/inema"
  echo "pronto. Na VPS: cd $DEST/inemaccbot/deploy/docker && docker compose up -d --build"
else
  echo "(dry-run — repita com --aplicar)"
fi
