<?php
require_once __DIR__ . '/../config/database.php';
setApiHeaders();
requireMethod('GET');

$pdo = getDBConnection();
$muscleGroupId = isset($_GET['muscle_group_id']) ? (int)$_GET['muscle_group_id'] : null;
$equipment = normalizeNullableString($_GET['equipment'] ?? null);
$objective = normalizeNullableString($_GET['objective'] ?? null);
$search = normalizeNullableString($_GET['search'] ?? null);

if ($equipment !== null) {
    validateEnumValue($equipment, ['bodyweight', 'dumbbells', 'full_gym'], 'equipamiento');
}

if ($objective !== null) {
    validateEnumValue($objective, ['fat_loss', 'endurance', 'hypertrophy', 'strength'], 'objetivo');
}

$sql = '
    SELECT e.*, mg.name AS muscle_group_name, ms.name AS muscle_subgroup_name
    FROM exercises e
    LEFT JOIN muscle_groups mg ON e.muscle_group_id = mg.id
    LEFT JOIN muscle_subgroups ms ON e.muscle_subgroup_id = ms.id
    WHERE 1 = 1
';
$params = [];

if ($muscleGroupId) {
    $sql .= ' AND e.muscle_group_id = ?';
    $params[] = $muscleGroupId;
}

if ($equipment !== null) {
    $sql .= ' AND e.equipment_type = ?';
    $params[] = $equipment;
}

if ($objective !== null) {
    $sql .= ' AND e.objective = ?';
    $params[] = $objective;
}

if ($search !== null) {
    $sql .= ' AND (e.name LIKE ? OR e.description LIKE ?)';
    $searchTerm = '%' . $search . '%';
    $params[] = $searchTerm;
    $params[] = $searchTerm;
}

$sql .= ' ORDER BY mg.name, ms.name, e.name';

$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$exercises = $stmt->fetchAll();

$stmt = $pdo->query('SELECT id, name, icon, recovery_hours FROM muscle_groups ORDER BY name');
$muscleGroups = $stmt->fetchAll();

successResponse([
    'exercises' => $exercises,
    'muscle_groups' => $muscleGroups,
]);
