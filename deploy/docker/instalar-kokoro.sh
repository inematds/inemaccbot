#!/usr/bin/env bash
# Baixa os arquivos do modelo apenas quando este comando for chamado no container.
set -euo pipefail

destino="${KOKORO_DIR:-$HOME/.local/state/inema-motores/kokoro}"
modelo=kokoro-v1.0.onnx
vozes=voices-v1.0.bin
origem=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0

if [[ -z "${KOKORO_DIR:-}" && -s "/opt/kokoro/$modelo" && -s "/opt/kokoro/$vozes" ]]; then
    echo 'Kokoro: modelo e vozes já incluídos na imagem.'
    exit 0
fi

mkdir -p "$destino"
exec 9>"$destino/.instalacao.lock"
flock 9
if [[ -s "$destino/$modelo" && -s "$destino/$vozes" ]]; then
    echo 'Kokoro: modelo e vozes já instalados.'
    exit 0
fi

temporario=$(mktemp -d "$destino/.download.XXXXXX")
trap 'rm -f "$temporario/$modelo" "$temporario/$vozes"; rmdir "$temporario"' EXIT
for arquivo in "$modelo" "$vozes"; do
    curl --fail --silent --show-error --location --retry 2 --connect-timeout 15 --max-time 600 \
        "$origem/$arquivo" -o "$temporario/$arquivo"
    test -s "$temporario/$arquivo"
done
mv "$temporario/$vozes" "$destino/$vozes"
mv "$temporario/$modelo" "$destino/$modelo"
echo 'Kokoro: modelo e vozes instalados.'
