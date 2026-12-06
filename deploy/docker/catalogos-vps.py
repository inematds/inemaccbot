#!/usr/bin/env python3
"""Gera os catálogos montados pelo Compose. Argumentos opcionais listam os repos a sincronizar."""
import json
import sys
from pathlib import Path
from tempfile import NamedTemporaryFile

pasta = Path(__file__).resolve().parent
bot = pasta.parent.parent
repos = set(sys.argv[1:]) or {p.name for p in bot.parent.iterdir() if p.is_dir()}

for nome in ("fluxos", "skills"):
    itens = json.loads((bot / "config" / f"{nome}.json").read_text())
    if nome == "fluxos":
        selecionados = [item for item in itens if item.get("repo") in repos]
    else:
        selecionados = [
            item for item in itens
            if item["command"] == "refazvideo" and "refazvideo" in repos
        ]
    destino = pasta / f"{nome}.vps.json"
    with NamedTemporaryFile(mode="w", dir=pasta, encoding="utf-8", delete=False) as arquivo:
        json.dump(selecionados, arquivo, ensure_ascii=False, indent=2)
        arquivo.write("\n")
    temporario = Path(arquivo.name)
    try:
        temporario.chmod(0o644)
        temporario.replace(destino)
    finally:
        temporario.unlink(missing_ok=True)
    print(f"{destino.name}: {', '.join(item['command'] for item in selecionados)}")
