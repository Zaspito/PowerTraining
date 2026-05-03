# Alineación del proyecto con el anteproyecto y la rúbrica

## 1. Encaje con el anteproyecto

### Idea principal
GymRoutine se mantiene como una aplicación web que actúa como asistente inteligente para la planificación de entrenamientos en gimnasio. La funcionalidad central sigue siendo la generación dinámica de rutinas personalizadas a partir de la selección de grupos musculares.

### Problema que resuelve
La solución responde a dos necesidades claras:

- evitar la monotonía derivada de repetir siempre los mismos ejercicios;
- facilitar a usuarios principiantes e intermedios una planificación equilibrada sin necesidad de diseñarla manualmente.

### Público objetivo
Se orienta a usuarios de gimnasio con distintos niveles de experiencia, especialmente:

- principiantes que necesitan una guía estructurada;
- usuarios intermedios que buscan variedad y ahorro de tiempo.

### Funcionalidades alineadas
La versión final cubre de forma directa los puntos definidos en el anteproyecto:

- selección de grupos musculares;
- duración configurable: 30, 45 y 60 minutos;
- filtro por equipamiento: peso corporal, mancuernas y gimnasio completo;
- objetivos de entrenamiento: pérdida de grasa, resistencia e hipertrofia;
- sistema freemium con límite mensual;
- sistema de puntos con canje de rutinas adicionales;
- penalización por no respetar tiempos de recuperación;
- ejercicios favoritos con influencia en la generación;
- vídeos demostrativos por ejercicio;
- panel de administración con CRUD de ejercicios;
- diseño responsive orientado a móvil.

## 2. Decisiones de mejora aplicadas al proyecto

### Rediseño visual completo
Se ha rehecho por completo el lenguaje visual de la aplicación con un criterio más profesional:

- nueva identidad visual y logotipo;
- landing page más sólida y comercial;
- sistema visual consistente de colores, tipografías, botones y tarjetas;
- jerarquía visual más clara;
- adaptación responsive más cuidada para pantallas pequeñas;
- estados vacíos, mensajes, modales y notificaciones más coherentes.

### Mejora del frontend
- navegación unificada y más limpia;
- páginas reestructuradas: inicio, login, registro, dashboard, generador, rutina, favoritos, perfil y administración;
- resúmenes visuales en tiempo real durante la configuración de la rutina;
- componentes más legibles y reutilizables;
- corrección de rutas para despliegues en subcarpetas.

### Mejora del backend
- validaciones más estrictas;
- respuestas JSON más consistentes;
- endpoint de catálogo para centralizar grupos musculares, subgrupos y opciones del sistema;
- endpoint para recuperar el detalle completo de una rutina;
- endpoint de estado (`health.php`) para verificar el despliegue;
- lógica de generación más coherente con objetivo, duración, equipamiento, favoritos y variedad.

### Mejora de la base de datos
- comentarios profesionalizados;
- índices añadidos para consultas frecuentes;
- relaciones y restricciones más claras;
- estructura preparada para historial, favoritos, puntos y recuperación muscular.

## 3. Evidencias útiles para la memoria según la rúbrica

## Definición del proyecto
Se puede presentar el sistema como una plataforma web de planificación de entrenamiento con enfoque práctico, móvil y orientado a personalización. También es recomendable incluir una definición breve en inglés basada en este mismo planteamiento.

## Resumen y objetivos
Objetivos que encajan con la implementación actual:

- generar rutinas dinámicas y equilibradas;
- adaptar el entrenamiento a tiempo, objetivo y equipamiento;
- fomentar hábitos saludables mediante un sistema de puntos;
- permitir una gestión administrable y escalable del catálogo de ejercicios;
- ofrecer una solución usable desde móvil y escritorio.

## Antecedentes
Se recomienda comparar GymRoutine con:

- aplicaciones que ofrecen rutinas estáticas;
- catálogos de ejercicios sin motor de planificación;
- herramientas de entrenamiento sin lógica de recuperación ni gamificación.

La diferencia principal del proyecto es la combinación de personalización, lógica de selección, control de recuperación, favoritos y modelo freemium.

## Análisis y especificación de requisitos
Requisitos funcionales visibles en la solución:

- registro e inicio de sesión;
- edición de perfil;
- generación de rutina con filtros;
- marcado de favoritos;
- consulta de historial;
- completar rutinas y asignar puntos;
- canje de puntos por rutinas extra;
- administración de ejercicios.

Requisitos técnicos visibles:

- frontend web responsive;
- backend PHP con endpoints JSON;
- persistencia en MySQL;
- funcionamiento correcto en despliegue local bajo Apache.

## Propuesta de solución
La propuesta técnica puede apoyarse en:

- arquitectura cliente-servidor;
- frontend desacoplado que consume la API;
- base de datos relacional con catálogo de ejercicios, rutinas, favoritos y registros de entrenamiento;
- algoritmo de generación con ponderación por objetivo, duración, favoritos y repetición reciente.

## Plan de trabajo
Se recomienda documentar al menos estas fases:

1. análisis funcional;
2. diseño de base de datos;
3. desarrollo del backend;
4. desarrollo del frontend;
5. integración y pruebas;
6. rediseño visual y revisión final;
7. despliegue local y documentación.

## Desarrollo de la solución
Los principales aspectos defendibles del desarrollo actual son:

- modularidad por páginas y endpoints;
- nomenclatura homogénea;
- separación clara entre frontend, backend y base de datos;
- uso de consultas preparadas;
- validación de entradas;
- reutilización de funciones comunes en `app.js` y `database.php`.

## Despliegue e instalación
La evidencia de este apartado queda reforzada con:

- `README.md`;
- `docs/DESPLIEGUE_Y_CONTINGENCIA.md`;
- `api/health.php` para comprobar el estado del sistema;
- `database/schema.sql` como instalación reproducible.

## Evolución y trabajo futuro
Ampliaciones realistas:

- planificador semanal;
- estadísticas personales avanzadas;
- más criterios de personalización por nivel o restricciones físicas;
- exportación de rutinas;
- recomendaciones basadas en histórico.

## Bibliografía
La bibliografía final debe quedar fuera del proyecto de código y dentro de la memoria, con formato APA y relacionando cada fuente con el apartado correspondiente.

## 4. Archivos clave que conviene citar en la memoria

- `README.md`
- `database/schema.sql`
- `api/routines/generate.php`
- `api/routines/complete.php`
- `api/catalog/options.php`
- `api/routines/show.php`
- `api/health.php`
- `css/styles.css`
- `js/app.js`
- `pages/generator.html`
- `pages/admin.html`

## 5. Recomendación de uso

Este documento sirve como guía de alineación. Para la memoria final conviene transformar estas ideas en redacción propia, añadir capturas de pantalla reales del sistema y acompañar cada bloque con evidencias visuales y técnicas.
