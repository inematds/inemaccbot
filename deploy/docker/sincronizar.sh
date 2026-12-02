#!/bin/bash
# sincronizar.sh — leva da spark para a VPS6 o código dos repos que o inema-motores usa
# e este pacote Docker. Só código: sem mídia, sem estado, sem node_modules (o
# container compila para x86), sem o .env/banco do bot e sem .git/config (a VPS
# tem remotos/chaves próprios — ver wifi/VPS6-MIGRACAO.md).
#
# Uso:  deploy/docker/sincronizar.sh            (mostra o que mudaria: --dry-run)
#       deploy/docker/sincronizar.sh --aplicar  (copia de verdade)
set -euo pipefail
VPS="${VPS:-root@72.60.148.187}"
CHAVE="${CHAVE:-$HOME/.ssh/id_ed25519_inema}"
DEST=/home/nmaldaner/projetos
SRC="$HOME/projetos"
SSH="ssh -i $CHAVE -o ConnectTimeout=15"

SECO="--dry-run"; [ "${1:-}" = "--aplicar" ] && SECO=""

REPOS=(inemaccbot promoavatar explicavideos refazvideo rtex radar-viral eventosextremospub
       finviral saudeviral advviral futviral contaviral inema-design yt-pubx)

COMUM=(--exclude=node_modules/ --exclude=.git/config --exclude=__pycache__/ --exclude='*.pyc'
       --exclude=edicoes/ --exclude=output/ --exclude=longrun/ --exclude='*.log'
       --exclude='*.bak*' --exclude='*.lock' --max-size=40M)

# Catálogo do bot na VPS: só os fluxos/skills cujos repos vão para lá. O boot
# recusa entrada de repo ausente, e o compose monta estes dois por cima dos
# config/*.json do clone (a spark continua lendo os originais).
python3 - "$SRC/inemaccbot" "${REPOS[@]}" <<'PY'
import json, sys
raiz, repos = sys.argv[1], set(sys.argv[2:])
for nome in ('fluxos', 'skills'):
    itens = json.load(open(f'{raiz}/config/{nome}.json'))
    fica = [i for i in itens if not i.get('repo') or i['repo'] in repos]
    open(f'{raiz}/deploy/docker/{nome}.vps.json', 'w').write(json.dumps(fica, ensure_ascii=False, indent=2) + '\n')
    print(f'{nome}.vps.json:', ', '.join(i['command'] for i in fica))
PY

for r in "${REPOS[@]}"; do
  extra=()
  case "$r" in
    inemaccbot) extra=(--exclude=/state/ --exclude=/.env --exclude='/.env.*' --exclude='/inemaccbot.db*'
                       --exclude=/dist/ --exclude=/backups/ --exclude=/deploy/docker/.env) ;;
    explicavideos) extra=(--exclude=/videos/ --exclude=/textos/) ;;
    rtex) extra=(--exclude=/producao/saida/) ;;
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
