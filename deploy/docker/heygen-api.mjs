// heygen-api.mjs — o `heygen-studio.mjs` da VPS: cria o avatar pela API do HeyGen, sem navegador.
//
// Decisão do Nei (02/12/2026): na VPS6 o avatar sai "só por api usando o avatar tipo III".
// Este arquivo entra no container por bind-mount POR CIMA dos dois estúdios:
//   explicavideos/engine/heygen-studio.mjs  (explicavideo, eventos, finviral, saudeviral…)
//   rtex/heygen/heygen-studio.mjs           (rtex)
// Os repos não mudam e a spark segue no estúdio. Mesma linha de comando e mesmo contrato de
// saída que os chamadores leem:
//   node heygen-studio.mjs --titulo <t> --fala-arquivo <arq> [--perfil <dir>] [--template <t>] [--seco]
//   → imprime `create-v4/<id32>` (o id) e, na última linha, `RESULT: <titulo>`; erro = `ERRO: <motivo>`, saída 3.
// O download continua no heygen-estudio-baixar.mjs (GET /v3/videos/<id>, já é API).
//
// Rota (HEYGEN_VIA):
//   api       (padrão) POST /v3/videos com a HEYGEN_API_KEY — debita o saldo pré-pago da API.
//   creditos  `heygen video create` pela CLI com login OAuth — debita os créditos da assinatura.
// Avatar e voz: HEYGEN_AVATAR_ID / HEYGEN_VOICE_ID (no env do Docker). Engine: HEYGEN_ENGINE, padrão
// avatar_iii (o barato; omitir faz a API usar o Avatar IV, 3–4× mais caro).
// --template é aceito e ignorado (o look vem do HEYGEN_AVATAR_ID); --perfil idem.
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { execFileSync } from 'node:child_process';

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

const VIA = (process.env.HEYGEN_VIA || 'api').trim();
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

function chaveApi() {
  for (const f of [process.env.HEYGEN_ENV_PATH, `${homedir()}/projetos/openpcbotv2/.env`, `${homedir()}/projetos/wifi/.env`].filter(Boolean)) {
    try {
      for (const l of readFileSync(f, 'utf8').split('\n')) {
        const m = l.match(/^\s*HEYGEN_API_KEY\s*=\s*(.+?)\s*$/);
        if (m) return m[1].replace(/^['"]|['"]$/g, '');
      }
    } catch {}
  }
  sair('HEYGEN_API_KEY não encontrada');
}

let id;
if (VIA === 'creditos') {
  // A chave de API no ambiente vence o login OAuth na CLI: tirar, senão cobraria do saldo da API.
  const { HEYGEN_API_KEY: _, ...env } = process.env;
  let saida;
  try {
    saida = execFileSync(process.env.HEYGEN_CLI || 'heygen', ['video', 'create', '-d', JSON.stringify(corpo)],
      { env: { ...env, HEYGEN_NONINTERACTIVE: '1' }, encoding: 'utf8', timeout: 300_000 });
  } catch (e) { sair(`heygen cli: ${String(e.stderr || e.stdout || e.message).slice(0, 300)}`); }
  const d = JSON.parse(saida || '{}');
  id = d.data?.video_id ?? d.data?.id;
  if (!id) sair(`heygen cli sem video_id: ${saida.slice(0, 200)}`);
} else {
  const chave = chaveApi();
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
