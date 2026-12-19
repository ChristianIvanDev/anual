import { useMemo, useState } from 'react';
import { calcular, type Datos } from './core/anual';
import { aEnlace, deEnlace, ejemplo, vacio } from './core/enlace';
import { TARIFA_ANUAL, UMA_ANUAL } from './core/valores';
import { pesos, porciento } from './formato';
import { Ingresos } from './components/Ingresos';
import { Deducciones } from './components/Deducciones';
import { Resultado } from './components/Resultado';
import { Obligacion } from './components/Obligacion';
import { Aviso, abrirDescargo } from './components/Aviso';

function inicial(): { datos: Datos; deEnlace: boolean } {
  const m = location.hash.match(/^#d=([\w-]+)$/);
  const d = m ? deEnlace(m[1]) : null;
  return d ? { datos: d, deEnlace: true } : { datos: ejemplo(), deEnlace: false };
}

export function App() {
  const [{ datos, esEjemplo }, setEstado] = useState(() => {
    const i = inicial();
    return { datos: i.datos, esEjemplo: !i.deEnlace };
  });
  const [copiado, setCopiado] = useState(false);
  const r = useMemo(() => calcular(datos), [datos]);
  const cambiar = (d: Datos) => setEstado({ datos: d, esEjemplo });

  const copiar = async () => {
    const url = `${location.origin}${location.pathname}#d=${aEnlace(datos)}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      history.replaceState(null, '', url);
    }
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2200);
  };

  return (
    <div className="app">
      <header className="cabecera">
        <a className="marca" href="./">
          <span className="marca__icono" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 3h7l4 4v14H7z" />
              <path d="M10 12h5M10 16h3" />
            </svg>
          </span>
          Anual
        </a>
        <div className="cabecera__acciones">
          <button type="button" className="boton" onClick={copiar} title="El enlace lleva tus datos: compártelo solo con quien quieras">
            {copiado ? 'Enlace copiado' : 'Copiar enlace'}
          </button>
        </div>
      </header>

      <main className="contenido">
        <div className="intro">
          <h1>Tu declaración anual, antes de presentarla.</h1>
          <p>
            Captura tus sueldos y tus deducciones personales del ejercicio 2026 y ve si te sale saldo a favor o a cargo, cuánto te
            ahorra cada deducción y qué parte no entra por los topes de la ley. Nada sale de tu navegador.
          </p>
        </div>

        {esEjemplo && (
          <div className="ejemplo" role="status">
            <p>
              <strong>Estás viendo un ejemplo:</strong> alguien que cambió de trabajo a mitad de año, con gastos médicos, hipoteca,
              seguro y dos hijos en la escuela.
            </p>
            <button type="button" className="boton boton--principal" onClick={() => setEstado({ datos: vacio(), esEjemplo: false })}>
              Empezar con mis datos
            </button>
          </div>
        )}

        <div className="tablero">
          <div className="tablero__datos">
            <Ingresos datos={datos} cambiar={cambiar} />
            <Deducciones datos={datos} r={r} cambiar={cambiar} />
            <Obligacion datos={datos} />
          </div>
          <aside className="tablero__resultado">
            <Resultado r={r} />
          </aside>
        </div>

        <a className="barra-saldo" href="#resultado-titulo" aria-hidden="true" tabIndex={-1}>
          <span>{r.saldo < 0 ? 'A favor' : 'A cargo'}</span>
          <strong>{pesos(Math.abs(r.saldo))}</strong>
        </a>

        <section className="notas" aria-labelledby="como-titulo">
          <h2 id="como-titulo">Cómo se calcula</h2>
          <ul>
            <li>
              <strong>Impuesto del año:</strong> a tus ingresos acumulables (los gravados de tus sueldos más tus otros ingresos ya con
              sus deducciones) se les restan tus deducciones personales, y a lo que queda se le aplica la tarifa del artículo 152 de
              la Ley del ISR para 2026 (Anexo 8 de la Resolución Miscelánea Fiscal, DOF 28 de diciembre de 2025): de{' '}
              {porciento(TARIFA_ANUAL[0][2], 2)} a {porciento(TARIFA_ANUAL[TARIFA_ANUAL.length - 1][2], 0)}.
            </li>
            <li>
              <strong>Tope global (art. 151, último párrafo):</strong> la suma de las deducciones personales no puede pasar de lo
              menor entre 5 UMA anuales ({pesos(5 * UMA_ANUAL)}) y el 15 % de todos tus ingresos, incluidos los exentos. Desde 2022 los
              donativos también cuentan dentro de este tope. Quedan fuera las aportaciones de retiro, los gastos médicos por
              incapacidad o discapacidad y las colegiaturas.
            </li>
            <li>
              <strong>Topes propios:</strong> funerales hasta una UMA anual; donativos hasta el 7 % de tus ingresos acumulables del año
              anterior (4 % si son a gobierno); aportaciones de retiro hasta el 10 % de tus ingresos acumulables sin pasar de 5 UMA;
              colegiaturas por alumno según el nivel (decreto del DOF del 26 de diciembre de 2013).
            </li>
            <li>
              <strong>UMA:</strong> se usa la anual vigente desde el 1 de febrero de 2026, {pesos(UMA_ANUAL)}. Donde la ley todavía dice
              «salario mínimo elevado al año» (funerales y retiro), se entiende como UMA desde la desindexación del salario mínimo
              de 2016.
            </li>
            <li>
              <strong>No incluye:</strong> los depósitos en cuentas especiales para el ahorro (art. 185), el cálculo de actividades
              empresariales o arrendamiento, ni los estímulos de zonas fronterizas. Si tienes esos ingresos, captura su resultado en
              «Otros ingresos».
            </li>
            <li>
              La página de deducciones personales del SAT todavía lista los donativos fuera del tope global; aquí se sigue el texto
              vigente de la ley, reformado en noviembre de 2021.
            </li>
          </ul>
        </section>
      </main>

      <footer className="pie">
        <p>
          Anual no guarda ni envía tus datos: todo se calcula en este navegador y se borra al cerrar la página. Es una estimación, no
          tu declaración: <button type="button" className="enlace-descargo" onClick={abrirDescargo}>descargo de responsabilidad</button>.{' '}
          <a href="https://github.com/ChristianIvanDev/anual" rel="noopener" target="_blank">
            Código en GitHub
          </a>
        </p>
      </footer>
      <Aviso
        clave="anual:descargo:v1"
        nombre="Anual"
        fuenteOficial="el SAT (tu declaración precargada y el aplicativo oficial), tu constancia de sueldos o tu contador"
        especificos={[
          <><strong>Es una simulación, no tu declaración.</strong> El resultado depende de lo que captures; la declaración que vale es la que presentas en el portal del SAT con sus datos precargados.</>,
          <><strong>No revisa tus facturas.</strong> Una deducción solo procede si su comprobante cumple los requisitos de la ley y del SAT (forma de pago, uso del CFDI, parentesco, ingresos del familiar).</>,
        ]}
      />
    </div>
  );
}
