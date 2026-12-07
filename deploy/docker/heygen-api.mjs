// heygen-api.mjs — adapta o `heygen-studio.mjs` para as três rotas da VPS.
//
// Decisão do Nei (02/12/2026): na VPS6 o avatar sai "só por api usando o avatar tipo III".
// Este arquivo entra no container por bind-mount POR CIMA dos dois estúdios:
//   explicavideos/engine/heygen-studio.mjs  (explicavideo, eventos, finviral, saudeviral…)
//   rtex/heygen/heygen-studio.mjs           (rtex)
// Os repos não mudam e a spark segue no estúdio. Mesma linha de comando e mesmo contrato de
// saída que os chamadores leem:
//   node heygen-studio.mjs --titulo <t> --fala-arquivo <arq> [--perfil <dir>] [--template <t>] [--seco]
//   → imprime `create-v4/<id32>` (o id) e, na última linha, `RESULT: <titulo>`; erro = `ERRO: <motivo>`, saída 3.
// O downloader da VPS usa a mesma rota escolhida para a geração.
//
// Rota (HEYGEN_VIA):
//   estudio  navegador com perfil logado e template preparado.
//   api       (padrão) POST /v3/videos com a HEYGEN_API_KEY — debita o saldo pré-pago da API.
//   creditos  `heygen video create` pela CLI com login OAuth — debita os créditos da assinatura.
// Avatar e voz: HEYGEN_AVATAR_ID / HEYGEN_VOICE_ID (no env do Docker). Engine: HEYGEN_ENGINE, padrão
// avatar_iii (o barato; omitir faz a API usar o Avatar IV, 3–4× mais caro).
// --template é aceito e ignorado (o look vem do HEYGEN_AVATAR_ID); --perfil idem.
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { chaveHeygen, exigirOAuth, heygenCli } from './heygen-creditos.mjs';

const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : d; };
const sair = (m) => { console.error(`ERRO: ${m}`); process.exit(3); };
const TITULO = arg('titulo');
const ARQ = arg('fala-arquivo');
const SECO = process.argv.includes('--seco');
if (!TITULO || !ARQ) sair('uso: --titulo <t> --fala-arquivo <arq> [--seco]');
// fala em uma linha, como no estúdio
const FALA = readFileSync(ARQ, 'utf8').replace(/\s+/g, ' ').trim();
if (!FALA) sair(`${TITULO} sem texto para falar`);
if (FALA.length > 4500) sair('bloco excede o teto local de 4500 caracteres');

const VIA = (process.env.HEYGEN_VIA || 'creditos').trim();
if (VIA === 'desativado') sair('avatar e imagem com voz desativados no Docker. Confira HEYGEN_VIA no .env');
if (!['estudio', 'api', 'creditos', 'imagem'].includes(VIA)) {
  sair('HEYGEN_VIA inválido. Use desativado, estudio, api, creditos ou imagem');
}
if (VIA === 'estudio') {
  const args = process.argv.slice(2);
  if (!args.includes('--perfil')) {
    args.push('--perfil', process.env.HEYGEN_PERFIL_CHROME || `${homedir()}/.cache/inemaccbot/perfil-heygen`);
  }
  const original = fileURLToPath(new URL('./heygen-studio.original-vps.mjs', import.meta.url));
  const r = spawnSync(process.execPath, [original, ...args], { stdio: 'inherit' });
  process.exit(r.status ?? 3);
}

// HEYGEN_VIA=imagem (Nei, 03/12/2026: "em vez do heygen coloca uma imagem"): NADA vai ao HeyGen. A fala vira voz pelo
// inema-voz (motor em AVATAR_IMAGEM_VOZ, sem cair em outro), por cima de uma imagem parada (AVATAR_IMAGEM, padrão o
// emblema INEMA.club) com zoom lento. O mp4 fica em ~/.local/state/inema-motores/avatar-imagem/<id>.mp4 e o
// heygen-baixar-vps.mjs entrega dali quando o chamador pede o download desse id.
if (VIA === 'imagem') {
  if (process.env.VOZ_ATIVA === '0') sair('narração desativada no Docker. Confira VOZ_ATIVA no .env');
  const { mkdirSync, writeFileSync, existsSync } = await import('node:fs');
  const { randomBytes } = await import('node:crypto');
  const motor = (process.env.AVATAR_IMAGEM_VOZ || 'edge').trim();
  const img = process.env.AVATAR_IMAGEM || `${homedir()}/projetos/wifi/marca-inema-club/logo-inema-club-quadrado.png`;
  if (!existsSync(img)) sair(`imagem do avatar não existe: ${img}`);
  const pasta = `${homedir()}/.local/state/inema-motores/avatar-imagem`;
  mkdirSync(pasta, { recursive: true });
  const idLocal = randomBytes(16).toString('hex');
  console.log(`${new Date().toISOString().slice(11, 19)} sem HeyGen: imagem + voz ${motor} para "${TITULO}", ${FALA.length} caracteres`);
  if (SECO) { console.log(`SECO: imagem ${img}, voz ${motor}`); console.log(`RESULT: ${TITULO}`); process.exit(0); }
  writeFileSync(`${pasta}/${idLocal}.txt`, FALA);
  try {
    const v = execFileSync('inema-voz', ['--texto-arquivo', `${pasta}/${idLocal}.txt`, '--saida', `${pasta}/${idLocal}.mp3`, '--motor', motor],
      { encoding: 'utf8', timeout: 900_000 });
    console.log(v.trim().split('\n').pop());
    // 1920x1080, 25 fps, aac 48 kHz como o bloco do HeyGen; emblema no centro, fundo #0c0c10, zoom lento (até 1,08×)
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-loop', '1', '-framerate', '25', '-i', img, '-i', `${pasta}/${idLocal}.mp3`,
      '-filter_complex', "[0:v]scale=900:900:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=0x0c0c10,"
        + "zoompan=z='min(1+0.0004*on,1.08)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1920x1080:fps=25,format=yuv420p[v]",
      '-map', '[v]', '-map', '1:a', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-c:a', 'aac', '-ar', '48000', '-b:a', '192k',
      '-shortest', `${pasta}/${idLocal}.mp4`], { timeout: 1_800_000 });
  } catch (e) { sair(`avatar-imagem: ${String(e.stderr || e.stdout || e.message).slice(-300)}`); }
  console.log(`ENVIADO create-v4/${idLocal}`);
  console.log(`RESULT: ${TITULO}`);
  process.exit(0);
}

