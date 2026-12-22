<img src="public/favicon.svg" width="72" height="72" alt="">

# Anual

Simula tu declaración anual de personas físicas en México para el **ejercicio 2026** antes de presentarla: captura tus sueldos y tus deducciones personales y ve si te sale saldo a favor o a cargo, cuánto te ahorra cada deducción y qué parte se queda fuera por los topes de la ley. Todo se calcula en tu navegador.

**Pruébalo:** https://christianivandev.github.io/anual/

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/principal-oscuro.png">
  <img alt="Anual con dos patrones capturados y el resultado: saldo a favor de 18,342.49 pesos, con la base, el ISR del año y lo retenido" src="docs/principal-claro.png">
</picture>

## Qué hace

- **Varios patrones.** Un renglón por cada patrón del año con sus ingresos gravados, exentos y el ISR retenido, como vienen en la constancia de sueldos. También acepta otros ingresos (honorarios, rentas) ya con sus deducciones.
- **ISR del año** con la tarifa del artículo 152 de la Ley del ISR para 2026, y la tasa marginal y la efectiva.
- **Deducciones personales con sus topes.** Cada concepto se recorta a su propio límite y después al tope global, con una barra que muestra cuánto te cabe todavía. Lo que no se deduce completo aparece explicado.
- **Colegiaturas por alumno** con el tope de cada nivel educativo.
- **Cuánto te ahorran tus deducciones** y cuánto vale cada $1,000 más dentro del tope.
- **¿Tienes que presentarla?** Revisa los casos del artículo 98, fracción III, para quien solo gana sueldo.
- **Enlace para compartir**, solo si lo pides: el estado viaja en el fragmento `#` de la dirección y nunca llega a un servidor.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/deducciones-oscuro.png">
  <img alt="La sección de deducciones personales con la barra del tope global, los conceptos capturados y las colegiaturas de dos alumnos" src="docs/deducciones-claro.png">
</picture>

## Cómo se calcula

1. **Ingresos acumulables:** la suma de los ingresos gravados de todos los patrones más los otros ingresos acumulables.
2. **Deducciones personales (art. 151 LISR):**
   - Funerales: hasta una UMA anual.
   - Donativos: hasta el 7 % de los ingresos acumulables del año anterior; los hechos a gobierno, hasta el 4 % dentro de ese 7 %.
   - Aportaciones de retiro: hasta el 10 % de los ingresos acumulables, sin pasar de 5 UMA anuales.
   - Colegiaturas: por alumno y por nivel (decreto del DOF del 26 de diciembre de 2013): preescolar $14,200, primaria $12,900, secundaria $19,900, profesional técnico $17,100, bachillerato $24,500.
   - **Tope global:** lo menor entre 5 UMA anuales y el 15 % de los ingresos totales (incluidos los exentos). Quedan fuera las aportaciones de retiro, los gastos médicos por incapacidad o discapacidad y las colegiaturas.
3. **Base:** ingresos acumulables menos deducciones, nunca negativa.
4. **ISR:** tarifa anual del artículo 152 (Anexo 8 de la RMF 2026, DOF 28 de diciembre de 2025).
5. **Saldo:** ISR del año menos lo retenido y pagado.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/obligacion-oscuro.png">
  <img alt="La sección que revisa si estás obligado a presentar la declaración, con los incisos que aplican al ejemplo" src="docs/obligacion-claro.png">
</picture>

### Fuentes

Los valores y su origen están en [FUENTES.md](FUENTES.md): la tarifa del Anexo 8, la UMA 2026 ($42,794.64 anual, vigente desde el 1 de febrero), el texto vigente del artículo 151 y los límites de colegiaturas.

**Sobre los donativos:** la página de deducciones personales del SAT todavía los muestra fuera del tope global, pero la reforma publicada en el DOF el 12 de noviembre de 2021 los metió dentro a partir de 2022. Anual sigue el texto vigente de la ley.

## Qué no hace

- No calcula actividades empresariales, arrendamiento ni otros regímenes: si tienes esos ingresos, captura su resultado en «Otros ingresos».
- No incluye los depósitos en cuentas especiales para el ahorro (art. 185) ni los estímulos de zonas fronterizas.
- No revisa tus facturas: una deducción solo procede si su comprobante cumple los requisitos de forma de pago, uso del CFDI y parentesco.

## Descargo de responsabilidad

Al abrir Anual por primera vez tienes que aceptar un descargo: es una herramienta informativa, no asesoría fiscal; las reglas oficiales cambian y el resultado puede no coincidir con tu declaración real. Lo que vale es la declaración que presentas en el portal del SAT. La aceptación se guarda en tu navegador (`localStorage`) con la fecha, y puedes volver a leer el descargo desde el pie de la página.

## Privacidad

Anual no tiene servidor, cuentas, cookies ni analítica. Tus datos viven en la memoria de la pestaña y se pierden al cerrarla; lo único que se guarda en tu navegador es que aceptaste el descargo. El enlace para compartir solo se crea si pulsas «Copiar enlace», y lleva tus datos: compártelo solo con quien quieras.

## Desarrollo

```sh
npm install
npm run dev        # servidor local
npm test           # pruebas del cálculo
npm run typecheck
npm run build
npm run capturas   # capturas del README, con el servidor local encendido
```

Hecho con React, TypeScript y Vite. Las pruebas cubren la tarifa, los topes, los recortes, la obligación de declarar y el enlace.

## Licencia

[MIT](LICENSE)
