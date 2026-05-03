<?php
require_once __DIR__ . '/../config/database.php';
setApiHeaders();
requireMethod('GET');

$pdo = getDBConnection();

$muscleGroupsStmt = $pdo->query('SELECT id, name, icon, recovery_hours FROM muscle_groups ORDER BY id');
$muscleGroups = $muscleGroupsStmt->fetchAll();

$subgroupsStmt = $pdo->query('SELECT id, muscle_group_id, name FROM muscle_subgroups ORDER BY muscle_group_id, name');
$subgroups = $subgroupsStmt->fetchAll();

$subgroupsByGroup = [];
foreach ($subgroups as $subgroup) {
    $groupId = (int)$subgroup['muscle_group_id'];
    if (!isset($subgroupsByGroup[$groupId])) {
        $subgroupsByGroup[$groupId] = [];
    }

    $subgroupsByGroup[$groupId][] = [
        'id' => (int)$subgroup['id'],
        'name' => $subgroup['name'],
    ];
}

foreach ($muscleGroups as &$group) {
    $group['id'] = (int)$group['id'];
    $group['recovery_hours'] = (int)$group['recovery_hours'];
    $group['subgroups'] = $subgroupsByGroup[$group['id']] ?? [];
}
unset($group);

successResponse([
    'muscle_groups' => $muscleGroups,
    'equipment_options' => [
        ['value' => 'bodyweight', 'label' => 'Peso corporal'],
        ['value' => 'dumbbells', 'label' => 'Mancuernas'],
        ['value' => 'full_gym', 'label' => 'Gimnasio completo'],
    ],
    'objective_options' => [
        ['value' => 'fat_loss', 'label' => 'Pérdida de grasa'],
        ['value' => 'endurance', 'label' => 'Resistencia'],
        ['value' => 'hypertrophy', 'label' => 'Hipertrofia'],
        ['value' => 'strength', 'label' => 'Ganancia de fuerza'],
    ],
    'difficulty_options' => [
        ['value' => 'beginner', 'label' => 'Principiante'],
        ['value' => 'intermediate', 'label' => 'Intermedio'],
        ['value' => 'advanced', 'label' => 'Avanzado'],
    ],
]);
