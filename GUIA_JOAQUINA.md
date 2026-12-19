# Guía rápida para actualizar precios y stock (LA CASITA)

Podés actualizar los precios y marcar telas sin stock desde una planilla de **Google Sheets** (incluso desde el celular), sin tocar código ni volver a publicar la página.

## Cómo conectarlo una sola vez (5 minutos)

1. Creá una planilla nueva en **Google Sheets** con **2 pestañas**:
   - Pestaña 1: **`Precios`** → importá el archivo `plantillas/precios-la-casita.csv`.
   - Pestaña 2: **`Stock`** → importá el archivo `plantillas/stock-156-telas.csv` (ya trae las 156 telas con sus códigos).
2. En Google Sheets andá a **Archivo → Compartir → Publicar en la web**:
   - Elegí la pestaña **`Precios`**, formato **Valores separados por comas (.csv)**, clic en **Publicar** y copiá el link.
   - Repetí eligiendo la pestaña **`Stock`**, formato **CSV**, y copiá ese segundo link.
3. Pegá esos dos links en `src/config/pricing.js` dentro de `SHEET_CONFIG`:
   ```js
   export const SHEET_CONFIG = {
     pricingCsvUrl: 'https://docs.google.com/spreadsheets/d/e/.../pub?gid=...&single=true&output=csv',
     stockCsvUrl: 'https://docs.google.com/spreadsheets/d/e/.../pub?gid=...&single=true&output=csv',
   };
   ```
4. Subí ese cambio a Vercel o Netlify una sola vez. ¡Listo!

## Cómo usarlo todos los días

- **Cambiar precios:** editá el número en `precio_por_metro` o `costo_confeccion` en la pestaña `Precios`. Cuando ya sean tus precios definitivos, cambiá `precios_definitivos` de `no` a `si` (eso quita el cartel de *"Precio orientativo"*).
- **Marcar una tela sin stock:** en la pestaña `Stock`, buscá el código o nombre de la tela y cambiá `si` por `no` en la columna `disponible`. La tela va a aparecer marcada como **Sin stock** y su botón pasará a *"Consultar cuándo vuelve por WhatsApp"*.
- **Tela con precio diferencial:** en la columna `tarifa`, cambiá `standard` por `especial` (aplica el `multiplicador_especial` de la pestaña `Precios`).

> **Importante:** Google Sheets tarda entre 1 y 5 minutos en reflejar cambios publicados en CSV. Si alguna vez falla la conexión, la página sigue funcionando automáticamente con los valores locales guardados.
