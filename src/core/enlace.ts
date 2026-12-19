import { deduccionesVacias, type Colegiatura, type Datos, type Deducciones, type Patron } from './anual';
import { NIVELES, type Nivel } from './valores';

let contador = 0;
export const nuevoId = () => `${Date.now().toString(36)}${(contador++).toString(36)}`;

export const nuevoPatron = (nombre = ''): Patron => ({ id: nuevoId(), nombre, gravado: 0, exento: 0, retenido: 0 });
export const nuevaColegiatura = (): Colegiatura => ({ id: nuevoId(), alumno: '', nivel: 'primaria', monto: 0 });

export const vacio = (): Datos => ({
  patrones: [nuevoPatron()],
  otrosAcumulables: 0,
  otrosExentos: 0,
  otrosPagado: 0,
  acumulablesAnterior: 0,
  deducciones: deduccionesVacias(),
  colegiaturas: [],
});

/** Caso de ejemplo: dos patrones en el año, gastos médicos, hipoteca, seguro y dos colegiaturas. */
export function ejemplo(): Datos {
  return {
    patrones: [
      { id: nuevoId(), nombre: 'Empresa A (enero a mayo)', gravado: 168_000, exento: 9_200, retenido: 24_310 },
      { id: nuevoId(), nombre: 'Empresa B (junio a diciembre)', gravado: 266_000, exento: 14_600, retenido: 46_880 },
    ],
    otrosAcumulables: 0,
    otrosExentos: 0,
    otrosPagado: 0,
    acumulablesAnterior: 0,
    deducciones: { ...deduccionesVacias(), medicos: 18_400, hipoteca: 21_900, seguros: 14_500, donativos: 3_000 },
    colegiaturas: [
      { id: nuevoId(), alumno: 'Sofía', nivel: 'primaria', monto: 38_000 },
      { id: nuevoId(), alumno: 'Mateo', nivel: 'preescolar', monto: 9_800 },
    ],
  };
}

// --- Enlace para compartir (opcional: solo cuando la persona lo pide) ---

const num = (x: unknown, max = 1e10) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? Math.min(x, max) : 0);
const txt = (x: unknown) => (typeof x === 'string' ? x.slice(0, 60) : '');
const CLAVES: (keyof Deducciones)[] = Object.keys(deduccionesVacias()) as (keyof Deducciones)[];

function aBase64Url(s: string) {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function deBase64Url(s: string) {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

export function aEnlace(d: Datos): string {
  const v = {
    v: 1,
    p: d.patrones.map((p) => [p.nombre, p.gravado, p.exento, p.retenido]),
    o: [d.otrosAcumulables, d.otrosExentos, d.otrosPagado, d.acumulablesAnterior],
    d: CLAVES.map((k) => d.deducciones[k]),
    c: d.colegiaturas.map((c) => [c.alumno, c.nivel, c.monto]),
  };
  return aBase64Url(JSON.stringify(v));
}

/** Lee un enlace sin confiar en lo que trae; si no se puede leer, da null. */
export function deEnlace(s: string): Datos | null {
  try {
    const v = JSON.parse(deBase64Url(s));
    if (!v || v.v !== 1 || !Array.isArray(v.p) || !Array.isArray(v.o) || !Array.isArray(v.d)) return null;
    const patrones: Patron[] = v.p.slice(0, 10).filter(Array.isArray).map((p: unknown[]) => ({
      id: nuevoId(), nombre: txt(p[0]), gravado: num(p[1]), exento: num(p[2]), retenido: num(p[3]),
    }));
    const deducciones = deduccionesVacias();
    CLAVES.forEach((k, i) => { deducciones[k] = num(v.d[i]); });
    const colegiaturas: Colegiatura[] = (Array.isArray(v.c) ? v.c : []).slice(0, 12).filter(Array.isArray).map((c: unknown[]) => ({
      id: nuevoId(), alumno: txt(c[0]), nivel: (typeof c[1] === 'string' && c[1] in NIVELES ? c[1] : 'primaria') as Nivel, monto: num(c[2]),
    }));
    return {
      patrones: patrones.length ? patrones : [nuevoPatron()],
      otrosAcumulables: num(v.o[0]),
      otrosExentos: num(v.o[1]),
      otrosPagado: num(v.o[2]),
      acumulablesAnterior: num(v.o[3]),
      deducciones,
      colegiaturas,
    };
  } catch {
    return null;
  }
}
