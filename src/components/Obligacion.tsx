import { useState } from 'react';
import { obligaciones, type Datos } from '../core/anual';

export function Obligacion({ datos }: { datos: Datos }) {
  const [extra, setExtra] = useState({ termino: false, avisoPatron: false, extranjero: false });
  const motivos = obligaciones(datos, extra);
  const casilla = (k: keyof typeof extra, texto: string) => (
    <label className="casilla">
      <input type="checkbox" checked={extra[k]} onChange={(e) => setExtra({ ...extra, [k]: e.target.checked })} />
      <span>{texto}</span>
    </label>
  );
  return (
    <section className="bloque" aria-labelledby="obligacion-titulo">
      <h2 id="obligacion-titulo">¿Tienes que presentarla?</h2>
      <p className="bloque__nota">
        Si solo ganas sueldo, la ley te obliga en los casos del artículo 98, fracción III. Aunque no estés obligado, puedes
        presentarla para recuperar un saldo a favor.
      </p>
      <div className="casillas">
        {casilla('termino', 'Dejé de trabajar antes del 31 de diciembre')}
        {casilla('avisoPatron', 'Le avisé por escrito a mi patrón que yo presentaría la declaración')}
        {casilla('extranjero', 'Recibí sueldo del extranjero o de alguien que no me retenía')}
      </div>
      {motivos.length > 0 ? (
        <div className="obligado">
          <p>
            <strong>Sí estás obligado</strong>, a más tardar el 30 de abril de 2027:
          </p>
          <ul>
            {motivos.map((m) => (
              <li key={m.inciso}>
                {m.texto} <span className="tenue">(inciso {m.inciso})</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="no-obligado">
          Con lo que capturaste, <strong>no estás obligado</strong>. Si te sale saldo a favor, te conviene presentarla de todos modos.
        </p>
      )}
    </section>
  );
}
