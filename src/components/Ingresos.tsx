import type { Datos, Patron } from '../core/anual';
import { nuevoPatron } from '../core/enlace';
import { Numero } from './Campo';

interface Props {
  datos: Datos;
  cambiar: (d: Datos) => void;
}

export function Ingresos({ datos, cambiar }: Props) {
  const setPatron = (id: string, p: Partial<Patron>) =>
    cambiar({ ...datos, patrones: datos.patrones.map((x) => (x.id === id ? { ...x, ...p } : x)) });
  const quitar = (id: string) => cambiar({ ...datos, patrones: datos.patrones.filter((x) => x.id !== id) });

  return (
    <section className="bloque" aria-labelledby="ingresos-titulo">
      <h2 id="ingresos-titulo">Tus sueldos de {2026}</h2>
      <p className="bloque__nota">
        Copia los totales de tu constancia de sueldos o de tus recibos de nómina (en la declaración del SAT aparecen ya
        precargados). Un renglón por cada patrón que tuviste en el año.
      </p>
      <div className="patrones">
        {datos.patrones.map((p, i) => (
          <fieldset key={p.id} className="patron">
            <legend className="oculto">Patrón {i + 1}</legend>
            <div className="patron__cabeza">
              <label className="patron__nombre">
                <span className="oculto">Nombre del patrón {i + 1}</span>
                <input
                  value={p.nombre}
                  maxLength={60}
                  placeholder={`Patrón ${i + 1}`}
                  onChange={(e) => setPatron(p.id, { nombre: e.target.value })}
                />
              </label>
              {datos.patrones.length > 1 && (
                <button type="button" className="boton boton--quieto" onClick={() => quitar(p.id)}>
                  Quitar
                </button>
              )}
            </div>
            <div className="rejilla rejilla--tres">
              <Numero etiqueta="Ingresos gravados" prefijo="$" valor={p.gravado} alCambiar={(n) => setPatron(p.id, { gravado: n })} />
              <Numero etiqueta="Ingresos exentos" prefijo="$" valor={p.exento} alCambiar={(n) => setPatron(p.id, { exento: n })} ayuda="Parte exenta de aguinaldo, prima vacacional, PTU…" />
              <Numero etiqueta="ISR retenido" prefijo="$" valor={p.retenido} alCambiar={(n) => setPatron(p.id, { retenido: n })} />
            </div>
          </fieldset>
        ))}
      </div>
      {datos.patrones.length < 10 && (
        <button type="button" className="boton" onClick={() => cambiar({ ...datos, patrones: [...datos.patrones, nuevoPatron()] })}>
          + Otro patrón
        </button>
      )}

      <details className="desplegable">
        <summary>Otros ingresos (honorarios, rentas…)</summary>
        <p className="bloque__nota">
          Si además tuviste otros ingresos, captura lo que queda después de sus deducciones autorizadas (la utilidad), y el ISR que
          ya pagaste por ellos en pagos provisionales o te retuvieron.
        </p>
        <div className="rejilla rejilla--tres">
          <Numero etiqueta="Ingresos acumulables" prefijo="$" valor={datos.otrosAcumulables} alCambiar={(n) => cambiar({ ...datos, otrosAcumulables: n })} />
          <Numero etiqueta="Ingresos exentos" prefijo="$" valor={datos.otrosExentos} alCambiar={(n) => cambiar({ ...datos, otrosExentos: n })} />
          <Numero etiqueta="ISR ya pagado" prefijo="$" valor={datos.otrosPagado} alCambiar={(n) => cambiar({ ...datos, otrosPagado: n })} />
        </div>
      </details>
    </section>
  );
}
