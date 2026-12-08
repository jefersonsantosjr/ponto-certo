import { describe, expect, it } from 'vitest';
import { acertosPendentes } from '../src/nucleo/acertos';

const INICIO = { id: 'a1', inicioBanco: { data: '2026-10-01', saldoMinutos: 30 } };
const AJUSTE = { id: 'a2', ajuste: { data: '2026-10-10', minutos: -60, motivo: 'Dia compensado' } };

describe('acertosPendentes', () => {
  it('sem acertos no build, nada a fazer', () => {
    expect(acertosPendentes('', [])).toEqual([]);
  });

  it('devolve os acertos válidos que ainda não foram aplicados', () => {
    expect(acertosPendentes(JSON.stringify([INICIO, AJUSTE]), [])).toEqual([INICIO, AJUSTE]);
    expect(acertosPendentes(JSON.stringify([INICIO, AJUSTE]), ['a1'])).toEqual([AJUSTE]);
    expect(acertosPendentes(JSON.stringify([INICIO, AJUSTE]), ['a1', 'a2'])).toEqual([]);
  });

  it.each([
    ['data inválida no início do banco', [{ id: 'x', inicioBanco: { data: '01/10/2026', saldoMinutos: 0 } }]],
    ['saldo que não é número', [{ id: 'x', inicioBanco: { data: '2026-10-01', saldoMinutos: '30' } }]],
    ['ajuste de zero minutos', [{ id: 'x', ajuste: { data: '2026-10-10', minutos: 0, motivo: 'Dia compensado' } }]],
    ['ajuste sem motivo', [{ id: 'x', ajuste: { data: '2026-10-10', minutos: -60, motivo: '' } }]],
    ['acerto sem id', [{ ajuste: { data: '2026-10-10', minutos: -60, motivo: 'Dia compensado' } }]],
    ['acerto vazio', [{ id: 'x' }]],
    ['ids repetidos', [AJUSTE, AJUSTE]],
  ])('recusa tudo se algum acerto for inválido: %s', (_caso, lista) => {
    expect(() => acertosPendentes(JSON.stringify([INICIO, ...lista]), [])).toThrow(/ACERTOS/);
  });
});
