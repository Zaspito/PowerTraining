<?php
require_once __DIR__ . '/../config/database.php';
setApiHeaders();
requireMethod('POST');
ensureSession();

$data = getJsonBody();
$username = normalizeNullableString($data['username'] ?? null);
$email = normalizeNullableString($data['email'] ?? null);
$password = (string)($data['password'] ?? '');

if ($username === null || $email === null || $password === '') {
    errorResponse('Todos los campos son obligatorios.');
}

if (mb_strlen($username) < 3 || mb_strlen($username) > 50) {
    errorResponse('El nombre de usuario debe tener entre 3 y 50 caracteres.');
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    errorResponse('El email indicado no es válido.');
}

if (strlen($password) < 6) {
    errorResponse('La contraseña debe tener al menos 6 caracteres.');
}

$pdo = getDBConnection();
$stmt = $pdo->prepare('SELECT id FROM users WHERE username = ? OR email = ?');
$stmt->execute([$username, $email]);
if ($stmt->fetch()) {
    errorResponse('Ya existe una cuenta con ese nombre de usuario o email.', 409);
}

$passwordHash = password_hash($password, PASSWORD_DEFAULT);
$stmt = $pdo->prepare('INSERT INTO users (username, email, password_hash, role, subscription_type, points, month_reset_date) VALUES (?, ?, ?, "user", "free", 0, ?)');
$stmt->execute([$username, $email, $passwordHash, date('Y-m-01')]);

$userId = (int)$pdo->lastInsertId();
session_regenerate_id(true);
$_SESSION['user_id'] = $userId;

successResponse([
    'success' => true,
    'user' => [
        'id' => $userId,
        'username' => $username,
        'email' => $email,
        'role' => 'user',
        'subscription_type' => 'free',
        'points' => 0,
        'routines_used' => 0,
        'bonus_routines' => 0,
    ],
], 201);
