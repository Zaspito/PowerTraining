<?php
require_once __DIR__ . '/../config/database.php';
setApiHeaders();
requireMethod('POST');

requireAdmin();
$data = getJsonBody();

$name = normalizeNullableString($data['name'] ?? null);
$description = normalizeNullableString($data['description'] ?? null);
$muscleGroupId = isset($data['muscle_group_id']) ? (int)$data['muscle_group_id'] : 0;
$muscleSubgroupId = isset($data['muscle_subgroup_id']) && $data['muscle_subgroup_id'] !== null ? (int)$data['muscle_subgroup_id'] : null;
$equipmentType = validateEnumValue($data['equipment_type'] ?? 'full_gym', ['bodyweight', 'dumbbells', 'full_gym'], 'equipamiento');
$objective = validateEnumValue($data['objective'] ?? 'hypertrophy', ['fat_loss', 'endurance', 'hypertrophy', 'strength'], 'objetivo');
$difficulty = validateEnumValue($data['difficulty'] ?? 'intermediate', ['beginner', 'intermediate', 'advanced'], 'dificultad');
$durationMinutes = isset($data['duration_minutes']) ? (int)$data['duration_minutes'] : 3;
$videoUrl = normalizeNullableString($data['video_url'] ?? null);
$imageUrl = normalizeNullableString($data['image_url'] ?? null);

if ($name === null) {
    errorResponse('El nombre del ejercicio es obligatorio.');
}

if ($muscleGroupId <= 0) {
    errorResponse('Debes indicar un grupo muscular válido.');
}

if (!in_array($muscleGroupId, fetchExistingMuscleGroupIds([$muscleGroupId]), true)) {
    errorResponse('El grupo muscular seleccionado no existe.');
}

if (!subgroupBelongsToMuscleGroup($muscleSubgroupId, $muscleGroupId)) {
    errorResponse('El subgrupo muscular no pertenece al grupo seleccionado.');
}

if ($durationMinutes < 1 || $durationMinutes > 10) {
    errorResponse('La duración estimada del ejercicio debe estar entre 1 y 10 minutos.');
}

if ($videoUrl !== null && !filter_var($videoUrl, FILTER_VALIDATE_URL)) {
    errorResponse('La URL del vídeo no es válida.');
}

if ($imageUrl !== null && !filter_var($imageUrl, FILTER_VALIDATE_URL)) {
    errorResponse('La URL de la imagen no es válida.');
}

$pdo = getDBConnection();
$stmt = $pdo->prepare('INSERT INTO exercises (name, description, muscle_group_id, muscle_subgroup_id, equipment_type, objective, difficulty, duration_minutes, video_url, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
$stmt->execute([
    $name,
    $description,
    $muscleGroupId,
    $muscleSubgroupId,
    $equipmentType,
    $objective,
    $difficulty,
    $durationMinutes,
    $videoUrl,
    $imageUrl,
]);

successResponse([
    'success' => true,
    'id' => (int)$pdo->lastInsertId(),
    'message' => 'Ejercicio creado correctamente.',
], 201);
