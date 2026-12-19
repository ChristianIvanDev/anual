import type { Resultado as TipoResultado } from '../core/anual';
import { pesos, porciento } from '../formato';

export function Resultado({ r }: { r: TipoResultado }) {
  const favor = r.saldo < 0;
  const cero = Math.abs(r.saldo) < 0.5;
  const recortes = r.renglones.filter((x) => x.motivo);
  const marginal = r.tramo.tasa;

  return (
    <section className="resultado" aria-labelledby="resultado-titulo" aria-live="polite">
      <h2 id="resultado-titulo" className="oculto">Resultado</h2>
      <div className={`saldo ${cero ? '' : favor ? 'saldo--favor' : 'saldo--cargo'}`}>
        <p className="saldo__etiqueta">{cero ? 'Quedas en ceros' : favor ? 'Saldo a favor' : 'Saldo a cargo'}</p>
        <p className="saldo__monto">{pesos(Math.abs(r.saldo))}</p>
        <p className="saldo__nota">
          {cero
            ? 'Lo que te retuvieron coincide con tu impuesto del año.'
            : favor
              ? 'Te retuvieron de más: puedes pedir que te lo devuelvan.'
              : 'Te retuvieron de menos: tendrías que pagar la diferencia.'}
        </p>
      </div>

      <table className="tabla tabla--cuentas">
        <caption className="oculto">Cómo se llega al saldo</caption>
        <tbody>
          <tr>
            <th scope="row">Ingresos acumulables</th>
            <td className="num">{pesos(r.acumulables)}</td>
          </tr>
          <tr>
            <th scope="row">− Deducciones personales</th>
            <td className="num">{pesos(r.deducciones)}</td>
          </tr>
          <tr className="fila-total">
            <th scope="row">Base del impuesto</th>
            <td className="num">{pesos(r.base)}</td>
          </tr>
          <tr>
            <th scope="row">
              ISR del año
              <span className="sub">
                <span className="nowrap">Tasa marginal {porciento(marginal, 2)}</span> · <span className="nowrap">efectiva {porciento(r.tasaEfectiva * 100)}</span>
              </span>
            </th>
            <td className="num">{pesos(r.isr)}</td>
          </tr>
          <tr>
            <th scope="row">− ISR retenido y pagado</th>
            <td className="num">{pesos(r.retenido)}</td>
          </tr>
          <tr className="fila-total">
            <th scope="row">{favor ? 'A favor' : 'A cargo'}</th>
            <td className="num">{pesos(Math.abs(r.saldo))}</td>
          </tr>
        </tbody>
      </table>

      {r.ahorro > 0 && (
        <p className="ahorro">
          Tus deducciones te ahorran <strong>{pesos(r.ahorro)}</strong> de impuesto.
          {r.margenTope > 0 && r.base > 0 && (
            <> Cada $1,000 más de deducciones dentro del tope te ahorra unos {pesos(marginal * 10)}.</>
          )}
        </p>
      )}

      {recortes.length > 0 && (
        <div className="recortes">
          <h3>Lo que no se deduce completo</h3>
          <ul>
            {recortes.map((x, i) => (
              <li key={i}>
                <strong>{x.nombre}:</strong> {pesos(x.permitido)} de {pesos(x.capturado)}. {x.motivo}
              </li>
            ))}
            {r.dentroCapturado > r.topeGlobal && (
              <li>
                <strong>Tope global:</strong> de {pesos(r.dentroCapturado)} dentro del tope solo se deducen {pesos(r.dentroPermitido)}.
              </li>
            )}
          </ul>
        </div>
      )}
    </section>
  );
}
