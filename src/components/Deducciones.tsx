import type { Colegiatura, Datos, Deducciones as TipoDeducciones, Resultado } from '../core/anual';
import { nuevaColegiatura } from '../core/enlace';
import { NIVELES, UMA_ANUAL, type Nivel } from '../core/valores';
import { pesos, pesosCortos } from '../formato';
import { Numero } from './Campo';

interface Props {
  datos: Datos;
  r: Resultado;
  cambiar: (d: Datos) => void;
}

export function Deducciones({ datos, r, cambiar }: Props) {
  const ded = datos.deducciones;
  const set = (k: keyof TipoDeducciones) => (n: number) => cambiar({ ...datos, deducciones: { ...ded, [k]: n } });
  const setCol = (id: string, c: Partial<Colegiatura>) =>
    cambiar({ ...datos, colegiaturas: datos.colegiaturas.map((x) => (x.id === id ? { ...x, ...c } : x)) });
  const lleno = r.topeGlobal > 0 ? Math.min(1, r.dentroCapturado / r.topeGlobal) : 0;
  const pasado = r.dentroCapturado > r.topeGlobal;

  return (
    <section className="bloque" aria-labelledby="deducciones-titulo">
      <h2 id="deducciones-titulo">Deducciones personales</h2>
      <p className="bloque__nota">
        Solo cuentan con factura, pagadas en 2026 y, las médicas y el transporte escolar, con tarjeta, transferencia o cheque desde
        una cuenta a tu nombre. Pueden ser tuyas, de tu pareja, de tus padres, abuelos, hijos o nietos, si ellos no ganaron más de una
        UMA anual ({pesosCortos(UMA_ANUAL)}).
      </p>

      <h3 className="subtitulo">Dentro del tope global</h3>
      <div className="tope" role="group" aria-label="Tope global de deducciones">
        <div className="tope__texto">
          <span>
            Llevas <strong>{pesos(r.dentroCapturado)}</strong> de un tope de <strong>{pesos(r.topeGlobal)}</strong>
          </span>
          <span className="tenue">
            {r.topeGlobalPorUma ? '5 UMA anuales' : '15 % de tus ingresos totales'}, lo que sea menor
          </span>
        </div>
        <div className={`tope__barra${pasado ? ' tope__barra--pasado' : ''}`} aria-hidden="true">
          <span style={{ width: `${lleno * 100}%` }} />
        </div>
        <p className="tope__nota">
          {pasado
            ? `Te pasas por ${pesos(r.dentroCapturado - r.topeGlobal)}: esa parte no se deduce.`
            : r.topeGlobal > 0
              ? `Te caben ${pesos(r.margenTope)} más.`
              : 'Captura tus ingresos para ver tu tope.'}
        </p>
      </div>
      <div className="rejilla">
        <Numero etiqueta="Médicos, dentales y hospital" prefijo="$" valor={ded.medicos} alCambiar={set('medicos')} ayuda="También psicología y nutrición, con título profesional." />
        <Numero etiqueta="Seguros de gastos médicos" prefijo="$" valor={ded.seguros} alCambiar={set('seguros')} ayuda="Las primas que pagaste tú." />
        <Numero etiqueta="Intereses reales de tu hipoteca" prefijo="$" valor={ded.hipoteca} alCambiar={set('hipoteca')} ayuda="El dato viene en la constancia anual de tu banco o del Infonavit." />
        <Numero etiqueta="Gastos funerales" prefijo="$" valor={ded.funerales} alCambiar={set('funerales')} ayuda={`Hasta ${pesosCortos(UMA_ANUAL)}.`} />
        <Numero etiqueta="Donativos a donatarias autorizadas" prefijo="$" valor={ded.donativos} alCambiar={set('donativos')} />
        <Numero etiqueta="Donativos a gobierno" prefijo="$" valor={ded.donativosGobierno} alCambiar={set('donativosGobierno')} ayuda="Federación, estados, municipios y sus organismos." />
        <Numero etiqueta="Transporte escolar obligatorio" prefijo="$" valor={ded.transporte} alCambiar={set('transporte')} />
        <Numero etiqueta="Impuesto local sobre salarios" prefijo="$" valor={ded.impuestoLocal} alCambiar={set('impuestoLocal')} ayuda="Solo si la tasa no pasa del 5 %." />
      </div>
      {ded.donativos + ded.donativosGobierno > 0 && (
        <div className="rejilla">
          <Numero
            etiqueta="Tus ingresos acumulables de 2025"
            prefijo="$"
            valor={datos.acumulablesAnterior}
            alCambiar={(n) => cambiar({ ...datos, acumulablesAnterior: n })}
            ayuda="El tope de donativos sale de los ingresos del año anterior. Si lo dejas en cero, se usan los de 2026."
          />
        </div>
      )}

      <h3 className="subtitulo">Fuera del tope global</h3>
      <div className="rejilla">
        <Numero etiqueta="Aportaciones de retiro" prefijo="$" valor={ded.retiro} alCambiar={set('retiro')} ayuda="Complementarias o voluntarias a tu Afore y planes personales de retiro. Hasta el 10 % de tus ingresos y 5 UMA." />
        <Numero etiqueta="Gastos médicos por discapacidad" prefijo="$" valor={ded.discapacidad} alCambiar={set('discapacidad')} ayuda="Incapacidad o discapacidad de 50 % o más, con el certificado de una institución pública de salud." />
      </div>

      <div className="colegiaturas">
        <h4>Colegiaturas</h4>
        <p className="bloque__nota">
          Solo la colegiatura (no inscripción, uniformes ni útiles) en escuelas con validez oficial. Cada alumno tiene su propio tope
          según el nivel; si cambió de nivel en el año, cuenta el tope más alto.
        </p>
        {datos.colegiaturas.map((c, i) => (
          <div key={c.id} className="colegiatura">
            <label className="campo">
              <span>Alumno {i + 1}</span>
              <input className="texto" value={c.alumno} maxLength={60} placeholder="Nombre (opcional)" onChange={(e) => setCol(c.id, { alumno: e.target.value })} />
            </label>
            <label className="campo">
              <span>Nivel</span>
              <select value={c.nivel} onChange={(e) => setCol(c.id, { nivel: e.target.value as Nivel })}>
                {Object.entries(NIVELES).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.nombre}
                  </option>
                ))}
              </select>
            </label>
            <Numero etiqueta="Pagado en el año" prefijo="$" valor={c.monto} alCambiar={(n) => setCol(c.id, { monto: n })} ayuda={`Tope: ${pesosCortos(NIVELES[c.nivel].tope)}`} />
            <button type="button" className="boton boton--quieto" onClick={() => cambiar({ ...datos, colegiaturas: datos.colegiaturas.filter((x) => x.id !== c.id) })}>
              Quitar
            </button>
          </div>
        ))}
        {datos.colegiaturas.length < 12 && (
          <button type="button" className="boton" onClick={() => cambiar({ ...datos, colegiaturas: [...datos.colegiaturas, nuevaColegiatura()] })}>
            + Agregar colegiatura
          </button>
        )}
      </div>
    </section>
  );
}
