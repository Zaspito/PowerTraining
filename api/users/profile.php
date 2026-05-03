<?php
require_once __DIR__ . '/../config/database.php';
setApiHeaders();
requireMethod(['GET', 'POST']);

$user = requireAuth();
$pdo = getDBConnection();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $pdo->prepare('
        SELECT u.id, u.username, u.email, u.role, u.subscription_type,
               u.routines_used_this_month, u.bonus_routines, u.points, u.created_at,
               (SELECT COUNT(*) FROM routines WHERE user_id = u.id) AS total_routines,
               (SELECT COUNT(*) FROM routines WHERE user_id = u.id AND completed = 1) AS completed_routines,
               (SELECT COUNT(*) FROM favorites WHERE user_id = u.id) AS total_favorites
        FROM users u
        WHERE u.id = ?
    ');
    $stmt->execute([$user['id']]);
    $profile = $stmt->fetch();

    successResponse(['user' => $profile]);
}

$data = getJsonBody();
$username = array_key_exists('username', $data) ? normalizeNullableString($data['username']) : null;
$email = array_key_exists('email', $data) ? normalizeNullableString($data['email']) : null;
$password = array_key_exists('password', $data) ? (string)$data['password'] : '';

$fields = [];
$params = [];

if ($username !== null) {
    if (mb_strlen($username) < 3 || mb_strlen($username) > 50) {
        errorResponse('El nombre de usuario debe tener entre 3 y 50 caracteres.');
    }

    $stmt = $pdo->prepare('SELECT id FROM users WHERE username = ? AND id <> ?');
    $stmt->execute([$username, $user['id']]);
    if ($stmt->fetch()) {
        errorResponse('Ese nombre de usuario ya está en uso.', 409);
    }

    $fields[] = 'username = ?';
    $params[] = $username;
}

if ($email !== null) {
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        errorResponse('El email indicado no es válido.');
    }

    $stmt = $pdo->prepare('SELECT id FROM users WHERE email = ? AND id <> ?');
    $stmt->execute([$email, $user['id']]);
    if ($stmt->fetch()) {
        errorResponse('Ese email ya está registrado en otra cuenta.', 409);
    }

    $fields[] = 'email = ?';
    $params[] = $email;
}

if ($password !== '') {
    if (strlen($password) < 6) {
        errorResponse('La contraseña debe tener al menos 6 caracteres.');
    }

    $fields[] = 'password_hash = ?';
    $params[] = password_hash($password, PASSWORD_DEFAULT);
}

if (empty($fields)) {
    errorResponse('No se han recibido cambios para actualizar.');
}

$params[] = $user['id'];
$sql = 'UPDATE users SET ' . implode(', ', $fields) . ' WHERE id = ?';
$stmt = $pdo->prepare($sql);
$stmt->execute($params);

successResponse([
    'success' => true,
    'message' => 'Perfil actualizado correctamente.',
]);
