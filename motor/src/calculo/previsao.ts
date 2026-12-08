import type { Lacuna, Regras, ResultadoDia, Segundos, VersaoJornada } from '../tipos';
import { noMinuto } from './dia';
import { lacunasEntrePares } from './intervalos';

/**
 * Horário (em segundos) da primeira saída que fecha o dia sem ficar devendo.
 * Só existe quando ela está "dentro" (a última batida foi uma entrada) e o dia tem carga.
 * Se ainda não houve almoço (nenhum intervalo começando no horário de almoço), soma o almoço padrão.
 * Conta por hora e minuto, como o cartão do RH. Com a tolerância ligada, um saldo de até −10min no dia zera:
 * dá pra sair 10min antes de completar a carga sem ficar devendo.
 */
export function previsaoSaida(
  dia: ResultadoDia,
  jornada: Pick<VersaoJornada, 'almocoPadrao' | 'janelaAlmoco'>,
  regras: Pick<Regras, 'toleranciaLigada' | 'tolerancia'>,
): Segundos | null {
  const mantidas = dia.batidas.filter((b) => b.status === 'ativa' && !b.duplicada);
  if (dia.carga === 0 || mantidas.length % 2 === 0) return null;

  const ultimaEntrada = noMinuto(mantidas[mantidas.length - 1].segundos);
  const lacunas: Lacuna[] = lacunasEntrePares(dia.pares);
  if (mantidas.length >= 3) lacunas.push({ inicio: noMinuto(mantidas[mantidas.length - 2].segundos), fim: ultimaEntrada });

  const { inicio, fim } = jornada.janelaAlmoco;
  const jaAlmocou =
    dia.intervalos.some((i) => i.tipo === 'almoco') || lacunas.some((l) => l.inicio >= inicio && l.inicio <= fim);
  const alvo = ultimaEntrada + Math.max(0, dia.carga - dia.trabalhado) + (jaAlmocou ? 0 : jornada.almocoPadrao);

  return regras.toleranciaLigada ? Math.max(ultimaEntrada, alvo - regras.tolerancia) : alvo;
}
