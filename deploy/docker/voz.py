#!/usr/bin/env python3
"""inema-voz — narração no container da VPS6, sem GPU (Nei, 03/12/2026: "já crie estas opções dentro do contêiner").

Motores:
  elevenlabs  API, clone da voz do Nei (ELEVENLABS_VOICE_ID = "NM2 Eventos Extremos"), eleven_multilingual_v2.
  fish        API do Fish Audio (FISH_AUDIO_API_KEY + FISH_VOICE_ID = reference_id de um clone).
  edge        Edge TTS (serviço da Microsoft, grátis), vozes fixas: pt-BR-AntonioNeural por padrão.
  kokoro      local em CPU (modelo instalado com inema-kokoro), voz pm_alex por padrão.

  inema-voz --texto-arquivo fala.txt --saida voz.mp3 [--motor auto|elevenlabs|fish|edge|kokoro] [--voz ID]
  --motor auto (padrão) tenta VOZ_MOTORES em ordem (padrão "elevenlabs,edge") e usa o primeiro que funcionar.
Saída: o arquivo em mp3 (ou wav, pela extensão) e, na última linha, `RESULT: <arquivo> <motor> <segundos>`.
Erro: `ERRO: <motivo>`, código 3. As chaves são lidas em runtime dos .env de ~/.config/inema (nunca impressas).
"""
import argparse, json, os, re, subprocess, sys, tempfile, urllib.request
from pathlib import Path

ENVS = [os.environ.get('VOZ_ENV_PATH', ''), str(Path.home() / '.config/inema/.env'),
        str(Path.home() / '.config/inema/openpcbotv2.env')]


def chave(nome):
    if os.environ.get(nome, '').strip().strip('"\'').strip():
        return os.environ[nome].strip().strip('"\'').strip()
    for f in filter(None, ENVS):
        try:
            for linha in Path(f).read_text().splitlines():
                m = re.match(rf'\s*{nome}\s*=\s*(.+?)\s*$', linha)
                if m:
                    v = m.group(1).strip().strip('"\'').strip()
                    if v:
                        return v
        except OSError:
            pass
    return ''


def post(url, corpo, cabecalhos, destino, timeout=300):
    req = urllib.request.Request(url, data=json.dumps(corpo).encode(), headers=cabecalhos, method='POST')
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            Path(destino).write_bytes(r.read())
    except urllib.error.HTTPError as e:
        raise RuntimeError(f'HTTP {e.code}: {e.read().decode(errors="replace")[:200]}')


def elevenlabs(texto, voz, bruto):
    k = chave('ELEVENLABS_API_KEY')
    voz = re.sub(r'\s+', '', voz or chave('ELEVENLABS_VOICE_ID'))  # LESSONS 119: espaço dentro das aspas do .env
    if not k or not voz:
        raise RuntimeError('ELEVENLABS_API_KEY/ELEVENLABS_VOICE_ID ausentes')
    post(f'https://api.elevenlabs.io/v1/text-to-speech/{voz}?output_format=mp3_44100_128',
         {'text': texto, 'model_id': os.environ.get('ELEVENLABS_MODELO', 'eleven_multilingual_v2')},
         {'xi-api-key': k, 'Content-Type': 'application/json', 'Accept': 'audio/mpeg'}, bruto + '.mp3')
    return bruto + '.mp3'


def fish(texto, voz, bruto):
    k = chave('FISH_AUDIO_API_KEY')
    voz = re.sub(r'\s+', '', voz or chave('FISH_VOICE_ID'))
    if not k:
        raise RuntimeError('FISH_AUDIO_API_KEY ausente')
    corpo = {'text': texto, 'format': 'mp3'}
    if voz:
        corpo['reference_id'] = voz
    post('https://api.fish.audio/v1/tts', corpo,
         {'Authorization': f'Bearer {k}', 'Content-Type': 'application/json'}, bruto + '.mp3')
    return bruto + '.mp3'


