import { NIVELES, TARIFA_ANUAL, UMA_ANUAL, type Nivel } from './valores';

/** Redondeo a centavos sin el error de punto flotante de 1.005 → 1. */
export const r2 = (x: number) => Math.round((x + Number.EPSILON) * 100) / 100;
const pos = (x: number) => (Number.isFinite(x) && x > 0 ? x : 0);

export interface Patron {
  id: string;
  nombre: string;
  /** Ingresos gravados del año, como vienen en la constancia de sueldos o en los CFDI de nómina. */
  gravado: number;
  /** Ingresos exentos (parte exenta de aguinaldo, prima vacacional, PTU…). */
  exento: number;
  /** ISR que te retuvo. */
  retenido: number;
}

export interface Colegiatura {
  id: string;
  alumno: string;
  nivel: Nivel;
  monto: number;
}

export interface Deducciones {
  /** Honorarios médicos, dentales, psicología, nutrición y gastos hospitalarios (fr. I). */
  medicos: number;
  /** Gastos médicos por incapacidad o discapacidad de 50 % o más, con certificado (fr. I, 2.º párrafo). */
  discapacidad: number;
  /** Gastos funerales (fr. II). */
  funerales: number;
  /** Donativos a donatarias autorizadas (fr. III). */
  donativos: number;
  /** Donativos a la Federación, estados, municipios o sus organismos (fr. III, tope del 4 %). */
  donativosGobierno: number;
  /** Intereses reales del crédito hipotecario, como vienen en la constancia del banco (fr. IV). */
  hipoteca: number;
  /** Aportaciones complementarias o voluntarias de retiro y planes personales de retiro (fr. V). */
  retiro: number;
  /** Primas de seguros de gastos médicos (fr. VI). */
  seguros: number;
  /** Transporte escolar obligatorio (fr. VII). */
  transporte: number;
  /** Impuesto local sobre salarios, si la tasa no pasa del 5 % (fr. VIII). */
  impuestoLocal: number;
}

export interface Datos {
  patrones: Patron[];
  /** Otros ingresos acumulables ya con sus deducciones autorizadas (honorarios, arrendamiento…). */
  otrosAcumulables: number;
  /** Otros ingresos exentos (cuentan para el tope del 15 %). */
  otrosExentos: number;
  /** ISR de los otros ingresos: pagos provisionales y retenciones. */
  otrosPagado: number;
  /** Ingresos acumulables de 2025, para el tope de donativos. 0 = usar los de 2026. */
  acumulablesAnterior: number;
  deducciones: Deducciones;
  colegiaturas: Colegiatura[];
}

export const deduccionesVacias = (): Deducciones => ({
  medicos: 0,
  discapacidad: 0,
  funerales: 0,
  donativos: 0,
  donativosGobierno: 0,
  hipoteca: 0,
  retiro: 0,
  seguros: 0,
  transporte: 0,
  impuestoLocal: 0,
});

export interface Tramo {
  limiteInferior: number;
  cuotaFija: number;
  tasa: number;
}

export function tramoDe(base: number): Tramo {
  let fila = TARIFA_ANUAL[0];
  for (const f of TARIFA_ANUAL) if (base >= f[0]) fila = f;
  return { limiteInferior: fila[0], cuotaFija: fila[1], tasa: fila[2] };
}

/** ISR del ejercicio con la tarifa del artículo 152. */
export function isrAnual(base: number): number {
  const b = pos(base);
  if (b < TARIFA_ANUAL[0][0]) return 0;
  const t = tramoDe(b);
  return r2(t.cuotaFija + (b - t.limiteInferior) * (t.tasa / 100));
}

/** Una deducción tal como se capturó y lo que la ley deja deducir. */
export interface Renglon {
  clave: keyof Deducciones | 'colegiaturas';
  nombre: string;
  capturado: number;
  permitido: number;
  /** Si cuenta dentro del tope global del último párrafo del artículo 151. */
  dentroDelTope: boolean;
  /** Por qué se recortó, si se recortó. */
  motivo?: string;
}

export interface Resultado {
  acumulables: number;
  totales: number;
  retenido: number;
  renglones: Renglon[];
  /** Tope global: lo menor entre 5 UMA anuales y el 15 % de los ingresos totales. */
  topeGlobal: number;
  topeGlobalPorUma: boolean;
  dentroCapturado: number;
  dentroPermitido: number;
  /** Lo que todavía cabe dentro del tope global. */
  margenTope: number;
  fuera: number;
  deducciones: number;
  base: number;
  isr: number;
  tramo: Tramo;
  /** ISR que pagarías sin deducciones personales. */
  isrSinDeducciones: number;
  ahorro: number;
  /** Positivo: a cargo (pagas). Negativo: a favor (te devuelven). */
  saldo: number;
  tasaEfectiva: number;
}

const NOMBRES: Record<keyof Deducciones, string> = {
  medicos: 'Médicos, dentales y hospitalarios',
  discapacidad: 'Médicos por incapacidad o discapacidad',
  funerales: 'Gastos funerales',
  donativos: 'Donativos a donatarias autorizadas',
  donativosGobierno: 'Donativos a gobierno',
  hipoteca: 'Intereses reales del crédito hipotecario',
  retiro: 'Aportaciones de retiro',
  seguros: 'Seguros de gastos médicos',
  transporte: 'Transporte escolar',
  impuestoLocal: 'Impuesto local sobre salarios',
};

