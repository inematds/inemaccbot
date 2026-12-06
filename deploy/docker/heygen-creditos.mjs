// A CLI tem duas rotas de cobrança. Esta integração só aceita OAuth.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';

export function chaveHeygen() {
  const chave = process.env.HEYGEN_API_KEY?.trim();
  if (chave) return chave;
  const home = homedir();
  const arquivos = [
    process.env.HEYGEN_ENV_PATH, `${home}/.config/inema/.env`,
    `${home}/projetos/openpcbotv2/.env`, `${home}/projetos/wifi/.env`,
  ];
  for (const arquivo of arquivos.filter(Boolean)) {
    try {
      const valor = readFileSync(arquivo, 'utf8').match(/^[ \t]*HEYGEN_API_KEY[ \t]*=[ \t]*([^\r\n]*)/m)?.[1]
        .trim().replace(/^['"]|['"]$/g, '').trim();
      if (valor) return valor;
    } catch { /* tenta o próximo arquivo de configuração */ }
  }
  throw new Error('HEYGEN_API_KEY ausente na configuração privada do Docker.');
}

export function heygenCli(args, timeout = 30_000) {
  const { HEYGEN_API_KEY: _, ...env } = process.env;
  let saida;
  try {
    saida = execFileSync(process.env.HEYGEN_CLI || 'heygen', args, {
      env: { ...env, HEYGEN_NONINTERACTIVE: '1', HEYGEN_OUTPUT: 'json', HEYGEN_NO_ANALYTICS: '1' },
      encoding: 'utf8', timeout, stdio: ['ignore', 'pipe', 'pipe'],
    });
  } catch (erro) {
    let detalhe;
    try {
      detalhe = JSON.parse(String(erro.stderr).trim().split('\n').at(-1)).error;
    } catch { /* erro local do binário, sem envelope JSON */ }
    const code = detalhe?.code || erro.code;
    const mensagem = detalhe?.message || (code === 'ENOENT' ? 'CLI não encontrada na imagem' : 'comando falhou');
    throw Object.assign(new Error(`heygen cli: ${String(mensagem).slice(0, 240)}`), { code });
  }
  return JSON.parse(saida);
}

export function exigirOAuth(timeout) {
  const resposta = heygenCli(['auth', 'status'], timeout);
  if (resposta.credential?.type !== 'oauth') {
    throw new Error('HeyGen: o modo creditos exige login OAuth. Use heygen auth login --device.');
  }
}
