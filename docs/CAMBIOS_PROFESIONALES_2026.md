# Cambios profesionales realizados

Esta versión mantiene la estructura funcional original de PowerTraining y mejora la experiencia visual y comercial de la web.

## Mejoras principales

- Nueva landing profesional con propuesta de valor más clara, hero premium, vista previa de rutina, métricas, funcionalidades, proceso de uso, experiencia visual, planes y contacto.
- Nuevo tema visual `css/pro-theme.css` cargado encima del CSS original para conservar compatibilidad con todas las páginas existentes.
- Branding renovado con logotipo SVG `assets/img/logo-mark.svg` y favicon coherente.
- Tipografía actualizada a Inter + Sora para mejorar jerarquía y lectura.
- Interfaz dark premium con acentos naranja/dorado, tarjetas glass, mejores botones, formularios, tablas, modales, toasts y estados responsive.
- Mejoras en navegación: textos más claros, CTA más visible, menú móvil con `aria-expanded` y subtítulo de marca simplificado.
- Se corrigió la referencia rota al favicon en la página de contacto.

## Archivos destacados modificados

- `index.html`
- `css/pro-theme.css`
- `assets/img/logo-mark.svg`
- `assets/img/favicon.svg`
- `js/app.js`
- Páginas de `pages/*.html` para cargar el nuevo tema profesional.

## Validación rápida

- Se comprobó que los HTML principales referencian assets locales existentes.
- Se ejecutó `php -l` en los endpoints PHP disponibles.
- Se ejecutó `node --check` sobre `js/app.js`.
