<?php
require_once __DIR__ . '/../config/database.php';
setApiHeaders();
requireMethod(['GET', 'POST']);

$user = requireAuth();
$pdo = getDBConnection();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $pdo->prepare('SELECT subscription_type, routines_used_this_month, bonus_routines FROM users WHERE id = ?');
    $stmt->execute([$user['id']]);
    $subscription = $stmt->fetch();

    successResponse([
        'subscription_type' => $subscription['subscription_type'],
        'routines_used' => (int)$subscription['routines_used_this_month'],
        'bonus_routines' => (int)$subscription['bonus_routines'],
        'routines_limit' => $subscription['subscription_type'] === 'premium'
            ? 'unlimited'
            : 10 + (int)$subscription['bonus_routines'],
    ]);
}

$data = getJsonBody();
$subscriptionType = $data['subscription_type'] ?? '';
validateEnumValue($subscriptionType, ['free', 'premium'], 'suscripción');

$stmt = $pdo->prepare('UPDATE users SET subscription_type = ? WHERE id = ?');
$stmt->execute([$subscriptionType, $user['id']]);

successResponse([
    'success' => true,
    'subscription_type' => $subscriptionType,
    'message' => $subscriptionType === 'premium'
        ? 'Suscripción premium activada. Ya puedes generar rutinas sin límite.'
        : 'Has vuelto al plan gratuito.',
]);
