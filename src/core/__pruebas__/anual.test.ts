import { describe, expect, test } from 'vitest';
import { calcular, deduccionesVacias, isrAnual, obligaciones, tramoDe, type Datos } from '../anual';
import { aEnlace, deEnlace, ejemplo, vacio } from '../enlace';
import { TARIFA_ANUAL, UMA_ANUAL } from '../valores';

const sueldo = (gravado: number, retenido = 0, exento = 0): Datos => ({
  ...vacio(),
  patrones: [{ id: 'a', nombre: '', gravado, exento, retenido }],
});

describe('tarifa del artículo 152 (2026)', () => {
  test('cada renglón empieza un centavo después de donde acaba el anterior', () => {
    for (let i = 1; i < TARIFA_ANUAL.length; i++) {
      const [li, cuota] = TARIFA_ANUAL[i];
      const [liAnt, cuotaAnt, tasaAnt] = TARIFA_ANUAL[i - 1];
      // La cuota fija es el impuesto del renglón anterior en su límite superior
      expect(cuota).toBeCloseTo(cuotaAnt + (li - 0.01 - liAnt) * (tasaAnt / 100), 0);
    }
  });

  test('casos a mano', () => {
    expect(isrAnual(0)).toBe(0);
    expect(isrAnual(10_000)).toBe(192); // 9,999.99 × 1.92 %
    // 300,000: 22,282.14 + (300,000 − 210,403.70) × 21.36 %
    expect(isrAnual(300_000)).toBe(41_419.91);
    expect(isrAnual(6_000_000)).toBe(1_914_166.08);
    expect(tramoDe(300_000).tasa).toBe(21.36);
  });

  test('en el límite exacto de cada renglón no hay saltos', () => {
    for (const [li] of TARIFA_ANUAL.slice(1)) {
      expect(isrAnual(li) - isrAnual(li - 0.01)).toBeLessThan(1);
    }
  });
});

