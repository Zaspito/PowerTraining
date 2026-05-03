# Revisión visual total - PowerTraining

Se ha realizado una pasada completa de interfaz para corregir contraste, alineación, legibilidad y coherencia visual en toda la web.

## Cambios principales

- Tema claro unificado: fondo marfil, cards blancas, texto grafito y rojo usado solo como acento.
- Navegación pulida con logotipo + wordmark en imagen SVG, sin texto genérico al lado del logo.
- Corrección de contraste en etiquetas, puntos, estados, números, corazones, botones, inputs, placeholders y tablas.
- Corrección de números sobre fondos oscuros en rutinas recientes, ejercicios y favoritos.
- Ajuste de selects del generador para evitar textos cortados como "Gimnasio completo".
- Perfil rediseñado con cards limpias, campos claros, barra de progreso legible y puntos visibles.
- Contacto rediseñado con canales y formulario alineados, sin fondos oscuros ni bloques descompensados.
- Dashboard y rutinas recientes revisados con tarjetas alineadas y estados claros.
- Favoritos revisado para que botones, corazones y contadores mantengan contraste.
- Admin mantiene acceso restringido, pero no aparece como botón público en la navegación.
- Microinteracciones fluidas con hover, scroll progress y cursor glow sutil, respetando reducción de movimiento.
- Revisión responsive en móvil para evitar cortes de texto y mejorar composición.

## Validación técnica

- `node --check js/app.js`
- `node --check js/pt-3d.js`
- `php -l` en todos los archivos PHP de `api/`
- Revisión estática de enlaces CSS en todas las páginas.
- Previsualización local de landing, generador, panel, perfil, rutina, favoritos, contacto y admin.
