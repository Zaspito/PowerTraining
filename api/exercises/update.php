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
$stmt = $pdo->prepare('SELECT * FROM exercises WHERE id = ?');
$stmt->execute([$exerciseId]);
$currentExercise = $stmt->fetch();

if (!$currentExercise) {
    errorResponse('El ejercicio indicado no existe.', 404);
}

$name = array_key_exists('name', $data) ? normalizeNullableString($data['name']) : $currentExercise['name'];
$description = array_key_exists('description', $data) ? normalizeNullableString($data['description']) : $currentExercise['description'];
$muscleGroupId = array_key_exists('muscle_group_id', $data) ? (int)$data['muscle_group_id'] : (int)$currentExercise['muscle_group_id'];
$muscleSubgroupId = array_key_exists('muscle_subgroup_id', $data) ? ($data['muscle_subgroup_id'] !== null ? (int)$data['muscle_subgroup_id'] : null) : ($currentExercise['muscle_subgroup_id'] !== null ? (int)$currentExercise['muscle_subgroup_id'] : null);
$equipmentType = array_key_exists('equipment_type', $data) ? validateEnumValue($data['equipment_type'], ['bodyweight', 'dumbbells', 'full_gym'], 'equipamiento') : $currentExercise['equipment_type'];
$objective = array_key_exists('objective', $data) ? validateEnumValue($data['objective'], ['fat_loss', 'endurance', 'hypertrophy', 'strength'], 'objetivo') : $currentExercise['objective'];
$difficulty = array_key_exists('difficulty', $data) ? validateEnumValue($data['difficulty'], ['beginner', 'intermediate', 'advanced'], 'dificultad') : $currentExercise['difficulty'];
$durationMinutes = array_key_exists('duration_minutes', $data) ? (int)$data['duration_minutes'] : (int)$currentExercise['duration_minutes'];
$videoUrl = array_key_exists('video_url', $data) ? normalizeNullableString($data['video_url']) : $currentExercise['video_url'];
$imageUrl = array_key_exists('image_url', $data) ? normalizeNullableString($data['image_url']) : $currentExercise['image_url'];

if ($name === null) {
    errorResponse('El nombre del ejercicio es obligatorio.');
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

$stmt = $pdo->prepare('UPDATE exercises SET name = ?, description = ?, muscle_group_id = ?, muscle_subgroup_id = ?, equipment_type = ?, objective = ?, difficulty = ?, duration_minutes = ?, video_url = ?, image_url = ? WHERE id = ?');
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
    $exerciseId,
]);

successResponse([
    'success' => true,
    'message' => 'Ejercicio actualizado correctamente.',
]);
