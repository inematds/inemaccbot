// heygen-baixar-vps.mjs — o `heygen-estudio-baixar.mjs` da VPS6, por bind-mount por cima dos dois (explicavideos e rtex).
//
// Id criado pelo HEYGEN_VIA=imagem (heygen-api.mjs): o vídeo já está em
// ~/.local/state/inema-motores/avatar-imagem/<id>.mp4 e é só copiar. Qualquer outro id segue para o downloader
// original do repo (montado em /opt/inema/heygen-estudio-baixar.orig.mjs), com os mesmos argumentos.
// Mesmo contrato: `RESULT: <arquivo>` e saída 0; `ERRO: …` e 3; 4 = tempo esgotado.
import { copyFileSync, existsSync, mkdirSync, renameSync } from 'node:fs';
import { dirname } from 'node:path';
import { homedir } from 'node:os';
import { spawnSync } from 'node:child_process';

const arg = (n) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : undefined; };
const ID = arg('id'), SAIDA = arg('saida');
const local = `${homedir()}/.local/state/inema-motores/avatar-imagem/${ID}.mp4`;
if (ID && SAIDA && existsSync(local)) {
  mkdirSync(dirname(SAIDA), { recursive: true });
  copyFileSync(local, `${SAIDA}.parcial`);
  renameSync(`${SAIDA}.parcial`, SAIDA);
  console.log(`${new Date().toISOString().slice(11, 19)} avatar-imagem local ${ID}`);
  console.log(`RESULT: ${SAIDA}`);
  process.exit(0);
}
const r = spawnSync(process.execPath, ['/opt/inema/heygen-estudio-baixar.orig.mjs', ...process.argv.slice(2)], { stdio: 'inherit' });
process.exit(r.status ?? 3);