const AVATAR = (process.env.HEYGEN_AVATAR_ID || '').trim();
const VOZ = (process.env.HEYGEN_VOICE_ID || '').trim();
const ENGINE = (process.env.HEYGEN_ENGINE || 'avatar_iii').trim();
if (!AVATAR || !VOZ) sair('HEYGEN_AVATAR_ID e HEYGEN_VOICE_ID precisam estar no env do Docker');
const corpo = {
  type: 'avatar', avatar_id: AVATAR, voice_id: VOZ, script: FALA, title: TITULO,
  engine: { type: ENGINE }, aspect_ratio: '16:9', output_format: 'mp4',
};
const passo = (m) => console.log(`${new Date().toISOString().slice(11, 19)} ${m}`);
passo(`HeyGen por ${VIA === 'creditos' ? 'CLI (créditos da assinatura)' : 'API (saldo pré-pago)'}: "${TITULO}", ${FALA.length} caracteres, ${ENGINE}`);
if (SECO) { console.log(`SECO: ${JSON.stringify({ ...corpo, script: `${FALA.slice(0, 80)}…` })}`); console.log(`RESULT: ${TITULO}`); process.exit(0); }

let id;
if (VIA === 'creditos') {
  try {
    exigirOAuth();
    // O mesmo pedido reutiliza a chave em uma retentativa da fila.
    const chave = createHash('sha256').update(JSON.stringify(corpo)).digest('hex');
    const d = heygenCli(['video', 'create', '--idempotency-key', chave, '-d', JSON.stringify(corpo)], 300_000);
    id = d.data?.video_id ?? d.data?.id;
  } catch (erro) { sair(erro.message); }
  if (!id) sair('heygen cli sem video_id');
} else {
  let chave;
  try { chave = chaveHeygen(); } catch (erro) { sair(erro.message); }
  // saldo antes: sem saldo a API devolve 400 genérico; aqui o motivo fica claro
  try {
    const r = await fetch('https://api.heygen.com/v3/users/me', { headers: { 'X-Api-Key': chave }, signal: AbortSignal.timeout(30_000) });
    const saldo = (await r.json())?.data?.wallet?.remaining_balance;
    if (typeof saldo === 'number') {
      passo(`saldo da API: US$ ${saldo.toFixed(2)}`);
      const estimado = (FALA.length / 15) * 0.0167;   // ~15 caracteres por segundo de fala; US$ 0,0167/s no avatar_iii
      if (saldo < estimado) sair(`saldo da API do HeyGen US$ ${saldo.toFixed(2)} < estimado US$ ${estimado.toFixed(2)} para "${TITULO}" (recarregar ou HEYGEN_VIA=creditos)`);
    }
  } catch {}
  const r = await fetch('https://api.heygen.com/v3/videos', {
    method: 'POST',
    headers: { 'X-Api-Key': chave, 'Content-Type': 'application/json', 'Idempotency-Key': `vps6-${TITULO}` },
    body: JSON.stringify(corpo), signal: AbortSignal.timeout(120_000),
  });
  const txt = await r.text();
  if (!r.ok) sair(`API HTTP ${r.status}: ${txt.slice(0, 300)}`);
  const d = JSON.parse(txt || '{}');
  id = d.data?.video_id ?? d.data?.id;
  if (!id) sair(`API sem video_id: ${txt.slice(0, 200)}`);
}
if (!/^[0-9a-f]{32}$/.test(id)) sair(`id fora do formato esperado: ${id}`);
// os chamadores tiram o id deste padrão (herança do estúdio, cuja URL do editor era create-v4/<id>)
console.log(`ENVIADO create-v4/${id}`);
console.log(`RESULT: ${TITULO}`);
