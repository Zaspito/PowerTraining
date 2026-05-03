# Arquitectura y modelo de datos

## 1. Arquitectura general

GymRoutine sigue una arquitectura web cliente-servidor con separación entre interfaz, lógica de negocio y persistencia.

```mermaid
flowchart LR
    U[Usuario] --> F[Frontend HTML CSS JS]
    F --> A[API PHP]
    A --> D[(MySQL / MariaDB)]

    A --> R1[Autenticación y sesión]
    A --> R2[Generación de rutinas]
    A --> R3[Favoritos]
    A --> R4[Puntos y suscripción]
    A --> R5[Administración de ejercicios]
```

## 2. Capas del sistema

### Capa de presentación
Responsable de la experiencia de usuario.

- `index.html`
- `pages/*.html`
- `css/styles.css`
- `js/app.js`

Funciones principales:

- renderizado de pantallas;
- consumo de endpoints mediante `fetch`;
- validaciones básicas de interfaz;
- navegación y feedback visual.

### Capa de aplicación
Responsable de la lógica de negocio.

- `api/auth/*`
- `api/users/*`
- `api/routines/*`
- `api/favorites/*`
- `api/exercises/*`
- `api/points/*`
- `api/catalog/options.php`
- `api/health.php`

Funciones principales:

- autenticación y sesión;
- validación de datos;
- generación de rutinas;
- control freemium;
- cálculo de puntos;
- administración del catálogo.

### Capa de datos
Responsable de la persistencia.

- `database/schema.sql`
- `api/config/database.php`

Funciones principales:

- almacenamiento de usuarios, rutinas y ejercicios;
- historial de puntos y entrenamiento;
- catálogo estructurado por grupos y subgrupos musculares.

## 3. Flujo de generación de rutina

```mermaid
flowchart TD
    A[Usuario selecciona músculos, duración, equipamiento y objetivo] --> B[Frontend envía petición a api/routines/generate.php]
    B --> C[Validación de sesión y datos]
    C --> D[Comprobación de límite freemium]
    D --> E[Obtención de ejercicios candidatos]
    E --> F[Ponderación por objetivo, duración, favoritos y repetición reciente]
    F --> G[Selección equilibrada de ejercicios]
    G --> H[Persistencia de rutina y ejercicios asociados]
    H --> I[Respuesta JSON al frontend]
    I --> J[Visualización de la rutina generada]
```

## 4. Flujo de puntos y recuperación

```mermaid
flowchart TD
    A[Usuario completa una rutina] --> B[api/routines/complete.php]
    B --> C[Consulta grupos musculares de la rutina]
    C --> D[Revisión del historial de entrenamiento]
    D --> E{Se ha respetado la recuperación?}
    E -- Si --> F[Se mantienen los puntos base]
    E -- No --> G[Se aplican penalizaciones]
    F --> H[Actualizar puntos del usuario]
    G --> H
    H --> I[Registrar movimiento en points_log]
    I --> J[Registrar entrenamiento en muscle_training_log]
```

## 5. Modelo de datos principal

```mermaid
erDiagram
    USERS ||--o{ ROUTINES : creates
    USERS ||--o{ FAVORITES : saves
    USERS ||--o{ POINTS_LOG : accumulates
    USERS ||--o{ MUSCLE_TRAINING_LOG : records

    MUSCLE_GROUPS ||--o{ MUSCLE_SUBGROUPS : contains
    MUSCLE_GROUPS ||--o{ EXERCISES : classifies
    MUSCLE_SUBGROUPS ||--o{ EXERCISES : refines

    ROUTINES ||--o{ ROUTINE_EXERCISES : includes
    ROUTINES ||--o{ ROUTINE_MUSCLE_GROUPS : targets

    EXERCISES ||--o{ ROUTINE_EXERCISES : appears_in
    EXERCISES ||--o{ FAVORITES : bookmarked

    MUSCLE_GROUPS ||--o{ ROUTINE_MUSCLE_GROUPS : relates
    MUSCLE_GROUPS ||--o{ MUSCLE_TRAINING_LOG : trains
```

## 6. Tablas principales y finalidad

### `users`
Almacena credenciales, rol, tipo de suscripción, puntos y uso mensual.

### `muscle_groups`
Define los grupos musculares principales y sus tiempos recomendados de recuperación.

### `muscle_subgroups`
Permite una clasificación más fina para mejorar la variedad en la generación.

### `exercises`
Catálogo base de ejercicios con descripción técnica, equipamiento, objetivo, dificultad y vídeo.

### `routines`
Cabecera de cada rutina generada.

### `routine_exercises`
Relación entre una rutina y los ejercicios seleccionados, con series, repeticiones, descanso y orden.

### `routine_muscle_groups`
Guarda qué grupos musculares cubre cada rutina.

### `favorites`
Relación usuario-ejercicio para priorizar ejercicios preferidos.

### `points_log`
Historial de puntos ganados o gastados.

### `muscle_training_log`
Historial usado para calcular la recuperación muscular y aplicar penalizaciones.

## 7. Justificación técnica resumida

Las decisiones técnicas encajan con el alcance del proyecto porque:

- PHP y MySQL son tecnologías coherentes con un proyecto DAW de ciclo superior;
- la arquitectura es suficientemente completa sin sobredimensionar la solución;
- la separación en endpoints facilita mantenimiento y escalabilidad;
- la base de datos relacional encaja bien con el tipo de entidades y relaciones del problema;
- el frontend nativo permite demostrar dominio de HTML, CSS y JavaScript sin depender de frameworks.
