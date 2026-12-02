#!/bin/bash
# systemd-run de mentira para o inema-motores (no container não existe systemd).
#
# Os motores usam `systemd-run --user` por dois motivos: teto de memória
# (-p MemoryMax=…) e rodar fora do processo do bot. Aqui o teto é o mem_limit do
# container, então as -p de memória são ignoradas; o resto vira:
#   --scope ou --wait  → roda em PRIMEIRO plano e devolve o código de saída;
#   sem eles (serviço) → roda DESTACADO (setsid), log em ~/.local/state/inema-motores/systemd-run/<unit>.log,
#                        e sai 0 na hora, como o systemd-run de verdade.
# Respeita --setenv/-E K=V, --property=WorkingDirectory=… / -p WorkingDirectory=… e --unit.
set -uo pipefail
scope=0; wait=0; unit="run-$$-$(date +%s)"; cwd=""; envs=()
while [ $# -gt 0 ]; do
  case "$1" in
    --scope) scope=1 ;;
    --wait|--pipe|-P) wait=1 ;;
    --user|--collect|-G|-q|--quiet|--no-block|--same-dir|-d) [ "$1" = --same-dir ] || [ "$1" = -d ] && cwd="$PWD" ;;
    --unit=*) unit="${1#--unit=}" ;;
    -u|--unit) shift; unit="$1" ;;
    --slice=*|--description=*|--service-type=*|--nice=*|--uid=*|--gid=*) ;;
    --slice|--description|--service-type|--nice|--uid|--gid) shift ;;
    --setenv=*) envs+=("${1#--setenv=}") ;;
    -E|--setenv) shift; envs+=("$1") ;;
    --property=*|-p*)
      if [ "$1" = -p ] || [ "$1" = --property ]; then shift; prop="$1"; else prop="${1#--property=}"; prop="${prop#-p}"; fi
      case "$prop" in WorkingDirectory=*) cwd="${prop#WorkingDirectory=}" ;; esac ;;
    --) shift; break ;;
    -*) echo "systemd-run (inema-motores): opção ignorada $1" >&2 ;;
    *) break ;;
  esac
  shift
done
[ $# -gt 0 ] || { echo "systemd-run (inema-motores): sem comando" >&2; exit 2; }
[ -n "$cwd" ] && cd "$cwd"
for e in "${envs[@]+"${envs[@]}"}"; do export "$e"; done

if [ "$scope" = 1 ] || [ "$wait" = 1 ]; then
  exec "$@"
fi
logs="$HOME/.local/state/inema-motores/systemd-run"; mkdir -p "$logs"
setsid nohup "$@" >"$logs/$unit.log" 2>&1 < /dev/null &
echo "Running as unit: $unit.service (inema-motores, log $logs/$unit.log)" >&2
exit 0
