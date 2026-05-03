# Casos de prueba funcionales

## Objetivo

Disponer de una batería básica de comprobaciones manuales para demostrar que la aplicación cumple los objetivos funcionales principales.

## Convenciones

- **Resultado esperado:** comportamiento correcto del sistema.
- **Resultado obtenido:** dejar este campo para completar durante las pruebas reales si se usa en la memoria.

---

## CP-01 Registro de usuario

**Precondición:** la aplicación está desplegada y la base de datos accesible.  
**Pasos:**
1. Acceder a `pages/register.html`.
2. Introducir nombre de usuario, email y contraseña válidos.
3. Enviar el formulario.

**Resultado esperado:**
- se crea el usuario;
- se inicia sesión automáticamente o se redirige al panel principal;
- aparece mensaje de confirmación.

---

## CP-02 Inicio de sesión

**Precondición:** existe un usuario registrado.  
**Pasos:**
1. Acceder a `pages/login.html`.
2. Introducir credenciales válidas.
3. Enviar el formulario.

**Resultado esperado:**
- acceso correcto al dashboard;
- la navegación muestra opciones privadas;
- la sesión queda activa.

---

## CP-03 Generación de rutina con un grupo muscular

**Precondición:** usuario autenticado.  
**Pasos:**
1. Ir al generador.
2. Seleccionar un grupo muscular.
3. Elegir duración, equipamiento y objetivo.
4. Pulsar en generar.

**Resultado esperado:**
- se crea una rutina válida;
- aparecen ejercicios con series, repeticiones y descanso;
- la rutina queda guardada en base de datos.

---

## CP-04 Generación de rutina con varios grupos musculares

**Precondición:** usuario autenticado.  
**Pasos:**
1. Seleccionar dos o más grupos musculares.
2. Generar la rutina.

**Resultado esperado:**
- la rutina incluye ejercicios de distintos grupos seleccionados;
- la composición es equilibrada;
- el nombre de la rutina refleja la combinación elegida.

---

## CP-05 Restricción por equipamiento

**Precondición:** usuario autenticado.  
**Pasos:**
1. Elegir `peso corporal`.
2. Generar una rutina.

**Resultado esperado:**
- los ejercicios resultantes son compatibles con peso corporal.

Repetir con:
- `mancuernas`;
- `gimnasio completo`.

---

## CP-06 Adaptación al objetivo

**Precondición:** usuario autenticado.  
**Pasos:**
1. Generar una rutina con objetivo `hipertrofia`.
2. Generar otra con `resistencia`.
3. Generar otra con `pérdida de grasa`.

**Resultado esperado:**
- cambian las pautas de series, repeticiones y descanso según el objetivo.

---

## CP-07 Límite del plan gratuito

**Precondición:** usuario con plan gratuito y sin rutinas extra disponibles.  
**Pasos:**
1. Generar rutinas hasta alcanzar el límite mensual.
2. Intentar generar una adicional.

**Resultado esperado:**
- el sistema bloquea la generación extra;
- aparece un mensaje claro indicando el límite alcanzado.

---

## CP-08 Canje de puntos

**Precondición:** usuario con al menos 200 puntos y plan gratuito.  
**Pasos:**
1. Acceder al perfil o dashboard.
2. Pulsar en canjear puntos.

**Resultado esperado:**
- se descuentan 200 puntos;
- aumenta el número de rutinas adicionales disponibles;
- se registra la operación en el historial de puntos.

---

## CP-09 Completar rutina con recuperación correcta

**Precondición:** rutina pendiente y sin entrenamientos recientes conflictivos.  
**Pasos:**
1. Abrir una rutina.
2. Marcarla como completada.

**Resultado esperado:**
- la rutina queda marcada como completada;
- se asignan los puntos base;
- se actualiza el historial de entrenamiento.

---

## CP-10 Completar rutina con penalización por recuperación

**Precondición:** existe un entrenamiento reciente del mismo grupo muscular dentro de la ventana de recuperación.  
**Pasos:**
1. Generar y completar una rutina del mismo grupo en un intervalo corto.

**Resultado esperado:**
- la rutina se completa;
- los puntos finales son inferiores a los puntos base o quedan reducidos a cero;
- el sistema informa de la penalización aplicada.

---

## CP-11 Gestión de favoritos

**Precondición:** usuario autenticado.  
**Pasos:**
1. Abrir una rutina.
2. Marcar un ejercicio como favorito.
3. Acceder a la página de favoritos.
4. Eliminar el ejercicio de favoritos.

**Resultado esperado:**
- el ejercicio aparece en favoritos tras marcarlo;
- desaparece al eliminarlo;
- el cambio se guarda en base de datos.

---

## CP-12 Consulta de historial

**Precondición:** usuario con rutinas generadas.  
**Pasos:**
1. Acceder al dashboard.
2. Revisar la lista de rutinas recientes.

**Resultado esperado:**
- se muestran rutinas generadas previamente;
- se ve su estado y fecha;
- el usuario puede reabrir el detalle.

---

## CP-13 Acceso al panel de administración

**Precondición:** iniciar sesión con el usuario administrador.  
**Pasos:**
1. Acceder a la opción `Admin`.

**Resultado esperado:**
- el panel carga correctamente;
- un usuario no administrador no puede acceder.

---

## CP-14 Alta de ejercicio

**Precondición:** usuario administrador autenticado.  
**Pasos:**
1. Abrir el modal de nuevo ejercicio.
2. Completar los campos requeridos.
3. Guardar.

**Resultado esperado:**
- el nuevo ejercicio aparece en la tabla;
- queda disponible para futuras rutinas.

---

## CP-15 Edición y eliminación de ejercicio

**Precondición:** usuario administrador autenticado y existencia de un ejercicio objetivo.  
**Pasos:**
1. Editar un ejercicio.
2. Guardar cambios.
3. Eliminar un ejercicio.

**Resultado esperado:**
- los cambios se reflejan en la tabla;
- el ejercicio eliminado deja de aparecer.

---

## CP-16 Endpoint de salud

**Precondición:** servidor y base de datos activos.  
**Pasos:**
1. Abrir `api/health.php`.

**Resultado esperado:**
- la respuesta JSON indica `status: ok`;
- la conexión a base de datos figura como correcta.

---

## Resumen sugerido para la memoria

Se puede documentar la validación final agrupando las pruebas por bloques:

- autenticación y sesión;
- generación de rutinas;
- puntos y recuperación;
- favoritos e historial;
- administración;
- despliegue.
