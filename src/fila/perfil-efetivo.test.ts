// Perfil EFETIVO (migration 6): o job guarda o modelo que RODOU, não só o
// apelido pedido. Sem isto, trocar o modelos.env ou atualizar a CLI mudava o
// modelo de todos os jobs seguintes sem deixar rastro ao lado das falhas.
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { abrirDb } from '../db/abrir.js';
import { MIGRATIONS, aplicarMigrations } from '../db/migrations.js';
import { FakeRunner, type ContextoExecucao, type PerfilEfetivo } from './runner.js';
import { ClaudeRunner, modeloDosArgs } from './runner-claude.js';
import { modeloDoConfigCodex } from './runner-codex.js';
import { FilaSqlite } from './store.js';
import type { Job } from './types.js';
import { Worker } from './worker.js';

let dir: string;
let fila: FilaSqlite;
const t = 1_000;

class FakeComPerfil extends FakeRunner {
  constructor(private readonly ef: PerfilEfetivo | (() => PerfilEfetivo)) {
    super({ respostas: ['ok'], erros: [] });
  }
  perfilEfetivo(): PerfilEfetivo {
    return typeof this.ef === 'function' ? this.ef() : this.ef;
  }
}

function worker(runner: FakeRunner): Worker {
  return new Worker(fila, {
    fila: 'io', dono: 'A', concorrencia: 1, leaseSegundos: 60,
    tarefas: { ok: async () => 'pronto' },
    runners: { fake: runner },
    promptDe: async (job: Job) => ({
      prompt: job.input, cwd: '/tmp',
      perfil: { motor: 'fake', modelo: job.modelo ?? 'topo', esforco: job.esforco ?? 'low' },
      vars: {},
    }),
  }, () => t);
}

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'inemaccbot-ef-'));
  const db = abrirDb(join(dir, 'fila.db'));
  aplicarMigrations(db, () => t, MIGRATIONS);
  fila = new FilaSqlite(db, () => t);
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe('perfil efetivo no job', () => {
  it('grava modelo resolvido e versão da CLI ao rodar o agente', async () => {
    const job = fila.enfileirar({
      fila: 'io', kind: 'agent', tarefa: 'x', input: 'p',
      perfil: { motor: 'fake', modelo: 'topo', esforco: 'high' },
    });
    await worker(new FakeComPerfil({ modelo: 'claude-opus-5-5', versao: '3.1.0 (Claude Code)' })).passo();
    const j = fila.obter(job.id)!;
    expect(j.modelo).toBe('topo'); // o pedido continua lá
    expect(j.motor_real).toBe('fake');
    expect(j.modelo_real).toBe('claude-opus-5-5');
    expect(j.esforco_real).toBe('high');
    expect(j.cli_versao).toBe('3.1.0 (Claude Code)');
  });

  it('job sem perfil no pedido ainda registra o que rodou (o padrão)', async () => {
    const job = fila.enfileirar({ fila: 'io', kind: 'agent', tarefa: 'x', input: 'p' });
    await worker(new FakeComPerfil({ modelo: 'm-padrao', versao: null })).passo();
    const j = fila.obter(job.id)!;
    expect(j.modelo).toBeNull();
    expect(j.modelo_real).toBe('m-padrao');
    expect(j.esforco_real).toBe('low');
  });

  it('erro ao descobrir o perfil não derruba o job', async () => {
    const job = fila.enfileirar({ fila: 'io', kind: 'agent', tarefa: 'x', input: 'p' });
    await worker(new FakeComPerfil(() => { throw new Error('quebrou'); })).passo();
    const j = fila.obter(job.id)!;
    expect(j.status).toBe('done');
    expect(j.modelo_real).toBeNull();
  });

  it('runner sem perfilEfetivo grava motor e esforço, modelo nulo', async () => {
    const job = fila.enfileirar({ fila: 'io', kind: 'agent', tarefa: 'x', input: 'p' });
    await worker(new FakeRunner({ respostas: ['ok'] })).passo();
    const j = fila.obter(job.id)!;
    expect(j.motor_real).toBe('fake');
    expect(j.modelo_real).toBeNull();
  });

  it('job function não ganha perfil efetivo', async () => {
    const job = fila.enfileirar({ fila: 'io', kind: 'function', tarefa: 'ok', input: '' });
    await worker(new FakeRunner()).passo();
    expect(fila.obter(job.id)!.modelo_real).toBeNull();
    expect(fila.obter(job.id)!.motor_real).toBeNull();
  });
});

describe('peças da resolução', () => {
  const ctx = (modelo: string): ContextoExecucao => ({
    prompt: 'p', cwd: '/tmp', vars: {}, perfil: { motor: 'claude', modelo, esforco: 'low' },
  });

  it('modeloDosArgs lê o valor de --model', () => {
    expect(modeloDosArgs(['--model', 'x', '-p', 'y'])).toBe('x');
    expect(modeloDosArgs(['exec', 'y'])).toBeNull();
    expect(modeloDosArgs(['--model'])).toBeNull();
  });

  it('ClaudeRunner lê dos mesmos args que vai passar; sem --model cai no padrão', () => {
    const com = new ClaudeRunner({ binario: '/nao/existe', montarArgs: (c) => ['--model', `id-${c.perfil.modelo}`] });
    expect(com.perfilEfetivo(ctx('topo'))).toEqual({ modelo: 'id-topo', versao: null });
    const sem = new ClaudeRunner({ binario: '/nao/existe-2', montarArgs: () => ['exec'], modeloPadrao: () => 'do-config' });
    expect(sem.perfilEfetivo(ctx('topo')).modelo).toBe('do-config');
  });

  it('modeloDoConfigCodex pega só o model do topo, não o de [profiles]', () => {
    const arq = join(dir, 'config.toml');
    writeFileSync(arq, 'model = "gpt-a"\nmodel_reasoning_effort = "medium"\n\n[profiles.x]\nmodel = "gpt-b"\n');
    expect(modeloDoConfigCodex(arq)).toBe('gpt-a');
    writeFileSync(arq, '[profiles.x]\nmodel = "gpt-b"\n');
    expect(modeloDoConfigCodex(arq)).toBeNull();
    expect(modeloDoConfigCodex(join(dir, 'nao-existe.toml'))).toBeNull();
  });
});
