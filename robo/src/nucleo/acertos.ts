import { dataValida, justificativaValida } from '../../../motor/src/index';

/**
 * Acerto de uma vez só no banco de horas, embutido no build pela variável ACERTOS (os dados vão só no robô
 * publicado, nunca no repositório). Cada um, pelo id, é aplicado uma única vez.
 */
export interface Acerto {
  id: string;
  /** Muda o início do banco e o saldo nesse dia, como o menu "Ajustar início do banco". */
  inicioBanco?: { data: string; saldoMinutos: number };
  /** Lança um ajuste do banco com motivo, como o menu "Lançar ajuste do banco". */
  ajuste?: { data: string; minutos: number; motivo: string };
}

function invalido(motivo: string): never {
  throw new Error(`ACERTOS inválido: ${motivo}`);
}

/** Os acertos válidos ainda não aplicados. Um inválido recusa todos: melhor não aplicar nada do que aplicar pela metade. */
export function acertosPendentes(json: string, feitos: readonly string[]): Acerto[] {
  if (!json) return [];
  const lista = JSON.parse(json) as unknown;
  if (!Array.isArray(lista)) invalido('esperava uma lista');
  const ids = new Set<string>();
  for (const a of lista as Acerto[]) {
    if (typeof a?.id !== 'string' || !a.id) invalido('acerto sem id');
    if (ids.has(a.id)) invalido(`id repetido (${a.id})`);
    ids.add(a.id);
    if (!a.inicioBanco && !a.ajuste) invalido(`${a.id} não faz nada`);
    if (a.inicioBanco && (!dataValida(a.inicioBanco.data) || typeof a.inicioBanco.saldoMinutos !== 'number' || !Number.isFinite(a.inicioBanco.saldoMinutos))) {
      invalido(`${a.id}: início do banco precisa de data AAAA-MM-DD e saldo em minutos`);
    }
    if (a.ajuste && (!dataValida(a.ajuste.data) || !Number.isInteger(a.ajuste.minutos) || a.ajuste.minutos === 0 || !justificativaValida(a.ajuste.motivo ?? ''))) {
      invalido(`${a.id}: ajuste precisa de data AAAA-MM-DD, minutos inteiros diferentes de zero e motivo`);
    }
  }
  return (lista as Acerto[]).filter((a) => !feitos.includes(a.id));
}
