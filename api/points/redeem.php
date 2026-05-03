<?php
require_once __DIR__ . '/../config/database.php';
setApiHeaders();
requireMethod('POST');

$user = requireAuth();
$pdo = getDBConnection();
$redeemCost = 1000;

$stmt = $pdo->prepare('SELECT points, subscription_type, bonus_routines FROM users WHERE id = ? FOR UPDATE');

try {
    $pdo->beginTransaction();

    $stmt->execute([$user['id']]);
    $userData = $stmt->fetch();

    if ($userData['subscription_type'] === 'premium') {
        $pdo->rollBack();
        errorResponse('Los usuarios premium ya disponen de rutinas ilimitadas.');
    }

    if ((int)$userData['points'] < $redeemCost) {
        $pdo->rollBack();
        errorResponse(
            'No tienes suficientes puntos para canjear una rutina extra.',
            400,
            [
                'cost' => $redeemCost,
                'balance' => (int)$userData['points'],
            ]
        );
    }

    $updateStmt = $pdo->prepare('UPDATE users SET points = points - ?, bonus_routines = bonus_routines + 1 WHERE id = ?');
    $updateStmt->execute([$redeemCost, $user['id']]);

    $logStmt = $pdo->prepare('INSERT INTO points_log (user_id, points, reason) VALUES (?, ?, ?)');
    $logStmt->execute([$user['id'], -$redeemCost, 'Canje de 1000 puntos por 1 rutina adicional']);

    $refreshStmt = $pdo->prepare('SELECT points, bonus_routines FROM users WHERE id = ?');
    $refreshStmt->execute([$user['id']]);
    $updatedUser = $refreshStmt->fetch();

    $pdo->commit();

    successResponse([
        'success' => true,
        'message' => 'Has canjeado correctamente una rutina adicional.',
        'points_spent' => $redeemCost,
        'new_balance' => (int)$updatedUser['points'],
        'bonus_routines' => (int)$updatedUser['bonus_routines'],
    ]);
} catch (PDOException $exception) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    errorResponse('No se ha podido completar el canje en este momento.', 500);
}
