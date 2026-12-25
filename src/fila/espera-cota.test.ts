import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import Database from 'better-sqlite3';
import { describe, expect, it } from 'vitest';
import { aplicarMigrations } from '../db/migrations.js';
import { ambienteAssinatura } from './ambiente-assinatura.js';
import { cotaNoTexto, CotaEsgotada, recusaCotaTexto } from './cota.js';
import { criarAdiarPorCota, PAROU_NO_MEIO } from './espera-cota.js';
import { ClaudeRunner } from './runner-claude.js';
import { comCota } from './runner-cota.js';
import { FilaSqlite } from './store.js';
import type { Job } from './types.js';
import { Worker } from './worker.js';

const T0 = 1_800_000_000;
const RECUSA = "You've hit your weekly limit · resets 9pm (America/Sao_Paulo)";

function cena(erro: () => Error | null) {
  let t = T0;
  const db = new Database(':memory:'); aplicarMigrations(db, () => t);
  const fila = new FilaSqlite(db, () => t);
  const avisos: string[] = [], fim: Job[] = [];
  const falha = async (): Promise<string> => { const e = erro(); if (e) throw e; return 'ok'; };
  const w = new Worker(fila, { fila: 'texto', dono: 'x', concorrencia: 1, leaseSegundos: 60, tarefas: { 'cli.rodar': falha },
    adiar: criarAdiarPorCota({ agora: () => t, avisar: (_j, x) => { avisos.push(x); } }),
    promptDe: async () => ({ prompt: 'p', cwd: '/tmp', vars: {}, perfil: { motor: 'claude', modelo: 'm', esforco: 'low' } }),
    runners: { claude: { nome: 'claude', iniciar: () => ({ aguardar: falha, cancelar: async () => {}, limpar: async () => {} }) } },
    aoTerminar: async (j) => { fim.push(j); } }, () => t);
  const pedir = (kind: 'agent' | 'function') => fila.enfileirar({ fila: 'texto', kind, tarefa: kind === 'agent' ? 'fluxo-agente' : 'cli.rodar', input: '{}', flow_ref: 'EV#1//ficha', chat_id: 1 });
  return { fila, w, pedir, avisos, fim, ir: (n: number) => { t = n; } };
}

describe('sem cota, o trabalho espera', () => {
  it('fases esperam com UM aviso só, sem falhar, e terminam quando a cota volta', async () => {
    let sem = true;
    const c = cena(() => (sem ? new CotaEsgotada('claude', T0 + 7200) : null));
    const a = c.pedir('agent'); c.pedir('agent');
    await c.w.passo(); await c.w.passo();
    expect(c.fila.obter(a.id)).toMatchObject({ status: 'queued', iniciado_em: null });
    expect(c.avisos).toHaveLength(1);
    expect(await c.w.passo()).toBe(false);
    sem = false; c.ir(T0 + 7300); await c.w.passo(); await c.w.passo();
    expect(c.fim.map((j) => [j.status, j.erro])).toEqual([['done', null], ['done', null]]);
  });
  it('script do domínio que parou na trava também espera; erro comum falha', async () => {
    const c = cena(() => new Error('o comando falhou: claude sem cota (sem horário de volta)'));
    const j = c.pedir('function'); await c.w.passo();
    expect(c.fila.obter(j.id)!.status).toBe('queued');
    const d = cena(() => new Error('QA reprovou o vídeo')); d.pedir('function'); await d.w.passo();
    expect(d.fim[0].status).toBe('failed');
  });
  it('quem parou no meio fica marcado, e a espera desiste em 8 dias', async () => {
    const c = cena(() => Object.assign(new CotaEsgotada('claude', undefined), { comecou: true }));
    const j = c.pedir('agent'); await c.w.passo();
    expect(c.fila.obter(j.id)!.erro).toContain(PAROU_NO_MEIO);
    c.ir(T0 + 9 * 86400); await c.w.passo();
    expect(c.fim[0].status).toBe('failed');
  });
});

describe('recusa e ambiente', () => {
  it('só a frase da própria CLI trava', () => {
    const agora = Date.UTC(2026, 11, 24, 12) / 1000;
    expect(recusaCotaTexto('claude', true, RECUSA, '', agora)).toBe(Date.UTC(2026, 11, 25, 0) / 1000);
    expect(recusaCotaTexto('codex', true, '', "ruído\nERROR: You've hit your usage limit. Try later", agora)).toBe(agora + 3600);
    expect(recusaCotaTexto('claude', false, `Segundo o log: ${RECUSA}`, '', agora)).toBeUndefined();
    expect(recusaCotaTexto('codex', false, 'feito', RECUSA, agora)).toBeUndefined();
    expect(cotaNoTexto('claude sem cota (até 31/12 11:00)', agora)!.ate).toBeGreaterThan(agora);
    expect(cotaNoTexto('o modelo ficou sem cota')).toBeUndefined();
  });
  it('processo real: a recusa grava a trava e a próxima chamada nem abre', async () => {
    const vars = { INEMA_COTA_DB: join(mkdtempSync(join(tmpdir(), 'icc-cota-')), 's.sqlite') };
    const ctx = { prompt: 'p', cwd: '/tmp', vars, perfil: { motor: 'claude', modelo: 'm', esforco: 'low' } };
    const r = comCota(new ClaudeRunner({ binario: '/bin/sh', montarArgs: () => ['-c', `echo "${RECUSA}"; exit 1`] }), 'claude');
    await expect(r.iniciar(ctx).aguardar()).rejects.toThrow(/claude sem cota \(até/);
    const nunca = comCota({ nome: 'claude', iniciar: () => { throw new Error('abriu'); } }, 'claude');
    await expect(nunca.iniciar(ctx).aguardar()).rejects.toThrow(/claude sem cota/);
  });
  it('chave de API não chega à assinatura; opencode fica intacto', () => {
    expect(ambienteAssinatura('claude', { ANTHROPIC_API_KEY: 'x', A: '1' })).toEqual({ A: '1', PADRAO_AGENTE: 'inemaccbot-claude' });
    expect(ambienteAssinatura('opencode', { OPENAI_API_KEY: 'x' })).toEqual({ OPENAI_API_KEY: 'x' });
  });
});
