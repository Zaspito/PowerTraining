# Despliegue, instalación y contingencia

## 1. Objetivo

Este documento describe cómo instalar, verificar y mantener GymRoutine en un entorno local o académico basado en Apache, PHP y MySQL.

## 2. Requisitos previos

### Software
- Apache 2.4 o equivalente.
- PHP 8.0 o superior.
- MySQL 8.0 o MariaDB compatible.
- phpMyAdmin o cualquier cliente SQL.

### Extensiones PHP recomendadas
- `pdo`
- `pdo_mysql`
- `json`
- `session`

## 3. Estructura necesaria en el servidor

El proyecto debe ubicarse dentro del directorio público del servidor web.

Ejemplo en XAMPP:

```text
C:\xampp\htdocs\GymRoutine_App_Final
```

## 4. Procedimiento de instalación

### Paso 1. Copia del proyecto
Copiar la carpeta completa del proyecto dentro de `htdocs` o del directorio equivalente.

### Paso 2. Arranque de servicios
Iniciar los servicios:

- Apache
- MySQL

### Paso 3. Creación de la base de datos
Importar el archivo:

```text
database/schema.sql
```

Este script:

- crea la base de datos `gym_routine_db`;
- genera todas las tablas;
- inserta grupos musculares, subgrupos, ejercicios y un usuario administrador de prueba.

### Paso 4. Revisión de la conexión
Comprobar el archivo:

```text
api/config/database.php
```

Parámetros por defecto:

- host: `localhost`
- base de datos: `gym_routine_db`
- usuario: `root`
- contraseña: `root`

Si el entorno usa otra contraseña, ajustar el archivo o definir variables de entorno.

### Paso 5. Acceso a la aplicación
Abrir la URL:

```text
http://localhost/GymRoutine_App_Final/index.html
```

## 5. Verificación tras el despliegue

## Comprobación visual básica
- La landing carga correctamente.
- Los estilos CSS se aplican.
- La navegación funciona.

## Comprobación técnica mínima
Abrir en el navegador o con una herramienta HTTP:

```text
http://localhost/GymRoutine_App_Final/api/health.php
```

La respuesta debe indicar:

- estado `ok`;
- conexión correcta con base de datos;
- número de ejercicios y grupos musculares disponibles.

## Comprobación funcional
- Registrar un usuario nuevo.
- Iniciar sesión.
- Generar una rutina.
- Marcarla como completada.
- Verificar puntos.
- Marcar un ejercicio como favorito.
- Acceder con el usuario admin y probar el CRUD de ejercicios.

## 6. Usuario administrador de prueba

```text
Email: admin@gymroutine.com
Contraseña: admin123
```

## 7. Dependencias y configuraciones necesarias

### Dependencias del sistema
- servidor web con PHP;
- motor MySQL/MariaDB;
- base de datos importada correctamente.

### Configuración del proyecto
- la aplicación no depende de APIs externas;
- los recursos se resuelven por rutas relativas y son compatibles con despliegue en subcarpetas;
- la sesión PHP debe estar habilitada.

## 8. Mantenimiento básico

### Catálogo de ejercicios
El administrador puede:

- crear ejercicios;
- editar ejercicios existentes;
- eliminar ejercicios obsoletos;
- asociar grupo muscular, subgrupo, objetivo, dificultad, equipamiento y vídeo.

### Revisión de datos
Se recomienda comprobar periódicamente:

- enlaces de vídeo;
- calidad de descripciones;
- coherencia entre grupo muscular y subgrupo;
- equilibrio del catálogo entre objetivos y equipamientos.

## 9. Copias de seguridad

### Respaldo de la base de datos
Se recomienda exportar periódicamente `gym_routine_db` desde phpMyAdmin o con `mysqldump`.

Ejemplo orientativo:

```bash
mysqldump -u root -p gym_routine_db > backup_gym_routine_db.sql
```

### Respaldo del código
Mantener una copia de la carpeta completa del proyecto:

```text
GymRoutine_App_Final/
```

Elementos críticos a respaldar:

- `api/`
- `pages/`
- `css/`
- `js/`
- `database/schema.sql`
- `assets/`

## 10. Plan de contingencia

### Caso 1. La web carga pero no genera rutinas
Posibles causas:

- la base de datos no se importó correctamente;
- credenciales incorrectas en `database.php`;
- Apache o MySQL no están en ejecución.

Acciones:

1. revisar servicios activos;
2. abrir `api/health.php`;
3. comprobar la conexión con la base de datos;
4. volver a importar `schema.sql` si fuese necesario.

### Caso 2. Error al iniciar sesión o registrar usuarios
Posibles causas:

- sesiones PHP deshabilitadas;
- problemas de conexión con MySQL;
- estructura de tablas incompleta.

Acciones:

1. verificar que PHP puede iniciar sesión correctamente;
2. revisar `users` en la base de datos;
3. confirmar la importación completa del esquema.

### Caso 3. El panel de administración no muestra subgrupos
Posibles causas:

- importación parcial de `muscle_subgroups`;
- fallo en el endpoint `api/catalog/options.php`.

Acciones:

1. comprobar el contenido de la tabla `muscle_subgroups`;
2. abrir el endpoint de catálogo y revisar su respuesta JSON.

### Caso 4. La interfaz aparece sin estilos
Posibles causas:

- rutas incorrectas;
- despliegue incompleto;
- caché del navegador.

Acciones:

1. confirmar la presencia de `css/styles.css`;
2. revisar la ruta del proyecto en el navegador;
3. limpiar caché y recargar.

## 11. Criterios de reproducibilidad

La solución puede considerarse reproducible si, partiendo de una copia limpia del proyecto y del archivo `schema.sql`, otro usuario puede:

- levantar Apache y MySQL;
- importar la base de datos;
- acceder a la web;
- registrar un usuario;
- generar y completar una rutina;
- usar el panel de administración.

## 12. Posibles mejoras de despliegue

- contenedor Docker para PHP y MySQL;
- script automático de instalación;
- variables de entorno centralizadas;
- exportación e importación automatizadas de copias de seguridad;
- registro de errores en archivo o panel de administración.
