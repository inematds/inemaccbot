#!/usr/bin/env python3
"""gen-imagem.py do Docker: a mesma linha de comando do wrapper do inemaimg, mas a imagem
sai do Codex image_gen (assinatura, nunca API). Nei, 07/12/2026: "imagens no codex".

Entra por bind-mount sobre promoavatar/scripts/gen-imagem.py e sobre a cópia da skill
reel-edita-inema (os repos não mudam). A VPS não tem placa de vídeo, então o inemaimg
(flux2-klein local) não existe aqui.

Uso (igual ao original; --model/--steps/--seed/--seed-key/--host são aceitos e ignorados):
  python3 gen-imagem.py --prompt "..." --out capa.png [--width 1088] [--height 1920]
Saída: PNG no tamanho EXATO pedido (corte pelo centro, sem esticar), porque o preparar.py
compara as dimensões para decidir se reaproveita a imagem. Última linha: "OK imagem -> <out>".
"""
import argparse
import os
import shutil
import struct
import subprocess
import sys
import tempfile
from pathlib import Path

PEDIDO = ("Use a ferramenta de geração de imagem (image_gen) para criar UMA imagem {orient}, "
          "proporção próxima de {w}x{h}. Luz neutra, balanço de branco neutro, nunca amarelado. "
          "Todo texto que aparecer na imagem em português do Brasil, com acentos corretos. "
          "Nenhum logotipo, nenhuma marca d'água. Salve o arquivo final exatamente como "
          "./arte.png neste diretório e responda só 'ok'.\n\nImagem: {prompt}")


def dimensoes(caminho: Path):
    try:
        return struct.unpack(">II", caminho.read_bytes()[16:24])
    except Exception:
        return (0, 0)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--prompt", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--width", type=int, default=1024)
    ap.add_argument("--height", type=int, default=1024)
    for ignorado in ("--model", "--steps", "--seed", "--seed-key", "--host"):
        ap.add_argument(ignorado, default=None)
    a = ap.parse_args()

    w, h = a.width, a.height
    orient = "vertical" if h > w else ("horizontal" if w > h else "quadrada")
    env = {**os.environ, "PATH": f"{Path.home()}/.npm-global/bin:{os.environ.get('PATH', '')}"}
    with tempfile.TemporaryDirectory(prefix="gen-imagem-") as d:
        d = Path(d)
        try:
            r = subprocess.run(
                ["codex", "exec", "--skip-git-repo-check", "--dangerously-bypass-approvals-and-sandbox", "-"],
                input=PEDIDO.format(orient=orient, w=w, h=h, prompt=a.prompt), cwd=d,
                capture_output=True, text=True, timeout=int(os.environ.get("GEN_IMAGEM_TIMEOUT", "1500")), env=env)
        except subprocess.TimeoutExpired:
            print("ERRO codex: tempo esgotado sem imagem", file=sys.stderr)
            sys.exit(2)
        arte = d / "arte.png"
        if not arte.exists():
            print(f"ERRO codex: sem imagem. {(r.stderr or r.stdout)[-300:]}", file=sys.stderr)
            sys.exit(2)
        origem = dimensoes(arte)
        ajuste = ""
        if origem != (w, h):
            pronto = d / "final.png"
            f = subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(arte), "-vf",
                                f"scale={w}:{h}:force_original_aspect_ratio=increase:flags=lanczos,crop={w}:{h}",
                                "-frames:v", "1", str(pronto)], capture_output=True, text=True)
            if f.returncode != 0 or dimensoes(pronto) != (w, h):
                print(f"ERRO: não consegui levar {origem} a {w}x{h}: {f.stderr[-200:]}", file=sys.stderr)
                sys.exit(3)
            arte, ajuste = pronto, f", {origem[0]}x{origem[1]} -> {w}x{h}"
        Path(a.out).parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(arte, a.out)
    print(f"OK imagem -> {a.out} (codex image_gen{ajuste})")


if __name__ == "__main__":
    main()
