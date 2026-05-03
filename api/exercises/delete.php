<?php
require_once __DIR__ . '/../config/database.php';
setApiHeaders();
requireMethod('POST');

requireAdmin();
$data = getJsonBody();
$exerciseId = isset($data['id']) ? (int)$data['id'] : 0;

if ($exerciseId <= 0) {
    errorResponse('El identificador del ejercicio es obligatorio.');
}

$pdo = getDBConnection();
$stmt = $pdo->prepare('SELECT name FROM exercises WHERE id = ?');
$stmt->execute([$exerciseId]);
$exercise = $stmt->fetch();

if (!$exercise) {
    errorResponse('El ejercicio indicado no existe.', 404);
}

$stmt = $pdo->prepare('SELECT COUNT(*) FROM routine_exercises WHERE exercise_id = ?');
$stmt->execute([$exerciseId]);
$usageCount = (int)$stmt->fetchColumn();

if ($usageCount > 0) {
    errorResponse('No se puede eliminar un ejercicio que ya forma parte del historial de rutinas. Edita sus datos en lugar de borrarlo.', 409);
}

$stmt = $pdo->prepare('DELETE FROM exercises WHERE id = ?');
$stmt->execute([$exerciseId]);

successResponse([
    'success' => true,
    'message' => 'Ejercicio eliminado correctamente.',
]);
