import { formatarDuracao, formatarSaldo } from '../tempo';
import type { ConfigCalculo, DataISO, Regras, ResultadoDia } from '../tipos';

/** A regra de tolerância numa linha (tela de configurações e planilha). */
export function descreverRegraTolerancia(config: ConfigCalculo, _data: DataISO): string {
  const { regras } = config;
  if (!regras.toleranciaLigada) return 'desligada';
  return `até ${formatarDuracao(regras.tolerancia)} a mais ou a menos no saldo do dia não conta; passou disso, conta tudo`;
}

/** O que a tolerância zerou no dia (tela do dia e ocorrências da planilha), para conferir com o cartão do RH; null se nada. */
export function descreverToleranciaDoDia(dia: ResultadoDia, regras: Pick<Regras, 'tolerancia'>): string | null {
  if (!dia.toleranciaAplicada) return null;
  return `Tolerância da CLT: saldo de ${formatarSaldo(dia.ajusteTolerancia)} no dia, dentro de ${formatarDuracao(regras.tolerancia)}, não conta`;
}
