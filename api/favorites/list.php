<?php
require_once __DIR__ . '/../config/database.php';
setApiHeaders();
requireMethod('GET');

$user = requireAuth();
$pdo = getDBConnection();

$stmt = $pdo->prepare('
    SELECT e.*, mg.name AS muscle_group_name, ms.name AS muscle_subgroup_name, f.created_at AS favorited_at
    FROM favorites f
    JOIN exercises e ON f.exercise_id = e.id
    LEFT JOIN muscle_groups mg ON e.muscle_group_id = mg.id
    LEFT JOIN muscle_subgroups ms ON e.muscle_subgroup_id = ms.id
    WHERE f.user_id = ?
    ORDER BY mg.name, ms.name, e.name
');
$stmt->execute([$user['id']]);
$favorites = $stmt->fetchAll();

successResponse(['favorites' => $favorites]);