export function calcular(d: Datos): Resultado {
  const gravado = d.patrones.reduce((s, p) => s + pos(p.gravado), 0);
  const exento = d.patrones.reduce((s, p) => s + pos(p.exento), 0);
  const acumulables = r2(gravado + pos(d.otrosAcumulables));
  const totales = r2(acumulables + exento + pos(d.otrosExentos));
  const retenido = r2(d.patrones.reduce((s, p) => s + pos(p.retenido), 0) + pos(d.otrosPagado));
  const anterior = pos(d.acumulablesAnterior) || acumulables;
  const x = d.deducciones;
  const renglones: Renglon[] = [];
  const agregar = (clave: keyof Deducciones, permitido: number, dentroDelTope: boolean, motivo?: string) => {
    const capturado = pos(x[clave]);
    if (capturado === 0) return;
    const p = r2(Math.min(capturado, permitido));
    renglones.push({ clave, nombre: NOMBRES[clave], capturado, permitido: p, dentroDelTope, motivo: p < capturado ? motivo : undefined });
  };

  // Dentro del tope global
  agregar('medicos', Infinity, true);
  agregar('funerales', UMA_ANUAL, true, 'Hasta una UMA anual (fr. II).');
  // Donativos: el de gobierno hasta 4 % y los dos juntos hasta 7 % de los acumulables del año anterior
  const gob = Math.min(pos(x.donativosGobierno), 0.04 * anterior);
  const priv = Math.min(pos(x.donativos), Math.max(0, 0.07 * anterior - gob));
  agregar('donativosGobierno', gob, true, 'Hasta el 4 % de tus ingresos acumulables del año anterior (fr. III).');
  agregar('donativos', priv, true, 'Todos los donativos juntos, hasta el 7 % de tus ingresos acumulables del año anterior (fr. III).');
  agregar('hipoteca', Infinity, true);
  agregar('seguros', Infinity, true);
  agregar('transporte', Infinity, true);
  agregar('impuestoLocal', Infinity, true);
  // Fuera del tope global
  agregar('retiro', Math.min(0.1 * acumulables, 5 * UMA_ANUAL), false, 'Hasta el 10 % de tus ingresos acumulables, sin pasar de 5 UMA anuales (fr. V).');
  agregar('discapacidad', Infinity, false);
  for (const c of d.colegiaturas) {
    const capturado = pos(c.monto);
    if (capturado === 0) continue;
    const tope = NIVELES[c.nivel].tope;
    const permitido = Math.min(capturado, tope);
    renglones.push({
      clave: 'colegiaturas',
      nombre: `Colegiatura${c.alumno.trim() ? ` de ${c.alumno.trim()}` : ''} · ${NIVELES[c.nivel].nombre}`,
      capturado,
      permitido,
      dentroDelTope: false,
      motivo: permitido < capturado ? `El tope de ${NIVELES[c.nivel].nombre.toLowerCase()} es por alumno y por año.` : undefined,
    });
  }

  const topePorUma = 5 * UMA_ANUAL;
  const topePorIngresos = 0.15 * totales;
  const topeGlobal = r2(Math.min(topePorUma, topePorIngresos));
  const dentroCapturado = r2(renglones.filter((r) => r.dentroDelTope).reduce((s, r) => s + r.permitido, 0));
  const dentroPermitido = r2(Math.min(dentroCapturado, topeGlobal));
  const fuera = r2(renglones.filter((r) => !r.dentroDelTope).reduce((s, r) => s + r.permitido, 0));
  const deducciones = r2(dentroPermitido + fuera);
  const base = r2(Math.max(0, acumulables - deducciones));
  const isr = isrAnual(base);
  const isrSinDeducciones = isrAnual(acumulables);
  return {
    acumulables,
    totales,
    retenido,
    renglones,
    topeGlobal,
    topeGlobalPorUma: topePorUma <= topePorIngresos,
    dentroCapturado,
    dentroPermitido,
    margenTope: r2(Math.max(0, topeGlobal - dentroCapturado)),
    fuera,
    deducciones,
    base,
    isr,
    tramo: tramoDe(base),
    isrSinDeducciones,
    ahorro: r2(isrSinDeducciones - isr),
    saldo: r2(isr - retenido),
    tasaEfectiva: acumulables > 0 ? isr / acumulables : 0,
  };
}

export interface Motivo {
  inciso: string;
  texto: string;
}

/** Por qué tendrías que presentar la declaración (art. 98, fr. III, para sueldos). */
export function obligaciones(d: Datos, extra: { termino: boolean; avisoPatron: boolean; extranjero: boolean }): Motivo[] {
  const m: Motivo[] = [];
  const sueldos = d.patrones.reduce((s, p) => s + pos(p.gravado) + pos(p.exento), 0);
  if (pos(d.otrosAcumulables) > 0) m.push({ inciso: 'a', texto: 'Tuviste otros ingresos acumulables además del sueldo.' });
  if (extra.avisoPatron) m.push({ inciso: 'b', texto: 'Le avisaste por escrito a tu patrón que presentarías tu declaración.' });
  if (d.patrones.filter((p) => pos(p.gravado) + pos(p.exento) > 0).length > 1 || extra.termino)
    m.push({ inciso: 'c', texto: 'Trabajaste para dos o más patrones a la vez, o dejaste de trabajar antes del 31 de diciembre.' });
  if (extra.extranjero) m.push({ inciso: 'd', texto: 'Recibiste sueldo del extranjero o de quien no estaba obligado a retenerte.' });
  if (sueldos > 400_000) m.push({ inciso: 'e', texto: 'Tus ingresos por sueldos pasaron de $400,000.' });
  return m;
}
