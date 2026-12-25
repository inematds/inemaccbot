// Trava de cota por cima de um motor de assinatura (Nei, 24/12/2026: "o inemaccbot também espera a cota").
import { ambienteAssinatura } from './ambiente-assinatura.js';
import { cotaConferir, cotaRegistrar, CotaEsgotada, recusaCotaTexto } from './cota.js';
import type { ContextoExecucao, Execucao, Runner } from './runner.js';

/** Rodou mais que isto antes da recusa: pode ter feito parte do trabalho. */
const COMECOU_MS = 60_000;

/** `motor` = de quem é a cota (o runner `chrome` é o Claude). A recusa sempre sai por `aguardar`, nunca por `iniciar`. */
export function comCota(base: Runner, motor: 'claude' | 'codex'): Runner {
  return {
    nome: base.nome,
    ...(base.perfilEfetivo ? { perfilEfetivo: (ctx: ContextoExecucao) => base.perfilEfetivo!(ctx) } : {}),
    iniciar(ctx: ContextoExecucao): Execucao {
      const env = ambienteAssinatura(motor, { ...process.env, ...ctx.vars });
      try { cotaConferir(motor, env); } catch (e) {
        return { aguardar: async () => { throw e; }, cancelar: async () => {}, limpar: async () => {} };
      }
      const t0 = Date.now();
      const exec = base.iniciar(ctx);
      const conferir = (falhou: boolean, saida: string, erro: string): void => {
        const ate = recusaCotaTexto(motor, falhou, saida, erro);
        if (!ate) return;
        cotaRegistrar(motor, env, ate);
        const c = new CotaEsgotada(motor, ate);
        c.comecou = Date.now() - t0 > COMECOU_MS;
        throw c;
      };
      return {
        cancelar: () => exec.cancelar(), limpar: () => exec.limpar(),
        aguardar: async () => {
          let bruto: string;
          try { bruto = await exec.aguardar(); } catch (e) {
            const x = e as Error & { saida?: string };
            conferir(x.saida !== undefined, x.saida ?? '', x.message);
            throw e;
          }
          conferir(false, bruto, '');
          return bruto;
        },
      };
    },
  };
}
