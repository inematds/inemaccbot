// heygen-baixar-vps.mjs — o `heygen-estudio-baixar.mjs` da VPS6, por bind-mount por cima dos dois (explicavideos e rtex).
//
// Id criado pelo HEYGEN_VIA=imagem (heygen-api.mjs): o vídeo já está em
// ~/.local/state/inema-motores/avatar-imagem/<id>.mp4 e é só copiar. No modo creditos,
// consulta e download usam OAuth. API e Estúdio consultam o vídeo com a chave privada.
// Mesmo contrato: `RESULT: <arquivo>` e saída 0; `ERRO: …` e 3; 4 = tempo esgotado.
import { copyFileSync, createWriteStream, existsSync, mkdirSync, mkdtempSync, renameSync, rmSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { homedir } from 'node:os';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { setTimeout as esperar } from 'node:timers/promises';
import { chaveHeygen, exigirOAuth, heygenCli } from './heygen-creditos.mjs';

const arg = (n) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : undefined; };
const sair = (codigo, mensagem) => { console.error(`ERRO: ${mensagem}`); process.exit(codigo); };
const ID = arg('id'), SAIDA = arg('saida');
if (!/^[a-f0-9]{32}$/.test(ID ?? '') || !SAIDA) sair(3, 'uso: --id <id32> --saida <arq.mp4>');
const local = `${homedir()}/.local/state/inema-motores/avatar-imagem/${ID}.mp4`;
if (existsSync(local)) {
  mkdirSync(dirname(SAIDA), { recursive: true });
  copyFileSync(local, `${SAIDA}.parcial`);
  renameSync(`${SAIDA}.parcial`, SAIDA);
  console.log(`${new Date().toISOString().slice(11, 19)} avatar-imagem local ${ID}`);
  console.log(`RESULT: ${SAIDA}`);
  process.exit(0);
}

const via = (process.env.HEYGEN_VIA || 'creditos').trim();
if (!['estudio', 'api', 'creditos'].includes(via)) sair(3, 'vídeo do HeyGen indisponível nesta rota.');

const minutos = Number(arg('minutos') ?? 120);
const intervalo = Math.min(Number(arg('intervalo') ?? 60), 60);
if (!Number.isFinite(minutos) || minutos <= 0 || !Number.isFinite(intervalo) || intervalo <= 0) {
  sair(3, 'use minutos e intervalo positivos');
}
const fim = Date.now() + minutos * 60_000;
const timeout = (maximo) => Math.min(maximo, Math.max(1, fim - Date.now()));
const assinatura = via === 'creditos';

async function consultar(chave) {
  if (assinatura) return heygenCli(['video', 'get', ID], timeout(30_000)).data;
  const r = await fetch(`https://api.heygen.com/v3/videos/${ID}`, {
    headers: { 'X-Api-Key': chave }, redirect: 'error', signal: AbortSignal.timeout(timeout(30_000)),
  });
  if (r.status === 404) throw Object.assign(new Error('vídeo ainda não listado'), { code: 'not_found' });
  if (!r.ok) throw new Error(`consulta HeyGen HTTP ${r.status}`);
  const resposta = await r.json();
  return resposta.data ?? resposta;
}

async function baixar(url) {
  mkdirSync(dirname(SAIDA), { recursive: true });
  const temp = mkdtempSync(join(dirname(SAIDA), '.heygen-'));
  try {
    const parcial = join(temp, 'video.mp4');
    if (assinatura) {
      heygenCli(['video', 'download', ID, '--output-path', parcial], timeout(900_000));
    } else {
      const sinal = AbortSignal.timeout(timeout(900_000));
      const r = await fetch(url, { signal: sinal });
      if (r.status === 403) throw Object.assign(new Error('arquivo ainda indisponível'), { code: 'video_not_ready' });
      if (!r.ok || !r.body) throw new Error(`download HeyGen HTTP ${r.status}`);
      await pipeline(Readable.fromWeb(r.body), createWriteStream(parcial), { signal: sinal });
    }
    if (!statSync(parcial).size) throw new Error('arquivo de vídeo vazio');
    renameSync(parcial, SAIDA);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}

try {
  const chave = assinatura ? undefined : chaveHeygen();
  if (assinatura) exigirOAuth(timeout(30_000));
  let ausencias = 0;
  while (Date.now() < fim) {
    try {
      const video = await consultar(chave);
      ausencias = 0;
      const status = String(video?.status ?? '').toLowerCase();
      if (['failed', 'error', 'draft', 'cancelled'].includes(status)) {
        throw new Error(`vídeo no HeyGen com estado ${status}`);
      }
      if (status === 'completed' && video.video_url) {
        await baixar(video.video_url);
        console.log(`RESULT: ${SAIDA}`);
        process.exit(0);
      }
      console.log(`HeyGen: ${status || 'aguardando'}`);
    } catch (erro) {
      if (erro.code === 'not_found' && ++ausencias >= 3) throw new Error('vídeo não encontrado no HeyGen');
      if (!['not_found', 'video_not_ready', 'asset_not_available', 'cli_download_url_expired'].includes(erro.code)) {
        throw erro;
      }
    }
    await esperar(Math.min(intervalo * 1000, Math.max(0, fim - Date.now())));
  }
} catch (erro) {
  sair(Date.now() >= fim ? 4 : 3, erro.message);
}
sair(4, 'tempo esgotado esperando o HeyGen');
