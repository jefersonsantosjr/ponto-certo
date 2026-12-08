import { describe, expect, it } from 'vitest';
import { configPadrao } from '../src/calculo/jornada';
import { MENOS } from '../src/tempo';
import { descreverRegraTolerancia, descreverToleranciaDoDia } from '../src/textos/tolerancia';
import { CONFIG, diaDeTeste } from './ajuda-dia';

describe('descreverRegraTolerancia', () => {
  it('±10min no saldo do dia, como o cartão do RH', () => {
    expect(descreverRegraTolerancia(configPadrao('2026-10-19'), '2026-10-26')).toBe('até 10min a mais ou a menos no saldo do dia não conta; passou disso, conta tudo');
  });

  it('desligada', () => {
    expect(descreverRegraTolerancia({ ...CONFIG, regras: { ...CONFIG.regras, toleranciaLigada: false } }, '2026-10-26')).toBe('desligada');
  });
});

describe('descreverToleranciaDoDia', () => {
  const regras = CONFIG.regras;

  it('dentro do limite: diz quanto do saldo não contou', () => {
    expect(descreverToleranciaDoDia(diaDeTeste('2026-10-19', ['07:56:00', '12:00', '13:12', '18:00']), regras)).toBe('Tolerância da CLT: saldo de +4min no dia, dentro de 10min, não conta');
    expect(descreverToleranciaDoDia(diaDeTeste('2026-10-19', ['08:00', '12:00', '13:12', '17:52']), regras)).toBe(`Tolerância da CLT: saldo de ${MENOS}8min no dia, dentro de 10min, não conta`);
  });

  it('dia certinho ou que passou do limite: nada a explicar', () => {
    expect(descreverToleranciaDoDia(diaDeTeste('2026-10-19', ['08:00', '12:00', '13:12', '18:00']), regras)).toBeNull();
    expect(descreverToleranciaDoDia(diaDeTeste('2026-10-19', ['07:56:00', '12:00', '13:12', '18:21']), regras)).toBeNull();
  });
});
