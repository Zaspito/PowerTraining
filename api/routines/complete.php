<?php
require_once __DIR__ . '/../config/database.php';
setApiHeaders();
requireMethod('POST');

$user = requireAuth();
$data = getJsonBody();
$routineId = isset($data['routine_id']) ? (int)$data['routine_id'] : 0;

if ($routineId <= 0) {
    errorResponse('Debes indicar una rutina válida.');
}

$pdo = getDBConnection();

try {
    $pdo->beginTransaction();

    $routineStmt = $pdo->prepare('SELECT * FROM routines WHERE id = ? AND user_id = ? FOR UPDATE');
    $routineStmt->execute([$routineId, $user['id']]);
    $routine = $routineStmt->fetch();

    if (!$routine) {
        $pdo->rollBack();
        errorResponse('La rutina indicada no existe.', 404);
    }

    if ((int)$routine['completed'] === 1) {
        $pdo->rollBack();
        errorResponse('Esta rutina ya fue marcada como completada.');
    }

    $muscleStmt = $pdo->prepare('
        SELECT mg.id, mg.name, mg.recovery_hours
        FROM routine_muscle_groups rmg
        JOIN muscle_groups mg ON rmg.muscle_group_id = mg.id
        WHERE rmg.routine_id = ?
    ');
    $muscleStmt->execute([$routineId]);
    $routineMuscles = $muscleStmt->fetchAll();

    $basePoints = 50;
    $totalPoints = $basePoints;
    $penalties = [];

    $lastTrainingStmt = $pdo->prepare('
        SELECT trained_at
        FROM muscle_training_log
        WHERE user_id = ? AND muscle_group_id = ?
        ORDER BY trained_at DESC
        LIMIT 1
    ');
    $insertTrainingStmt = $pdo->prepare('INSERT INTO muscle_training_log (user_id, muscle_group_id) VALUES (?, ?)');

    foreach ($routineMuscles as $muscle) {
        $lastTrainingStmt->execute([$user['id'], $muscle['id']]);
        $lastTraining = $lastTrainingStmt->fetch();

        if ($lastTraining) {
            $hoursSinceLastTraining = (time() - strtotime($lastTraining['trained_at'])) / 3600;
            $requiredRecovery = (int)$muscle['recovery_hours'];

            if ($hoursSinceLastTraining < $requiredRecovery / 2) {
                $totalPoints = 0;
                $penalties[] = [
                    'muscle' => $muscle['name'],
                    'hours_since' => round($hoursSinceLastTraining, 1),
                    'recovery_needed' => $requiredRecovery,
                    'penalty' => 0,
                    'reason' => 'Recuperación insuficiente: se ha vuelto a entrenar demasiado pronto.',
                ];
            } elseif ($hoursSinceLastTraining < $requiredRecovery) {
                $totalPoints = 0;
                $penalties[] = [
                    'muscle' => $muscle['name'],
                    'hours_since' => round($hoursSinceLastTraining, 1),
                    'recovery_needed' => $requiredRecovery,
                    'penalty' => 0,
                    'reason' => 'La recuperación aún no era completa.',
                ];
            }
        }

        $insertTrainingStmt->execute([$user['id'], $muscle['id']]);
    }

    $updateRoutineStmt = $pdo->prepare('UPDATE routines SET completed = 1, completed_at = NOW(), points_earned = ? WHERE id = ?');
    $updateRoutineStmt->execute([$totalPoints, $routineId]);

    $updateUserStmt = $pdo->prepare('UPDATE users SET points = GREATEST(0, CAST(points AS SIGNED) + ?) WHERE id = ?');
    $updateUserStmt->execute([$totalPoints, $user['id']]);

    $reason = 'Rutina completada: ' . $routine['name'];
    if (!empty($penalties)) {
        $reason .= ' (con ajuste por recuperación insuficiente)';
    }

    $pointsLogStmt = $pdo->prepare('INSERT INTO points_log (user_id, points, reason) VALUES (?, ?, ?)');
    $pointsLogStmt->execute([$user['id'], $totalPoints, $reason]);

    $balanceStmt = $pdo->prepare('SELECT points FROM users WHERE id = ?');
    $balanceStmt->execute([$user['id']]);
    $updatedUser = $balanceStmt->fetch();

    $pdo->commit();

    successResponse([
        'success' => true,
        'points_earned' => $totalPoints,
        'base_points' => $basePoints,
        'penalties' => $penalties,
        'total_points' => (int)$updatedUser['points'],
        'message' => $totalPoints >= $basePoints
            ? 'Rutina completada correctamente. Has sumado todos los puntos previstos.'
            : 'Rutina completada. Se han aplicado ajustes de puntos por falta de recuperación.',
    ]);
} catch (Throwable $throwable) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    errorResponse('No se ha podido completar la rutina en este momento.', 500);
}