describe('declaración', () => {
  test('sin deducciones: el ISR es el de la tarifa y el saldo descuenta lo retenido', () => {
    const r = calcular(sueldo(300_000, 40_000));
    expect(r.isr).toBe(41_419.91);
    expect(r.saldo).toBe(1_419.91);
    expect(r.ahorro).toBe(0);
  });

  test('deducciones dentro del tope bajan la base', () => {
    const d = sueldo(300_000, 41_419.93);
    d.deducciones.medicos = 20_000;
    const r = calcular(d);
    expect(r.base).toBe(280_000);
    expect(r.isr).toBe(isrAnual(280_000));
    expect(r.saldo).toBeLessThan(0); // a favor
    expect(r.ahorro).toBeCloseTo(20_000 * 0.2136, 2);
  });

  test('el tope global es el 15 % de los ingresos totales cuando es menor que 5 UMA', () => {
    const d = sueldo(300_000, 0, 20_000);
    d.deducciones.medicos = 100_000;
    const r = calcular(d);
    expect(r.topeGlobal).toBe(48_000); // 15 % de 320,000, contando lo exento
    expect(r.topeGlobalPorUma).toBe(false);
    expect(r.dentroPermitido).toBe(48_000);
    expect(r.base).toBe(252_000);
  });

  test('con ingresos altos el tope global son 5 UMA anuales', () => {
    const d = sueldo(3_000_000);
    d.deducciones.hipoteca = 400_000;
    const r = calcular(d);
    expect(r.topeGlobal).toBe(5 * UMA_ANUAL);
    expect(r.topeGlobalPorUma).toBe(true);
    expect(r.deducciones).toBe(5 * UMA_ANUAL);
  });

  test('funerales hasta una UMA anual', () => {
    const d = sueldo(500_000);
    d.deducciones.funerales = 60_000;
    const r = calcular(d);
    expect(r.renglones[0].permitido).toBe(UMA_ANUAL);
    expect(r.renglones[0].motivo).toMatch(/UMA/);
  });

  test('donativos: 4 % al gobierno y 7 % en total, sobre los acumulables del año anterior', () => {
    const d = sueldo(500_000);
    d.acumulablesAnterior = 400_000;
    d.deducciones.donativosGobierno = 30_000;
    d.deducciones.donativos = 30_000;
    const r = calcular(d);
    const gob = r.renglones.find((x) => x.clave === 'donativosGobierno')!;
    const priv = r.renglones.find((x) => x.clave === 'donativos')!;
    expect(gob.permitido).toBe(16_000);
    expect(priv.permitido).toBe(12_000); // 28,000 − 16,000
    // Los donativos cuentan dentro del tope global desde 2022
    expect(gob.dentroDelTope && priv.dentroDelTope).toBe(true);
  });

  test('sin ingresos del año anterior, el tope de donativos usa los de este año', () => {
    const d = sueldo(200_000);
    d.deducciones.donativos = 50_000;
    expect(calcular(d).renglones[0].permitido).toBe(14_000);
  });

  test('aportaciones de retiro: 10 % de los acumulables, hasta 5 UMA, y fuera del tope global', () => {
    const d = sueldo(300_000, 0, 0);
    d.deducciones.medicos = 45_000; // llena el tope de 45,000
    d.deducciones.retiro = 50_000;
    const r = calcular(d);
    const ret = r.renglones.find((x) => x.clave === 'retiro')!;
    expect(ret.permitido).toBe(30_000);
    expect(ret.dentroDelTope).toBe(false);
    expect(r.deducciones).toBe(75_000);
    const alto = sueldo(5_000_000);
    alto.deducciones.retiro = 900_000;
    expect(calcular(alto).renglones[0].permitido).toBe(5 * UMA_ANUAL);
  });

  test('colegiaturas: tope por alumno y nivel, fuera del tope global', () => {
    const d = sueldo(300_000);
    d.deducciones.medicos = 45_000;
    d.colegiaturas = [
      { id: '1', alumno: 'Ana', nivel: 'primaria', monto: 30_000 },
      { id: '2', alumno: 'Luis', nivel: 'bachillerato', monto: 20_000 },
    ];
    const r = calcular(d);
    const [ana, luis] = r.renglones.filter((x) => x.clave === 'colegiaturas');
    expect(ana.permitido).toBe(12_900);
    expect(ana.motivo).toMatch(/por alumno/);
    expect(luis.permitido).toBe(20_000);
    expect(r.deducciones).toBe(45_000 + 12_900 + 20_000);
  });

  test('gastos por discapacidad no cuentan en el tope global', () => {
    const d = sueldo(200_000);
    d.deducciones.discapacidad = 80_000;
    const r = calcular(d);
    expect(r.deducciones).toBe(80_000);
    expect(r.margenTope).toBe(30_000);
  });

  test('la base nunca es negativa', () => {
    const d = sueldo(50_000, 1_000);
    d.deducciones.discapacidad = 200_000;
    const r = calcular(d);
    expect(r.base).toBe(0);
    expect(r.isr).toBe(0);
    expect(r.saldo).toBe(-1_000);
  });

  test('valores raros (negativos, NaN) cuentan como cero', () => {
    const d = sueldo(-5);
    d.deducciones = { ...deduccionesVacias(), medicos: Number.NaN, seguros: -100 };
    const r = calcular(d);
    expect(r.acumulables).toBe(0);
    expect(r.renglones).toHaveLength(0);
  });
});

describe('obligación de declarar (art. 98, fr. III)', () => {
  const nada = { termino: false, avisoPatron: false, extranjero: false };
  test('un solo patrón, menos de 400 mil y sin más: no está obligado', () => {
    expect(obligaciones(sueldo(380_000), nada)).toEqual([]);
  });
  test('más de 400 mil, dos patrones u otros ingresos sí obligan', () => {
    expect(obligaciones(sueldo(390_000, 0, 20_000), nada).map((m) => m.inciso)).toEqual(['e']);
    expect(obligaciones(ejemplo(), nada).map((m) => m.inciso)).toEqual(['c', 'e']);
    const otros = { ...sueldo(100_000), otrosAcumulables: 10 };
    expect(obligaciones(otros, { ...nada, termino: true }).map((m) => m.inciso)).toEqual(['a', 'c']);
  });
});

describe('enlace', () => {
  test('ida y vuelta', () => {
    const d = ejemplo();
    const r = deEnlace(aEnlace(d))!;
    expect(calcular(r)).toEqual(calcular(d));
    expect(r.colegiaturas.map((c) => c.alumno)).toEqual(['Sofía', 'Mateo']);
  });
  test('un enlace dañado o con valores raros no rompe nada', () => {
    expect(deEnlace('%%%')).toBeNull();
    expect(deEnlace(btoa('{"v":2}'))).toBeNull();
    const raro = btoa(JSON.stringify({ v: 1, p: [['x', -1, 'a', 1e99]], o: [], d: [Number.MAX_VALUE], c: [['y', 'doctorado', 5]] }));
    const r = deEnlace(raro)!;
    expect(r.patrones[0].gravado).toBe(0);
    expect(r.patrones[0].retenido).toBe(1e10);
    expect(r.colegiaturas[0].nivel).toBe('primaria');
  });
});
