# Bosco Hábitat Rural SAS — página web

## Archivos
- `index.html` → todos los textos (títulos, preguntas frecuentes, compromisos, contacto).
- `css/bosco.css` → colores y diseño. Los colores de **Día** y **Noche** están arriba, en `[data-theme="day"]` y `[data-theme="night"]`.
- `js/bosco.js` → animaciones, botón Día/Noche, antes/después y formulario.
  **Arriba del todo** está el número de WhatsApp (`WHATSAPP = '573115014713'`).
- `img/` → imágenes optimizadas (AVIF + WebP, versión computador y versión celular).
  - `img/orbita/` y `img/orbita-m/` → los 47 fotogramas del giro de cámara alrededor de la casa.

## Qué hace cada parte
1. **Apertura**: la niebla se levanta al bajar y el nombre BOSCO se esconde detrás de las montañas.
2. **La obra**: con el scroll la casa se construye (lote → cimientos → estructura → cerramientos → entrega),
   la cámara gira alrededor de la casa terminada y entra por la puerta hasta el interior y la terraza.
3. **Antes y después**: en computador la línea sigue al cursor; en celular se desliza con el dedo.
4. **Servicios**, **Proceso**, **Compromisos**, **Preguntas frecuentes** y **Contacto**.
5. **Botón Día / Noche** arriba a la derecha. La página recuerda la elección; si la persona no ha elegido,
   se ve en Día de 6:00 a 18:00 y en Noche el resto del día.

## Antes de publicar, revise
- **Compromisos** (precio cerrado, cronograma, reporte semanal, garantía) y las **respuestas de las preguntas frecuentes**:
  están escritos como ejemplo razonable; confirme que así trabaja la empresa.
- **Correo y número**: `JS.castrocabezas@gmail.com` y `311 501 4713` aparecen en `index.html`
  (sección Contacto) y el número también en `js/bosco.js`. Cámbielos ahí cuando tenga los definitivos.
- El formulario **no guarda datos**: abre WhatsApp con el mensaje listo para que la persona lo envíe.

## Verla en su computador
Desde la carpeta `Constructora`:
```
python -m http.server 8766 -d web-bosco
```
y abra http://localhost:8766
(Con doble clic en `index.html` también abre, pero algunas animaciones funcionan mejor con el servidor.)

## Publicarla
Es una página estática: suba la carpeta `web-bosco` completa a Netlify, Vercel, GitHub Pages o su hosting.
Si cambia el CSS o el JS, suba el número `?v=11` que está en `index.html` (por ejemplo a `?v=12`)
para que los navegadores no usen la versión vieja guardada.
