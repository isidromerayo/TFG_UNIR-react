const sinNBSP = (t: string) => t.replace(/[\u00A0\u202F\s]+/g, ' ');

import { formateaMoneda, formateaFecha } from '../../utils/format';

describe('helpers de formato es-ES (F4)', () => {
  it('formatea moneda con 0, decimales y miles', () => {
    expect(sinNBSP(formateaMoneda(0))).toBe('0,00 €');
    expect(sinNBSP(formateaMoneda(12.5))).toBe('12,50 €');
    expect(sinNBSP(formateaMoneda(1234.56))).toBe('1.234,56 €');
    expect(sinNBSP(formateaMoneda('49.9'))).toBe('49,90 €');
  });

  it('moneda devuelve vacio para null/undefined/NaN', () => {
    expect(sinNBSP(formateaMoneda(null))).toBe('');
    expect(sinNBSP(formateaMoneda(undefined))).toBe('');
    expect(sinNBSP(formateaMoneda(''))).toBe('');
    expect(sinNBSP(formateaMoneda('texto'))).toBe('');
  });

  it('formatea fechas ISO y Date', () => {
    expect(formateaFecha('2026-03-05')).toBe(new Intl.DateTimeFormat('es-ES').format(new Date('2026-03-05')));
    expect(formateaFecha(new Date('2026-12-01T00:00:00'))).toContain('2026');
  });

  it('fecha devuelve vacio para vacio/invalido', () => {
    expect(formateaFecha(null)).toBe('');
    expect(formateaFecha(undefined)).toBe('');
    expect(formateaFecha('no-es-fecha')).toBe('');
  });
});
