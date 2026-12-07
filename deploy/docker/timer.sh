#!/bin/bash
# inema-timer <grupo> <nome> -- <comando...>
#
# Porteiro dos timers do container. O crontab chama TODOS os motores sempre;
# quem decide se roda é a variável MOTORES_TIMERS (no .env do compose):
#   MOTORES_TIMERS=            (vazio, padrão) → nada roda. A spark segue dona.
#   MOTORES_TIMERS=clima,radar → só esses grupos.
#   MOTORES_TIMERS=todos       → tudo.
# Grupos: clima (eventosextremospub), radar (radar-viral + os 5 nichos),
#         producao (rtex-producao e r7ex-producao: sem ele, /rtex e /r7ex param na fase producao).
# Cada nome roda uma vez por vez (flock): rodada que ainda não acabou não ganha gêmea.
set -uo pipefail
grupo="$1"; nome="$2"; shift 2
[ "${1:-}" = "--" ] && shift

ligados=",${MOTORES_TIMERS:-},"
case "$ligados" in
  *,todos,*|*,"$grupo",*|*,"$nome",*) ;;
  *) exit 0 ;;
esac

[ -f "$HOME/.local/state/inema-motores/ambiente.sh" ] && . "$HOME/.local/state/inema-motores/ambiente.sh"
logs="$HOME/projetos/inemaccbot/state/timers"
mkdir -p "$logs" "$HOME/.local/state/inema-motores/travas"
trava="$HOME/.local/state/inema-motores/travas/$nome.lock"
{
  echo "=== $(date '+%F %T') $nome: $*"
  flock -n "$trava" "$@"
  echo "=== $(date '+%F %T') $nome: saiu $?"
} >> "$logs/$nome.log" 2>&1
