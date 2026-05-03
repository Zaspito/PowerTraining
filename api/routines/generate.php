<?php
require_once __DIR__ . '/../config/database.php';
setApiHeaders();
requireMethod('POST');

function getAllowedEquipmentTypes(string $equipment): array
{
    if ($equipment === 'bodyweight') {
        return ['bodyweight'];
    }

    if ($equipment === 'dumbbells') {
        return ['bodyweight', 'dumbbells'];
    }

    return ['bodyweight', 'dumbbells', 'full_gym'];
}

function getObjectivePriority(string $selectedObjective, string $exerciseObjective): int
{
    $scores = [
        'fat_loss' => ['fat_loss' => 35, 'endurance' => 18, 'hypertrophy' => 0, 'strength' => 0],
        'endurance' => ['endurance' => 35, 'fat_loss' => 15, 'hypertrophy' => 0, 'strength' => 0],
        'hypertrophy' => ['hypertrophy' => 35, 'endurance' => 5, 'fat_loss' => 0, 'strength' => 15],
        'strength' => ['strength' => 35, 'hypertrophy' => 18, 'endurance' => 0, 'fat_loss' => 0],
    ];

    return $scores[$selectedObjective][$exerciseObjective] ?? 0;
}

function getDurationPreference(int $selectedDuration, int $exerciseDuration): int
{
    if ($selectedDuration <= 30) {
        return $exerciseDuration <= 2 ? 6 : ($exerciseDuration === 3 ? 3 : 0);
    }

    if ($selectedDuration >= 90) {
        return $exerciseDuration >= 4 ? 6 : ($exerciseDuration === 3 ? 4 : 2);
    }

    if ($selectedDuration >= 60) {
        return $exerciseDuration >= 4 ? 6 : ($exerciseDuration === 3 ? 3 : 0);
    }

    return in_array($exerciseDuration, [2, 3, 4], true) ? 3 : 0;
}

function fetchRecentExerciseUsage(PDO $pdo, int $userId): array
{
    $stmt = $pdo->prepare('
        SELECT recent.exercise_id, COUNT(*) AS uses_count
        FROM (
            SELECT re.exercise_id
            FROM routines r
            JOIN routine_exercises re ON r.id = re.routine_id
            WHERE r.user_id = ?
            ORDER BY r.created_at DESC
            LIMIT 40
        ) AS recent
        GROUP BY recent.exercise_id
    ');
    $stmt->execute([$userId]);

    $usage = [];
    foreach ($stmt->fetchAll() as $row) {
        $usage[(int)$row['exercise_id']] = (int)$row['uses_count'];
    }

    return $usage;
}

function fetchCandidatesByMuscleGroup(PDO $pdo, int $muscleGroupId, array $equipmentTypes): array
{
    $placeholders = implode(',', array_fill(0, count($equipmentTypes), '?'));
    $sql = "
        SELECT e.*
        FROM exercises e
        WHERE e.muscle_group_id = ?
          AND e.equipment_type IN ($placeholders)
    ";

    $params = array_merge([$muscleGroupId], $equipmentTypes);
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);

    return $stmt->fetchAll();
}

function scoreExercise(array $exercise, string $objective, int $duration, array $favoriteLookup, array $recentUsage, array $groupSubgroupUsage): float
{
    $exerciseId = (int)$exercise['id'];
    $subgroupId = $exercise['muscle_subgroup_id'] !== null ? (int)$exercise['muscle_subgroup_id'] : 0;
    $recentCount = $recentUsage[$exerciseId] ?? 0;
    $subgroupRepeats = $groupSubgroupUsage[$subgroupId] ?? 0;

    $score = getObjectivePriority($objective, $exercise['objective']);
    $score += getDurationPreference($duration, (int)$exercise['duration_minutes']);
    $score += isset($favoriteLookup[$exerciseId]) ? 20 : 0;
    $score += $subgroupRepeats === 0 ? 10 : max(-10, 6 - ($subgroupRepeats * 6));
    $score -= min(24, $recentCount * 8);
    $score += mt_rand(0, 100) / 100;

    return $score;
}

$user = requireAuth();
$data = getJsonBody();

if (empty($data['muscle_groups']) || !is_array($data['muscle_groups'])) {
    errorResponse('Selecciona al menos un grupo muscular.');
}

$muscleGroupIds = array_values(array_unique(array_filter(array_map('intval', $data['muscle_groups']), static function (int $id): bool {
    return $id > 0;
})));
$duration = isset($data['duration']) ? (int)$data['duration'] : 45;
$equipment = $data['equipment'] ?? 'full_gym';
$objective = $data['objective'] ?? 'hypertrophy';

if (empty($muscleGroupIds)) {
    errorResponse('Selecciona al menos un grupo muscular.');
}

validateEnumValue($equipment, ['bodyweight', 'dumbbells', 'full_gym'], 'equipamiento');
validateEnumValue($objective, ['fat_loss', 'endurance', 'hypertrophy', 'strength'], 'objetivo');

