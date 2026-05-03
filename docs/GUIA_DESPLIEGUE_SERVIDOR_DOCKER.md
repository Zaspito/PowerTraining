# Guía de despliegue en servidor y Docker

Esta guía explica cómo poner en marcha PowerTraining/GymRoutine en dos escenarios: un servidor web tradicional con Apache, PHP y MySQL/MariaDB, y un entorno Docker reproducible.

---

## 1. Despliegue en servidor Apache/PHP

### 1.1. Requisitos del servidor

- Apache 2.4 o superior.
- PHP 8.0 o superior.
- Extensión `pdo_mysql` habilitada.
- MySQL 8.0 o MariaDB compatible.
- Acceso al directorio público del servidor, normalmente `public_html`, `htdocs` o `/var/www/html`.
- Acceso a phpMyAdmin o consola MySQL.

### 1.2. Subida de archivos

1. Subir todo el contenido del proyecto al directorio público del servidor.
2. Mantener la estructura de carpetas original:
   - `api/`
   - `assets/`
   - `css/`
   - `database/`
   - `js/`
   - `pages/`
   - `index.html`
3. Comprobar que el servidor puede leer los archivos estáticos y ejecutar PHP.

### 1.3. Creación de la base de datos

1. Crear una base de datos llamada `gym_routine_db`.
2. Importar el archivo `database/schema.sql`.
3. Comprobar que se han creado las tablas principales: `users`, `exercises`, `routines`, `favorites`, `points_log` y tablas relacionadas.

### 1.4. Variables de conexión

El archivo `api/config/database.php` permite usar variables de entorno. En servidor se recomienda configurar:

```text
GYM_DB_HOST=localhost
GYM_DB_NAME=gym_routine_db
GYM_DB_USER=usuario_servidor
GYM_DB_PASS=contraseña_segura
GYM_DB_CHARSET=utf8mb4
```

Si el hosting no permite variables de entorno, se pueden ajustar los valores por defecto del propio archivo `api/config/database.php`.

### 1.5. Comprobaciones finales

1. Abrir la ruta pública del proyecto en el navegador.
2. Probar registro de usuario.
3. Probar inicio de sesión.
4. Generar una rutina.
5. Completar la rutina y comprobar puntos e histórico.
6. Acceder con usuario administrador si se desea validar el panel de ejercicios.

---

## 2. Despliegue con Docker

El proyecto incluye `Dockerfile` y `docker-compose.yml` para levantar una pila completa con PHP/Apache, MySQL y phpMyAdmin.

### 2.1. Requisitos

- Docker instalado.
- Docker Compose disponible.
- Puerto `8080` libre para la aplicación.
- Puerto `8081` libre para phpMyAdmin.
- Puerto `3307` libre si se desea acceder a MySQL desde el equipo anfitrión.

### 2.2. Arranque del proyecto

Desde la raíz del proyecto:

```bash
docker compose up -d --build
```

Servicios creados:

- `web`: servidor Apache con PHP 8.2.
- `db`: base de datos MySQL.
- `phpmyadmin`: panel para revisar la base de datos.

### 2.3. Acceso en navegador

Aplicación:

```text
http://localhost:8080
```

phpMyAdmin:

```text
http://localhost:8081
```

Credenciales de phpMyAdmin:

```text
Servidor: db
Usuario: gym
Contraseña: gym_password
```

### 2.4. Variables configuradas en Docker

El contenedor web utiliza estas variables:

```text
GYM_DB_HOST=db
GYM_DB_NAME=gym_routine_db
GYM_DB_USER=gym
GYM_DB_PASS=gym_password
GYM_DB_CHARSET=utf8mb4
```

### 2.5. Parada del entorno

Para detener los contenedores:

```bash
docker compose down
```

Para detener y borrar también los datos persistentes de MySQL:

```bash
docker compose down -v
```

---

## 3. Recomendaciones de rendimiento

- Mantener la hoja de estilos y los scripts en archivos separados para aprovechar caché del navegador.
- Servir la web con compresión Gzip o Brotli si el servidor lo permite.
- Evitar subir imágenes pesadas sin optimizar.
- Activar caché de archivos estáticos en producción.
- Mantener `display=swap` en la carga de fuentes externas para evitar bloqueo visual.
- Revisar la consola del navegador y los logs de Apache/PHP ante cualquier error.

---

## 4. Lista rápida de validación

- La landing carga correctamente.
- El logotipo aparece en navegación y favicon.
- La fuente se carga o cae en una fuente del sistema sin romper la interfaz.
- El registro crea usuarios en base de datos.
- El login abre sesión.
- La generación devuelve una rutina.
- La finalización de rutina actualiza histórico y puntos.
- El panel de administración funciona con usuario administrador.
