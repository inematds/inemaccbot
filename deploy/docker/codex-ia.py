#!/usr/bin/env python3
"""inema-codex-ia — versão "só Codex" dos ia.yaml dos motores, sem mexer nos repos.

Cada motor (rtex/producao, eventosextremospub/auto, finviral/auto…) escolhe o
provedor por etapa no seu ia.yaml, e o ia_motor.py aceita trocar o arquivo pela
variável INEMA_IA_CONFIG_<REPO>_<PASTA>. Este script lê o ia.yaml de cada repo,
grava uma cópia com TODA etapa em assinatura/codex e imprime as variáveis
(formato `export K=V`) para o entrypoint carregar antes de subir bot e timers.

O que muda em cada etapa: tipo=assinatura, motor=codex; modelo/esforço viram o
nível EXECUTOR do modelos.env quando a etapa era Claude ou API (a etapa já Codex
fica como está); sai `claude_dir` e sai `alternativa` (a reserva era o Claude).
API continua proibida: nada aqui liga `api.autorizada`.

Uso: inema-codex-ia <raiz-dos-projetos> <pasta-de-saida> <repo/pasta> [...]
"""
import re
import sys
from pathlib import Path

import yaml


def codexizar(d):
    for etapa in (d.get('etapas') or {}).values():
        if not isinstance(etapa, dict):
            continue
        era_codex = etapa.get('tipo') == 'assinatura' and etapa.get('motor') == 'codex'
        etapa['tipo'] = 'assinatura'
        etapa['motor'] = 'codex'
        if not era_codex:
            etapa['modelo'] = 'EXECUTOR'
            etapa['esforco'] = 'EXECUTOR'
        etapa.pop('claude_dir', None)
        etapa.pop('alternativa', None)
        if etapa.get('max_tokens') is None:
            etapa['max_tokens'] = 12000
    return d


def main(argv):
    if len(argv) < 4:
        print(__doc__, file=sys.stderr)
        return 2
    raiz, saida = Path(argv[1]), Path(argv[2])
    saida.mkdir(parents=True, exist_ok=True)
    for alvo in argv[3:]:
        origem = raiz / alvo / 'ia.yaml'
        if not origem.exists():
            print(f'# {alvo}: sem ia.yaml, pulado', file=sys.stderr)
            continue
        d = codexizar(yaml.safe_load(origem.read_text()))
        repo, pasta = Path(alvo).parts[0], Path(alvo).parts[-1]
        destino = saida / f'{repo}-{pasta}.yaml'
        destino.write_text('# GERADO por inema-codex-ia a partir de ' + str(origem) + ' — não editar\n'
                           + yaml.safe_dump(d, allow_unicode=True, sort_keys=False))
        chave = 'INEMA_IA_CONFIG_' + re.sub(r'[^A-Z0-9]', '_', (repo + '_' + pasta).upper())
        print(f'export {chave}={destino}')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv))
