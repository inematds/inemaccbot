#!/usr/bin/env bash
# transcribe-groq.sh <audio_in> <json_out>  — transcrição com tempo por palavra (pt)
#
# QUEM transcreve é o painel (card exb, Recursos → INEMA_TRANSCRICAO_MOTOR/_MODELO/_RESERVA no modelos.env), pelo
# transcrever_v1.py do inemavox (Nei, 22/12/2026: "leva tudo para o painel"). O nome do arquivo ficou por causa de quem chama.
# Sem inemavox ou sem modelos.env (VPS, caixa Docker), continua o de sempre: Groq com a chave dessa máquina.
set -euo pipefail
IN="$1"; OUT="$2"

VOX="${INEMAVOX_DIR:-$HOME/projetos/inemavox}"
CENTRAL="${INEMA_MODELOS_ENV:-$HOME/.config/inema/modelos.env}"
if [ -f "$VOX/transcrever_v1.py" ] && [ -f "$CENTRAL" ] && [ ! -e /usr/local/bin/inema-whisper-groq ]; then
  IN="$(realpath "$IN")"; OUT="$(realpath -m "$OUT")"
  TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
  MOTOR="$(cd "$VOX" && python3 -c 'from modelo_central import transcricao; print(transcricao()[0][0])')"
  FILA="$HOME/projetos/wifi/scripts/gpu-fila"; PRE=()
  if [ "$MOTOR" = whisper-local ] && [ -x "$FILA" ]; then PRE=("$FILA" reel-whisper --); fi
  if ! (cd "$VOX" && "${PRE[@]}" python3 transcrever_v1.py --in "$IN" --outdir "$TMP/t" --src pt --words) >"$TMP/log" 2>&1; then
    echo "ERRO: a transcrição falhou (principal e reserva do painel):" >&2
    grep -F '[error]' "$TMP/log" >&2 || tail -5 "$TMP/log" >&2
    exit 1
  fi
  python3 - "$TMP/t/transcript.json" "$OUT" "$(grep -F '[transcription] motor' "$TMP/log" | tail -1)" <<'PY'
import json, sys
segs = json.load(open(sys.argv[1]))
words = [w for s in segs for w in s.get("words", [])]
if not words:
    sys.exit("ERRO: transcrição sem tempo por palavra")
json.dump({"text": " ".join(s["text"] for s in segs), "words": words, "segments": segs}, open(sys.argv[2], "w"), ensure_ascii=False, indent=2)
print(f"OK transcript -> {sys.argv[2]} · {len(words)} words · dur~{words[-1]['end']:.1f}s · {sys.argv[3].split('motor ')[-1]}")
PY
  exit 0
fi

# Carrega a GROQ_API_KEY em runtime (nunca imprime).
#
# O caminho é VARIÁVEL, não literal: o default é a máquina de casa (onde o
# openpcbotv2 existe), mas numa VPS esse repo não existe e o caminho literal
# fazia o script morrer no `.` antes de chegar na API. Lá, aponte o
# GROQ_ENV_PATH para um arquivo só dela (chmod 600) com a linha GROQ_API_KEY=.
#
# Se a chave já vier do ambiente (systemd, export), nada precisa ser lido.
GROQ_ENV_PATH="${GROQ_ENV_PATH:-$HOME/projetos/openpcbotv2/.env}"
if [ -z "${GROQ_API_KEY:-}" ]; then
  if [ -f "$GROQ_ENV_PATH" ]; then
    set -a; . "$GROQ_ENV_PATH"; set +a
  else
    echo "ERRO: sem GROQ_API_KEY no ambiente e sem o arquivo $GROQ_ENV_PATH." >&2
    echo "      Aponte GROQ_ENV_PATH para um arquivo com GROQ_API_KEY=, ou exporte a chave." >&2
    exit 2
  fi
fi
: "${GROQ_API_KEY:?GROQ_API_KEY vazia após ler $GROQ_ENV_PATH}"
python3 - "$IN" "$OUT" <<'PY'
import sys, os, json, urllib.request, mimetypes, uuid
inp, out = sys.argv[1], sys.argv[2]
key = os.environ["GROQ_API_KEY"]
url = "https://api.groq.com/openai/v1/audio/transcriptions"
boundary = "----gq" + uuid.uuid4().hex
def part(name, value):
    return (f'--{boundary}\r\nContent-Disposition: form-data; name="{name}"\r\n\r\n{value}\r\n').encode()
data = open(inp, "rb").read()
fn = os.path.basename(inp)
body = b""
body += part("model", "whisper-large-v3-turbo")
body += part("language", "pt")
body += part("response_format", "verbose_json")
body += (f'--{boundary}\r\nContent-Disposition: form-data; name="timestamp_granularities[]"\r\n\r\nword\r\n').encode()
body += (f'--{boundary}\r\nContent-Disposition: form-data; name="timestamp_granularities[]"\r\n\r\nsegment\r\n').encode()
body += (f'--{boundary}\r\nContent-Disposition: form-data; name="file"; filename="{fn}"\r\n'
         f'Content-Type: application/octet-stream\r\n\r\n').encode() + data + b"\r\n"
body += (f'--{boundary}--\r\n').encode()
req = urllib.request.Request(url, data=body, headers={
    "Authorization": f"Bearer {key}",
    "Content-Type": f"multipart/form-data; boundary={boundary}",
    "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
})
with urllib.request.urlopen(req, timeout=300) as r:
    j = json.loads(r.read())
# normaliza para {"text":..., "words":[{word,start,end}], "segments":[...]}
words = j.get("words", []) or []
norm = {"text": j.get("text",""), "words": words, "segments": j.get("segments", [])}
json.dump(norm, open(out,"w"), ensure_ascii=False, indent=2)
print(f"OK transcript -> {out} · {len(words)} words · dur~{(words[-1]['end'] if words else 0):.1f}s")
PY
