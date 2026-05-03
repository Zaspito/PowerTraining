<?php
require_once __DIR__ . '/../config/database.php';
setApiHeaders();
requireMethod('GET');

$user = requireAuth();
$pdo = getDBConnection();

$stmt = $pdo->prepare('SELECT points, subscription_type, bonus_routines FROM users WHERE id = ?');
$stmt->execute([$user['id']]);
$userData = $stmt->fetch();

$stmt = $pdo->prepare('SELECT id, points, reason, created_at FROM points_log WHERE user_id = ? ORDER BY created_at DESC LIMIT 20');
$stmt->execute([$user['id']]);
$history = $stmt->fetchAll();

successResponse([
    'balance' => (int)$userData['points'],
    'subscription_type' => $userData['subscription_type'],
    'bonus_routines' => (int)$userData['bonus_routines'],
    'history' => $history,
]);
