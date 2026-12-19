/**
 * Valores oficiales del ejercicio 2026. Cada uno con su fuente; ver también FUENTES.md.
 */

export const EJERCICIO = 2026;

/**
 * Tarifa del artículo 152 de la Ley del ISR para el ejercicio 2026.
 * Anexo 8 de la RMF 2026, apartado C, fracción II (DOF 28/12/2025).
 * [límite inferior, cuota fija, % sobre el excedente]
 */
export const TARIFA_ANUAL: readonly (readonly [number, number, number])[] = [
  [0.01, 0, 1.92],
  [10_135.12, 194.59, 6.4],
  [86_022.12, 5_051.37, 10.88],
  [151_176.2, 12_140.13, 16.0],
  [175_735.67, 16_069.64, 17.92],
  [210_403.7, 22_282.14, 21.36],
  [424_353.98, 67_981.92, 23.52],
  [668_840.15, 125_485.07, 30.0],
  [1_276_925.99, 307_910.81, 32.0],
  [1_702_567.98, 444_116.23, 34.0],
  [5_107_703.93, 1_601_862.46, 35.0],
];

/** UMA anual vigente desde el 1 de febrero de 2026 (INEGI, DOF 09/01/2026). */
export const UMA_ANUAL = 42_794.64;

/**
 * Límites anuales de colegiaturas por alumno. Decreto que compila diversos beneficios fiscales,
 * artículos 1.8 a 1.10 (DOF 26/12/2013); los mismos que publica el SAT para 2026.
 */
export const NIVELES = {
  preescolar: { nombre: 'Preescolar', tope: 14_200 },
  primaria: { nombre: 'Primaria', tope: 12_900 },
  secundaria: { nombre: 'Secundaria', tope: 19_900 },
  tecnico: { nombre: 'Profesional técnico', tope: 17_100 },
  bachillerato: { nombre: 'Bachillerato o equivalente', tope: 24_500 },
} as const;
export type Nivel = keyof typeof NIVELES;

/** Art. 98, fracción III, inciso e): por sueldos de más de esta cantidad hay que declarar. */
export const LIMITE_SUELDOS_DECLARAR = 400_000;