def edge(texto, voz, bruto):
    voz = voz or os.environ.get('EDGE_VOZ', 'pt-BR-AntonioNeural')
    r = subprocess.run([sys.executable, '-m', 'edge_tts', '--voice', voz, '--text', texto,
                        '--write-media', bruto + '.mp3'], capture_output=True, text=True, timeout=300)
    if r.returncode:
        raise RuntimeError((r.stderr or r.stdout)[-200:])
    return bruto + '.mp3'


def kokoro(texto, voz, bruto):
    legado = Path('/opt/kokoro')
    padrao = legado if (legado / 'kokoro-v1.0.onnx').is_file() else (
        Path.home() / '.local/state/inema-motores/kokoro'
    )
    pasta = Path(os.environ.get('KOKORO_DIR') or padrao)
    arquivos = ('kokoro-v1.0.onnx', 'voices-v1.0.bin')
    if not all((pasta / nome).is_file() for nome in arquivos):
        raise RuntimeError('modelo Kokoro ausente: execute inema-kokoro depois de autorizar o download')
    from kokoro_onnx import Kokoro
    import soundfile as sf
    k = Kokoro(str(pasta / 'kokoro-v1.0.onnx'), str(pasta / 'voices-v1.0.bin'))
    amostras, taxa = k.create(texto, voice=voz or os.environ.get('KOKORO_VOZ', 'pm_alex'),
                              speed=float(os.environ.get('KOKORO_VELOCIDADE', '1.0')), lang='pt-br')
    sf.write(bruto + '.wav', amostras, taxa)
    return bruto + '.wav'


MOTORES = {'elevenlabs': elevenlabs, 'fish': fish, 'edge': edge, 'kokoro': kokoro}


def duracao(arq):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', arq],
                       capture_output=True, text=True)
    try:
        return float(r.stdout.strip())
    except ValueError:
        return 0.0


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('--texto-arquivo', required=True)
    p.add_argument('--saida', required=True)
    p.add_argument('--motor', default='auto', choices=['auto', *MOTORES])
    p.add_argument('--voz', default='')
    a = p.parse_args()
    if os.environ.get('VOZ_ATIVA') == '0':
        print('ERRO: narração desativada no Docker. Confira VOZ_ATIVA no .env', file=sys.stderr)
        sys.exit(3)
    texto = re.sub(r'\s+', ' ', Path(a.texto_arquivo).read_text()).strip()
    if not texto:
        print('ERRO: texto vazio', file=sys.stderr); sys.exit(3)
    ordem = [a.motor] if a.motor != 'auto' else [m.strip() for m in os.environ.get('VOZ_MOTORES', 'elevenlabs,edge').split(',') if m.strip()]
    saida = Path(a.saida); saida.parent.mkdir(parents=True, exist_ok=True)
    falhas = []
    with tempfile.TemporaryDirectory() as tmp:
        for m in ordem:
            if m not in MOTORES:
                falhas.append(f'{m}: motor desconhecido'); continue
            try:
                bruto = MOTORES[m](texto, a.voz if a.motor != 'auto' else '', f'{tmp}/voz-{m}')
                r = subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', bruto, *(['-c:a', 'libmp3lame', '-b:a', '192k'] if saida.suffix == '.mp3' else []), str(saida)],
                                   capture_output=True, text=True)
                if r.returncode or duracao(str(saida)) <= 0:
                    raise RuntimeError(f'ffmpeg: {r.stderr[-200:]}')
                print(f'RESULT: {saida} {m} {duracao(str(saida)):.1f}')
                return
            except Exception as e:  # motor falhou: tenta o próximo da ordem
                falhas.append(f'{m}: {str(e)[:200]}')
                print(f'voz: {m} falhou — {str(e)[:200]}', file=sys.stderr)
    print('ERRO: nenhum motor de voz funcionou (' + ' | '.join(falhas) + ')', file=sys.stderr)
    sys.exit(3)


if __name__ == '__main__':
    main()
