# Cambios de la versión Luxury 3D

## Objetivo

Refinar PowerTraining para que tenga una estética más sobria, premium y menos artificial, manteniendo la lógica PHP/JS existente y evitando romper las páginas funcionales.

## Cambios visuales

- Nueva paleta oscura con negro, grafito, blanco plata y acento rojo usado con moderación.
- Menos degradados llamativos y menos colores saturados.
- Hero rediseñado con modelo 3D procedural de mancuerna/barra usando Three.js.
- Fallback visual CSS si Three.js o WebGL no cargan.
- Contacto rediseñado con formulario compacto y canales agrupados en una tarjeta premium.
- Rutinas recientes rediseñadas como tarjetas responsivas con estado, objetivo, duración, músculos y equipamiento.
- Eliminados emojis principales de las tarjetas de funcionalidades para evitar aspecto de plantilla generada.

## Cambios de navegación y CTA

- Eliminado el enlace público de Admin en la navegación.
- Eliminado el plan Admin de la landing para evitar múltiples botones de acceso.
- Footer y textos públicos ajustados para no promocionar administración.

## Archivos tocados

- `index.html`
- `pages/contact.html`
- `pages/dashboard.html`
- `js/app.js`
- `js/pt-3d.js`
- `css/pro-theme.css`

## Validación

- `node --check js/app.js`
- `node --check js/pt-3d.js`
- Parseo de scripts inline HTML con Node.
- `php -l` en todos los endpoints PHP.