$allowedDurations = [30, 45, 60, 75, 90, 105, 120, 135, 150];
if (!in_array($duration, $allowedDurations, true)) {
    errorResponse('La duración seleccionada no es válida.');
}

$existingMuscleGroupIds = fetchExistingMuscleGroupIds($muscleGroupIds);
sort($existingMuscleGroupIds);
$sortedRequestedIds = $muscleGroupIds;
sort($sortedRequestedIds);

if ($existingMuscleGroupIds !== $sortedRequestedIds) {
    errorResponse('Uno o varios grupos musculares no existen.');
}

$pdo = getDBConnection();
checkMonthlyReset((int)$user['id']);

$quotaStmt = $pdo->prepare('SELECT routines_used_this_month, bonus_routines, subscription_type FROM users WHERE id = ? FOR UPDATE');
$groupNamesStmt = $pdo->prepare('SELECT id, name FROM muscle_groups WHERE id IN (' . implode(',', array_fill(0, count($muscleGroupIds), '?')) . ')');
$favoriteStmt = $pdo->prepare('SELECT exercise_id FROM favorites WHERE user_id = ?');

try {
    $pdo->beginTransaction();

    $quotaStmt->execute([$user['id']]);
    $userQuota = $quotaStmt->fetch();

    if (!$userQuota) {
        $pdo->rollBack();
        errorResponse('No se ha encontrado el usuario autenticado.', 404);
    }

    if ($userQuota['subscription_type'] === 'free') {
        $allowedRoutines = 10 + (int)$userQuota['bonus_routines'];
        if ((int)$userQuota['routines_used_this_month'] >= $allowedRoutines) {
            $pdo->rollBack();
            errorResponse(
                'Has alcanzado el límite mensual de rutinas. Puedes canjear puntos o activar el plan premium.',
                403,
                [
                    'routines_used' => (int)$userQuota['routines_used_this_month'],
                    'limit' => $allowedRoutines,
                ]
            );
        }
    }

    $groupNamesStmt->execute($muscleGroupIds);
    $groupRows = $groupNamesStmt->fetchAll();
    $groupNamesById = [];
    foreach ($groupRows as $row) {
        $groupNamesById[(int)$row['id']] = $row['name'];
    }

    $favoriteStmt->execute([$user['id']]);
    $favoriteLookup = array_fill_keys(array_map('intval', $favoriteStmt->fetchAll(PDO::FETCH_COLUMN)), true);
    $recentUsage = fetchRecentExerciseUsage($pdo, (int)$user['id']);
    $allowedEquipmentTypes = getAllowedEquipmentTypes($equipment);

    $targetMap = [30 => 4, 45 => 5, 60 => 6, 75 => 7, 90 => 8, 105 => 9, 120 => 10, 135 => 11, 150 => 12];
    $targetTotalExercises = max(count($muscleGroupIds), $targetMap[$duration] ?? 6);

    $basePerGroup = intdiv($targetTotalExercises, count($muscleGroupIds));
    $extraExercises = $targetTotalExercises % count($muscleGroupIds);

    $selectedExercises = [];
    $selectedIds = [];
    $overflowCandidates = [];
    $missingGroups = [];
    $subgroupUsageByGroup = [];

    foreach ($muscleGroupIds as $index => $muscleGroupId) {
        $groupTarget = $basePerGroup + ($index < $extraExercises ? 1 : 0);
        $candidates = fetchCandidatesByMuscleGroup($pdo, $muscleGroupId, $allowedEquipmentTypes);

        if (empty($candidates)) {
            $missingGroups[] = $groupNamesById[$muscleGroupId] ?? ('Grupo ' . $muscleGroupId);
            continue;
        }

        if (!isset($subgroupUsageByGroup[$muscleGroupId])) {
            $subgroupUsageByGroup[$muscleGroupId] = [];
        }

        foreach ($candidates as &$candidate) {
            $candidate['_score'] = scoreExercise(
                $candidate,
                $objective,
                $duration,
                $favoriteLookup,
                $recentUsage,
                $subgroupUsageByGroup[$muscleGroupId]
            );
        }
        unset($candidate);

        usort($candidates, static function (array $left, array $right): int {
            return $right['_score'] <=> $left['_score'];
        });

        $groupPicked = 0;
        foreach ($candidates as $candidate) {
            $candidateId = (int)$candidate['id'];
            if (isset($selectedIds[$candidateId])) {
                continue;
            }

            if ($groupPicked < $groupTarget) {
                $selectedIds[$candidateId] = true;
                $selectedExercises[] = $candidate;
                $groupPicked++;

                $subgroupKey = $candidate['muscle_subgroup_id'] !== null ? (int)$candidate['muscle_subgroup_id'] : 0;
                $subgroupUsageByGroup[$muscleGroupId][$subgroupKey] = ($subgroupUsageByGroup[$muscleGroupId][$subgroupKey] ?? 0) + 1;
                continue;
            }

            $overflowCandidates[] = $candidate;
        }
    }

    if (!empty($missingGroups)) {
        $pdo->rollBack();
        errorResponse('No hay ejercicios disponibles para los grupos seleccionados con el equipamiento elegido: ' . implode(', ', $missingGroups) . '.');
    }

    usort($overflowCandidates, static function (array $left, array $right): int {
        return $right['_score'] <=> $left['_score'];
    });

    foreach ($overflowCandidates as $candidate) {
        if (count($selectedExercises) >= $targetTotalExercises) {
            break;
        }

        $candidateId = (int)$candidate['id'];
        if (isset($selectedIds[$candidateId])) {
            continue;
        }

        $selectedIds[$candidateId] = true;
        $selectedExercises[] = $candidate;
    }

    if (count($selectedExercises) < count($muscleGroupIds)) {
        $pdo->rollBack();
        errorResponse('No hay suficientes ejercicios para construir una rutina equilibrada con los filtros actuales.');
    }

    $repSchemes = [
        'hypertrophy' => ['sets' => 4, 'reps' => '8-12', 'rest' => 90],
        'endurance' => ['sets' => 3, 'reps' => '15-20', 'rest' => 45],
        'fat_loss' => ['sets' => 3, 'reps' => '12-15', 'rest' => 30],
        'strength' => ['sets' => 5, 'reps' => '3-5', 'rest' => 180],
    ];
    $scheme = $repSchemes[$objective];

    $muscleNames = array_map(static function (int $groupId) use ($groupNamesById): string {
        return $groupNamesById[$groupId];
    }, $muscleGroupIds);
    $routineName = 'Rutina de ' . implode(' + ', $muscleNames);

    $routineStmt = $pdo->prepare('INSERT INTO routines (user_id, name, objective, duration_minutes, equipment_type) VALUES (?, ?, ?, ?, ?)');
    $routineStmt->execute([$user['id'], $routineName, $objective, $duration, $equipment]);
    $routineId = (int)$pdo->lastInsertId();

    $routineGroupStmt = $pdo->prepare('INSERT INTO routine_muscle_groups (routine_id, muscle_group_id) VALUES (?, ?)');
    foreach ($muscleGroupIds as $muscleGroupId) {
        $routineGroupStmt->execute([$routineId, $muscleGroupId]);
    }

    $routineExerciseStmt = $pdo->prepare('INSERT INTO routine_exercises (routine_id, exercise_id, sets_count, reps, rest_seconds, order_index) VALUES (?, ?, ?, ?, ?, ?)');
    $routineExercises = [];

    foreach ($selectedExercises as $index => $exercise) {
        $routineExerciseStmt->execute([$routineId, $exercise['id'], $scheme['sets'], $scheme['reps'], $scheme['rest'], $index + 1]);

        $routineExercises[] = [
            'id' => (int)$exercise['id'],
            'name' => $exercise['name'],
            'description' => $exercise['description'],
            'muscle_group_id' => (int)$exercise['muscle_group_id'],
            'muscle_subgroup_id' => $exercise['muscle_subgroup_id'] !== null ? (int)$exercise['muscle_subgroup_id'] : null,
            'equipment_type' => $exercise['equipment_type'],
            'difficulty' => $exercise['difficulty'],
            'video_url' => $exercise['video_url'],
            'sets' => $scheme['sets'],
            'reps' => $scheme['reps'],
            'rest_seconds' => $scheme['rest'],
            'order_index' => $index + 1,
            'is_favorite' => isset($favoriteLookup[(int)$exercise['id']]),
        ];
    }

    $shouldConsumeBonusRoutine = $userQuota['subscription_type'] === 'free'
        && (int)$userQuota['routines_used_this_month'] >= 10
        && (int)$userQuota['bonus_routines'] > 0;

    if ($shouldConsumeBonusRoutine) {
        $usageStmt = $pdo->prepare('UPDATE users SET routines_used_this_month = routines_used_this_month + 1, bonus_routines = bonus_routines - 1 WHERE id = ?');
        $usageStmt->execute([$user['id']]);
    } else {
        $usageStmt = $pdo->prepare('UPDATE users SET routines_used_this_month = routines_used_this_month + 1 WHERE id = ?');
        $usageStmt->execute([$user['id']]);
    }

    $pdo->commit();

    successResponse([
        'success' => true,
        'routine' => [
            'id' => $routineId,
            'name' => $routineName,
            'objective' => $objective,
            'duration' => $duration,
            'equipment' => $equipment,
            'muscle_groups' => $muscleNames,
            'exercises' => $routineExercises,
        ],
    ], 201);
} catch (Throwable $throwable) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    errorResponse('No se ha podido generar la rutina en este momento.');
}
