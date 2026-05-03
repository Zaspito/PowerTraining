<?php
require_once __DIR__ . '/../config/database.php';
setApiHeaders();
requireMethod('POST');
ensureSession();

$data = getJsonBody();
$email = normalizeNullableString($data['email'] ?? null);
$password = (string)($data['password'] ?? '');

if ($email === null || $password === '') {
    errorResponse('El email y la contraseña son obligatorios.');
}

$pdo = getDBConnection();
$stmt = $pdo->prepare('SELECT id, username, email, password_hash, role, subscription_type, routines_used_this_month, bonus_routines, points FROM users WHERE email = ?');
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password_hash'])) {
    errorResponse('Credenciales incorrectas.', 401);
}

checkMonthlyReset((int)$user['id']);
session_regenerate_id(true);
$_SESSION['user_id'] = (int)$user['id'];

$stmt = $pdo->prepare('SELECT id, username, email, role, subscription_type, routines_used_this_month, bonus_routines, points FROM users WHERE id = ?');
$stmt->execute([$user['id']]);
$user = $stmt->fetch();

successResponse([
    'success' => true,
    'user' => [
        'id' => (int)$user['id'],
        'username' => $user['username'],
        'email' => $user['email'],
        'role' => $user['role'],
        'subscription_type' => $user['subscription_type'],
        'routines_used' => (int)$user['routines_used_this_month'],
        'bonus_routines' => (int)$user['bonus_routines'],
        'points' => (int)$user['points'],
    ],
]);
