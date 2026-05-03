<?php
require_once __DIR__ . '/../config/database.php';
setApiHeaders();
requireMethod('GET');

$user = requireAuth();
$pdo = getDBConnection();

$stmt = $pdo->prepare('
    SELECT r.*,
           GROUP_CONCAT(DISTINCT mg.name ORDER BY mg.id SEPARATOR ", ") AS muscle_groups
    FROM routines r
    LEFT JOIN routine_muscle_groups rmg ON r.id = rmg.routine_id
    LEFT JOIN muscle_groups mg ON rmg.muscle_group_id = mg.id
    WHERE r.user_id = ?
    GROUP BY r.id
    ORDER BY r.created_at DESC
    LIMIT 50
');
$stmt->execute([$user['id']]);
$routines = $stmt->fetchAll();

$history = [];
foreach ($routines as $routine) {
    $exerciseStmt = $pdo->prepare('
        SELECT re.exercise_id, re.sets_count, re.reps, re.rest_seconds, re.order_index,
               e.name, e.description, e.video_url, e.equipment_type, e.muscle_group_id, e.muscle_subgroup_id
        FROM routine_exercises re
        JOIN exercises e ON re.exercise_id = e.id
        WHERE re.routine_id = ?
        ORDER BY re.order_index
    ');
    $exerciseStmt->execute([$routine['id']]);
    $exercises = $exerciseStmt->fetchAll();

    $history[] = [
        'id' => (int)$routine['id'],
        'name' => $routine['name'],
        'objective' => $routine['objective'],
        'duration' => (int)$routine['duration_minutes'],
        'equipment' => $routine['equipment_type'],
        'muscle_groups' => $routine['muscle_groups'],
        'completed' => (bool)$routine['completed'],
        'completed_at' => $routine['completed_at'],
        'points_earned' => (int)$routine['points_earned'],
        'created_at' => $routine['created_at'],
        'exercises' => array_map(static function (array $exercise): array {
            return [
                'id' => (int)$exercise['exercise_id'],
                'name' => $exercise['name'],
                'description' => $exercise['description'],
                'video_url' => $exercise['video_url'],
                'equipment_type' => $exercise['equipment_type'],
                'muscle_group_id' => (int)$exercise['muscle_group_id'],
                'muscle_subgroup_id' => $exercise['muscle_subgroup_id'] !== null ? (int)$exercise['muscle_subgroup_id'] : null,
                'sets' => (int)$exercise['sets_count'],
                'reps' => $exercise['reps'],
                'rest_seconds' => (int)$exercise['rest_seconds'],
                'order_index' => (int)$exercise['order_index'],
            ];
        }, $exercises),
    ];
}

successResponse(['routines' => $history]);
