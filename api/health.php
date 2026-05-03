<?php
require_once __DIR__ . '/config/database.php';
setApiHeaders();
requireMethod('GET');

$pdo = getDBConnection();

$exerciseCount = (int)$pdo->query('SELECT COUNT(*) FROM exercises')->fetchColumn();
$muscleGroupCount = (int)$pdo->query('SELECT COUNT(*) FROM muscle_groups')->fetchColumn();
$userCount = (int)$pdo->query('SELECT COUNT(*) FROM users')->fetchColumn();

successResponse([
    'status' => 'ok',
    'application' => 'GymRoutine App',
    'database' => 'connected',
    'exercise_count' => $exerciseCount,
    'muscle_group_count' => $muscleGroupCount,
    'user_count' => $userCount,
    'timestamp' => date(DATE_ATOM),
]);
