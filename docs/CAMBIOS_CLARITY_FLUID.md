# Cambios de diseño: Clarity Theme + fluidez

Esta entrega corrige los puntos visuales detectados en perfil, contacto y rutinas recientes, y cambia la dirección visual a un tema claro más sobrio.

## Cambios principales

- Nuevo tema claro en `css/clarity-theme.css`, cargado después de `styles.css` y `pro-theme.css` para no romper la lógica existente.
- Paleta más profesional: fondo marfil claro, superficies blancas, texto grafito y rojo usado solo como acento.
- Sustitución del texto del logotipo en navegación por `assets/img/wordmark.svg`.
- Renovación del logotipo `assets/img/logo-mark.svg` y `favicon.svg` para eliminar la estética naranja/dorada anterior.
- Perfil rediseñado visualmente con tarjetas claras, mejor jerarquía, inputs limpios, progreso y puntos más integrados.
- Contacto y rutinas recientes ajustados para evitar bloques oscuros, fondos excesivos y contrastes artificiales.
- Microinteracciones añadidas en `js/app.js`: barra de progreso de scroll, tarjetas con iluminación según puntero y navbar más fluida al hacer scroll.
- Se mantiene el botón/enlace de administración fuera de la navegación pública.

## Validación

- `node --check js/app.js`
- `node --check js/pt-3d.js`
- `php -l` en todos los archivos PHP de `api/`
- Comprobación básica de balance de llaves en CSS.
