# GymRoutine App

**Autores:** Ángel Muñiz Pedraza y Jose Braulio Palomo Vázquez  
**Tipo de proyecto:** Aplicación web completa para la generación dinámica de rutinas de entrenamiento.

GymRoutine es una aplicación web orientada a usuarios de gimnasio que necesitan planificar sesiones de forma rápida, equilibrada y personalizada. El sistema genera rutinas a partir de los grupos musculares seleccionados, el tiempo disponible, el equipamiento y el objetivo de la sesión.

## Funcionalidades principales

- Registro, inicio de sesión y gestión de perfil.
- Generación de rutinas con selección de grupos musculares.
- Configuración de duración de la sesión: 30, 45 o 60 minutos.
- Filtro por equipamiento disponible: peso corporal, mancuernas o gimnasio completo.
- Adaptación al objetivo de entrenamiento: hipertrofia, resistencia o pérdida de grasa.
- Sistema freemium con control de uso mensual.
- Sistema de puntos con canje de rutinas adicionales.
- Penalización de puntos si no se respetan los tiempos de recuperación muscular.
- Historial de rutinas completadas.
- Gestión de ejercicios favoritos.
- Vídeos demostrativos por ejercicio.
- Panel de administración para alta, edición y baja de ejercicios.
- Interfaz responsive optimizada para móvil y escritorio.

## Stack tecnológico

### Frontend
- HTML5
- CSS3
- JavaScript nativo

### Backend
- PHP 8+
- API HTTP con respuestas JSON

### Base de datos
- MySQL 8+ o MariaDB compatible

## Estructura del proyecto

```text
GymRoutine_App_Final/
├── api/                  # Endpoints PHP
├── assets/               # Recursos gráficos
├── css/                  # Hoja de estilos principal
├── database/             # Esquema y datos iniciales
├── docs/                 # Documentación técnica de apoyo
├── js/                   # Lógica compartida del frontend
├── pages/                # Vistas de la aplicación
├── index.html            # Landing pública
└── README.md
```

## Requisitos mínimos

- Apache 2.4 o equivalente.
- PHP 8.0 o superior con extensión `pdo_mysql` habilitada.
- MySQL 8.0 o MariaDB 10.4 o superior.
- Navegador moderno con soporte para `fetch`, `ES6` y CSS Grid/Flex.

## Instalación local paso a paso

1. Instalar XAMPP, Laragon o cualquier entorno equivalente con Apache, PHP y MySQL.
2. Copiar la carpeta del proyecto dentro del directorio público del servidor web. En XAMPP, por ejemplo:
   - `C:\xampp\htdocs\GymRoutine_App_Final`
3. Iniciar Apache y MySQL.
4. Abrir phpMyAdmin.
5. Importar el archivo `database/schema.sql`.
6. Revisar la configuración de la conexión en `api/config/database.php`.
7. Abrir en el navegador:
   - `http://localhost/GymRoutine_App_Final/index.html`

## Configuración de base de datos

El archivo `api/config/database.php` permite trabajar con valores por defecto o con variables de entorno.

Valores por defecto:
- Base de datos: `gym_routine_db`
- Usuario: `root`
- Contraseña: `root`
- Host: `localhost`

Si el entorno local usa una contraseña distinta o vacía, se puede:
- editar los valores por defecto del archivo, o
- definir variables de entorno `GYM_DB_HOST`, `GYM_DB_NAME`, `GYM_DB_USER`, `GYM_DB_PASS` y `GYM_DB_CHARSET`.

## Usuario de prueba

El script SQL crea un usuario administrador para pruebas iniciales:

- **Email:** `admin@gymroutine.com`
- **Contraseña:** `admin123`

Con esta cuenta se puede acceder al panel de administración y gestionar el catálogo de ejercicios.

## Flujo principal de uso

1. El usuario se registra o inicia sesión.
2. Selecciona grupos musculares, duración, equipamiento y objetivo.
3. El sistema genera una rutina equilibrada y la guarda en base de datos.
4. El usuario puede consultar vídeos, marcar ejercicios como favoritos y completar la rutina.
5. Al completar la rutina se calculan los puntos y se registran posibles penalizaciones por recuperación insuficiente.

## Consideraciones de diseño técnico

- La navegación y las llamadas a la API son compatibles con despliegue en subcarpetas del servidor.
- La lógica de generación prioriza ejercicios acordes al objetivo y a la duración.
- Los favoritos tienen mayor peso en futuras rutinas.
- Se reduce la repetición excesiva de ejercicios recientes.
- El panel de administración consume el catálogo real de grupos musculares y subgrupos desde backend.


## Despliegue en servidor y Docker

Se ha añadido una guía específica en Markdown para desplegar el proyecto tanto en un servidor Apache/PHP como en Docker:

- `docs/GUIA_DESPLIEGUE_SERVIDOR_DOCKER.md`

También se incluyen archivos de apoyo para Docker:

- `Dockerfile`
- `docker-compose.yml`
- `.dockerignore`

### Ejecución rápida con Docker

```bash
docker compose up -d --build
```

Después, abrir en el navegador:

```text
http://localhost:8080
```

phpMyAdmin queda disponible en:

```text
http://localhost:8081
```

Credenciales configuradas en `docker-compose.yml`:

```text
Base de datos: gym_routine_db
Usuario: gym
Contraseña: gym_password
Host interno: db
```

Para detener el entorno:

```bash
docker compose down
```

## Documentación adicional incluida

En la carpeta `docs/` se incluyen materiales de apoyo para la memoria técnica y la defensa:

- `ALINEACION_ANTEPROYECTO_Y_RUBRICA.md`
- `ARQUITECTURA_Y_MODELO_DATOS.md`
- `RESUMEN_Y_OBJETIVOS_BASE.md`
- `PLAN_DE_TRABAJO_BASE.md`
- `DESPLIEGUE_Y_CONTINGENCIA.md`
- `CASOS_DE_PRUEBA.md`
- `GUION_DEFENSA_BASE.md`
- `GUIA_DESPLIEGUE_SERVIDOR_DOCKER.md`

## Comprobaciones recomendadas tras la instalación

- Registrar un usuario nuevo.
- Iniciar sesión con un usuario estándar.
- Generar una rutina para dos o más grupos musculares.
- Marcar una rutina como completada y verificar la suma de puntos.
- Marcar y desmarcar favoritos.
- Acceder con el usuario administrador y crear, editar y eliminar ejercicios.

## Posibles ampliaciones

- Integración de estadísticas avanzadas por usuario.
- Generación de planes semanales.
- Exportación de rutinas en PDF.
- Sistema de notificaciones o recordatorios.
- Mayor personalización por nivel, restricciones o historial de lesiones.

## Versión profesional incluida

Se ha añadido una versión visualmente más profesional manteniendo la lógica existente de la aplicación. La landing ha sido rediseñada y todas las páginas cargan `css/pro-theme.css` como capa visual moderna sobre `css/styles.css`. Consulta `docs/CAMBIOS_PROFESIONALES_2026.md` para ver el resumen de cambios.



## Versión Luxury 3D

La versión actual añade una capa visual más sobria y premium, un hero con modelo 3D procedural mediante Three.js, una sección de contacto rediseñada, tarjetas nuevas para rutinas recientes y elimina llamadas públicas al panel Admin. Ver `docs/CAMBIOS_LUXURY_3D.md`.
