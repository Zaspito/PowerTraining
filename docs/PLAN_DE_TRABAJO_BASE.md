# Plan de trabajo base

> Documento orientativo para apoyar la memoria. La columna de ejecución real debe ajustarse con fechas, tiempos y desviaciones reales del proyecto.

| Fase | Tareas principales | Entregable asociado | Estimación inicial | Ejecución real |
|---|---|---|---:|---|
| 1. Análisis | Definición del problema, alcance, público objetivo y funcionalidades | Anteproyecto | 6 h | Completar con datos reales |
| 2. Diseño funcional | Requisitos, casos de uso, navegación y flujo de usuario | Documento de requisitos y bocetos | 8 h | Completar con datos reales |
| 3. Diseño de datos | Modelo relacional, tablas, relaciones y datos iniciales | `database/schema.sql` | 8 h | Completar con datos reales |
| 4. Backend | Autenticación, perfiles, rutinas, favoritos, puntos y administración | Endpoints en `api/` | 18 h | Completar con datos reales |
| 5. Frontend | Maquetación de vistas, lógica de interacción y consumo de API | `index.html`, `pages/`, `js/app.js` | 18 h | Completar con datos reales |
| 6. Integración | Pruebas cruzadas entre frontend, backend y base de datos | Versión funcional integrada | 8 h | Completar con datos reales |
| 7. Rediseño visual | Mejora integral de interfaz, coherencia visual y responsive | `css/styles.css`, recursos gráficos | 10 h | Completar con datos reales |
| 8. Pruebas y correcciones | Casos de prueba, ajustes de errores y revisión final | `docs/CASOS_DE_PRUEBA.md` | 8 h | Completar con datos reales |
| 9. Despliegue y documentación | README, despliegue, contingencia y soporte a memoria | `README.md`, `docs/` | 6 h | Completar con datos reales |

## Total estimado

**90 horas**

## Hitos recomendados para la memoria

1. Anteproyecto validado.
2. Modelo de datos cerrado.
3. Backend principal operativo.
4. Generador de rutinas funcionando.
5. CRUD de administración completado.
6. Rediseño visual aplicado.
7. Pruebas finales y documentación cerrada.

## Desviaciones típicas que se pueden comentar si ocurrieron realmente

- más tiempo del previsto en la depuración de rutas y despliegue;
- ampliación del modelo de datos para soportar subgrupos musculares;
- incremento del tiempo de frontend por rediseño completo de la interfaz;
- ajustes extra en la lógica de puntos y recuperación.
