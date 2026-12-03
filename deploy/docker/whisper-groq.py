#!/usr/bin/env python3
"""inema-whisper-groq — o "Whisper residente" da VPS6 (sem GPU), na mesma porta e no mesmo contrato do
inemavox/whisper_daemon.py, mas transcrevendo pelo Groq whisper-large-v3-turbo (Nei, 02/12/2026: liberou Groq
para a VPS6, pediu o menor custo; US$ 0,04/h).

  GET  /saude                                   -> {"ok": true, "modelo": "groq whisper-large-v3-turbo"}
  POST /transcrever {"audio": caminho, "lang": "pt", "words": true}
       -> {"language": ..., "segments": [{"start","end","text","words":[{"word","start","end"}]}]}

Quem usa: rtex/r7ex/cardshorts (rtex/whisper.py procura 127.0.0.1:7871 antes do Whisper local).
A chave GROQ_API_KEY é lida em runtime dos .env de ~/.config/inema (nunca impressa).
Liga: o entrypoint sobe quando WHISPER_GROQ=1 (padrão do compose da VPS).
"""
import json, os, re, sys, uuid, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

MODELO = os.environ.get('WHISPER_GROQ_MODELO', 'whisper-large-v3-turbo')
ENVS = [os.environ.get('GROQ_ENV_PATH', ''), str(Path.home() / '.config/inema/.env'),
        str(Path.home() / '.config/inema/openpcbotv2.env')]


def chave():
    if os.environ.get('GROQ_API_KEY', '').strip():
        return os.environ['GROQ_API_KEY'].strip()
    for f in filter(None, ENVS):
        try:
            for linha in Path(f).read_text().splitlines():
                m = re.match(r'\s*GROQ_API_KEY\s*=\s*(.+?)\s*$', linha)
                if m and m.group(1).strip('"\' '):
                    return m.group(1).strip('"\' ')
        except OSError:
            pass
    raise RuntimeError('GROQ_API_KEY ausente em ~/.config/inema')


def transcrever(audio, lang, words):
    b = '----gq' + uuid.uuid4().hex
    campos = {'model': MODELO, 'response_format': 'verbose_json', 'language': lang or 'pt', 'temperature': '0'}
    corpo = b''
    for k, v in campos.items():
        corpo += f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()
    for g in (['word', 'segment'] if words else ['segment']):
        corpo += f'--{b}\r\nContent-Disposition: form-data; name="timestamp_granularities[]"\r\n\r\n{g}\r\n'.encode()
    corpo += (f'--{b}\r\nContent-Disposition: form-data; name="file"; filename="{Path(audio).name}"\r\n'
              f'Content-Type: application/octet-stream\r\n\r\n').encode() + Path(audio).read_bytes() + f'\r\n--{b}--\r\n'.encode()
    req = urllib.request.Request('https://api.groq.com/openai/v1/audio/transcriptions', data=corpo, method='POST',
                                 headers={'Authorization': f'Bearer {chave()}', 'Content-Type': f'multipart/form-data; boundary={b}',
                                          'User-Agent': 'inema-whisper-groq'})
    r = json.loads(urllib.request.urlopen(req, timeout=600).read())
    pals = [{'word': w['word'].strip(), 'start': round(w['start'], 3), 'end': round(w['end'], 3)}
            for w in r.get('words', []) if w.get('word', '').strip()]
    segs = []
    for s in r.get('segments', []):
        item = {'start': round(s['start'], 3), 'end': round(s['end'], 3), 'text': s.get('text', '').strip()}
        if words:
            item['words'] = [w for w in pals if s['start'] - 0.01 <= w['start'] < s['end'] + 0.01]
        segs.append(item)
    if words:   # palavra que caiu entre segmentos vai para o último segmento que começou antes dela
        usadas = {id(w) for s in segs for w in s['words']}
        for w in pals:
            if id(w) not in usadas and segs:
                alvo = max((s for s in segs if s['start'] <= w['start']), key=lambda s: s['start'], default=segs[0])
                alvo['words'].append(w)
        for s in segs:
            s['words'].sort(key=lambda w: w['start'])
    return {'language': r.get('language', lang), 'segments': segs}


class H(BaseHTTPRequestHandler):
    def _json(self, code, obj):
        d = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code); self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(d)))
        self.end_headers(); self.wfile.write(d)

    def do_GET(self):
        self._json(200, {'ok': True, 'modelo': f'groq {MODELO}'}) if self.path == '/saude' else self._json(404, {'erro': 'rota'})

    def do_POST(self):
        if self.path != '/transcrever':
            return self._json(404, {'erro': 'rota'})
        try:
            req = json.loads(self.rfile.read(int(self.headers.get('Content-Length', 0))))
            self._json(200, transcrever(req['audio'], req.get('lang'), bool(req.get('words'))))
        except Exception as e:
            self._json(500, {'erro': str(e)[:300]})

    def log_message(self, *a):
        pass


if __name__ == '__main__':
    porta = int(sys.argv[sys.argv.index('--porta') + 1]) if '--porta' in sys.argv else 7871
    ThreadingHTTPServer(('127.0.0.1', porta), H).serve_forever()
