// Trabalho sem cota espera em vez de falhar. Mesmas regras do v3 (openpcbotv3/src/orquestrador/espera-cota.ts), mas aqui
// tudo é produção: nada falha por ser "pergunta curta".
import { cotaNoTexto, CotaEsgotada, LIMITE_CURTO_S } from './cota.js';
import type { Job } from './types.js';

export const ESPERA = 'esperando a cota voltar';
export const PAROU_NO_MEIO = 'parou no meio por cota';
export const RECONFERE_S = 1800;
const MAX_ESPERA_S = 8 * 86400;

export const AVISO_RETOMADA = '[Este trabalho já tinha começado e parou por falta de cota. Antes de agir, confira os arquivos e envios já feitos nesta pasta; continue do ponto em que parou e não repita nada que já saiu.]\n\n';

/** Todos acordam na mesma hora cheia/meia: a fila volta a valer por ordem de chegada. */
export function segundosAteConferir(agora: number, ate?: number): number {
  const grade = (Math.floor(agora / RECONFERE_S) + 1) * RECONFERE_S;
  return Math.max(30, Math.ceil(Math.min(grade, ate && ate > agora ? ate + 60 : grade)) - agora);
}

function hora(epoch: number): string {
  return new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).format(new Date(epoch * 1000)).replace(',', '');
}

export function criarAdiarPorCota(o: { agora: () => number; avisar: (job: Job, texto: string) => void }) {
  // Um aviso por parada de cada motor: um fluxo de 36 fases não vira 36 mensagens.
  const avisado = new Map<string, number>();
  return (job: Job, e: Error): { emSegundos: number; motivo: string } | undefined => {
    const erro = e instanceof CotaEsgotada ? e : job.kind === 'function' ? cotaNoTexto(e.message, o.agora()) : undefined;
    const agora = o.agora();
    if (!erro || agora - job.criado_em > MAX_ESPERA_S) return undefined;
    const marca = erro.comecou || job.erro?.includes(PAROU_NO_MEIO) ? ` · ${PAROU_NO_MEIO}` : '';
    const emSegundos = segundosAteConferir(agora, erro.ate);
    if (erro.ate && erro.ate - agora <= LIMITE_CURTO_S) return { emSegundos, motivo: `limite curto do ${erro.motor}${marca}` };
    if (!job.erro?.includes(ESPERA) && agora >= (avisado.get(erro.motor) ?? 0)) {
      avisado.set(erro.motor, Math.max(erro.ate ?? 0, agora + 3600));
      o.avisar(job, `⚠️ ${erro.motor} sem cota (${erro.manual ? 'bloqueio manual' : erro.ate ? `volta prevista ${hora(erro.ate)}` : 'sem horário de volta'}). `
        + `${job.flow_ref ?? `Job #${job.id}`} ficou guardado e roda sozinho quando a cota voltar, junto com o que chegar até lá.`);
    }
    return { emSegundos, motivo: `${ESPERA} (${erro.motor}${erro.ate ? `, até ${hora(erro.ate)}` : ''})${marca}` };
  };
}
