<?php
require_once __DIR__ . '/../config/database.php';
setApiHeaders();
requireMethod('POST');

$user = requireAuth();
$data = getJsonBody();
$exerciseId = isset($data['exercise_id']) ? (int)$data['exercise_id'] : 0;

if ($exerciseId <= 0) {
    errorResponse('Debes indicar un ejercicio válido.');
}

$pdo = getDBConnection();
$stmt = $pdo->prepare('SELECT id, name FROM exercises WHERE id = ?');
$stmt->execute([$exerciseId]);
$exercise = $stmt->fetch();

if (!$exercise) {
    errorResponse('El ejercicio indicado no existe.', 404);
}

$stmt = $pdo->prepare('SELECT id FROM favorites WHERE user_id = ? AND exercise_id = ?');
$stmt->execute([$user['id'], $exerciseId]);
$existingFavorite = $stmt->fetch();

if ($existingFavorite) {
    $stmt = $pdo->prepare('DELETE FROM favorites WHERE user_id = ? AND exercise_id = ?');
    $stmt->execute([$user['id'], $exerciseId]);

    successResponse([
        'success' => true,
        'favorited' => false,
        'message' => 'Ejercicio eliminado de favoritos.',
    ]);
}

$stmt = $pdo->prepare('INSERT INTO favorites (user_id, exercise_id) VALUES (?, ?)');
$stmt->execute([$user['id'], $exerciseId]);

successResponse([
    'success' => true,
    'favorited' => true,
    'message' => 'Ejercicio añadido a favoritos.',
]);
