<?php

const DEFAULT_DB_HOST = 'localhost';
const DEFAULT_DB_NAME = 'gym_routine_db';
const DEFAULT_DB_USER = 'root';
const DEFAULT_DB_PASS = '';
const DEFAULT_DB_CHARSET = 'utf8mb4';

function envValue(string $key, string $default = ''): string
{
    $value = getenv($key);
    return $value === false ? $default : $value;
}

function getDBConnection(): PDO
{
    static $pdo = null;

    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $host = envValue('GYM_DB_HOST', DEFAULT_DB_HOST);
    $database = envValue('GYM_DB_NAME', DEFAULT_DB_NAME);
    $user = envValue('GYM_DB_USER', DEFAULT_DB_USER);
    $password = envValue('GYM_DB_PASS', DEFAULT_DB_PASS);
    $charset = envValue('GYM_DB_CHARSET', DEFAULT_DB_CHARSET);

    try {
        $dsn = sprintf('mysql:host=%s;dbname=%s;charset=%s', $host, $database, $charset);
        $pdo = new PDO($dsn, $user, $password, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    } catch (PDOException $exception) {
        errorResponse('No se ha podido establecer la conexión con la base de datos.', 500);
    }

    return $pdo;
}

function setApiHeaders(): void
{
    header('Content-Type: application/json; charset=utf-8');
    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');

    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(200);
        exit;
    }
}

function ensureSession(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }

    $https = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
    session_set_cookie_params([
        'httponly' => true,
        'secure' => $https,
        'samesite' => 'Lax',
        'path' => '/',
    ]);

    ini_set('session.use_strict_mode', '1');
    session_start();
}

function errorResponse(string $message, int $status = 400, array $extra = []): void
{
    http_response_code($status);
    echo json_encode(array_merge(['error' => $message], $extra), JSON_UNESCAPED_UNICODE);
    exit;
}

function successResponse(array $payload = [], int $status = 200): void
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function requireMethod($methods): void
{
    $allowedMethods = is_array($methods) ? $methods : [$methods];

    if (!in_array($_SERVER['REQUEST_METHOD'], $allowedMethods, true)) {
        errorResponse('Método no permitido.', 405);
    }
}

function getJsonBody(): array
{
    $rawBody = file_get_contents('php://input');

    if ($rawBody === false || trim($rawBody) === '') {
        return [];
    }

    $data = json_decode($rawBody, true);
    if (json_last_error() !== JSON_ERROR_NONE || !is_array($data)) {
        errorResponse('El cuerpo de la petición no es válido.', 400);
    }

    return $data;
}

function normalizeNullableString($value): ?string
{
    if ($value === null) {
        return null;
    }

    $trimmed = trim((string)$value);
    return $trimmed === '' ? null : $trimmed;
}

function validateEnumValue($value, array $allowedValues, string $fieldName)
{
    if (!in_array($value, $allowedValues, true)) {
        errorResponse(sprintf('El valor indicado para %s no es válido.', $fieldName), 400);
    }

    return $value;
}

function getCurrentUser(): ?array
{
    ensureSession();

    if (empty($_SESSION['user_id'])) {
        return null;
    }

    $pdo = getDBConnection();
    $stmt = $pdo->prepare('SELECT id, username, email, role, subscription_type, routines_used_this_month, bonus_routines, points, month_reset_date FROM users WHERE id = ?');
    $stmt->execute([$_SESSION['user_id']]);

    $user = $stmt->fetch();
    return $user ?: null;
}

function requireAuth(): array
{
    $user = getCurrentUser();
    if (!$user) {
        errorResponse('No autenticado.', 401);
    }

    return $user;
}

function requireAdmin(): array
{
    $user = requireAuth();
    if ($user['role'] !== 'admin') {
        errorResponse('Acceso denegado.', 403);
    }

    return $user;
}

function checkMonthlyReset(int $userId): void
{
    $pdo = getDBConnection();
    $stmt = $pdo->prepare('SELECT month_reset_date FROM users WHERE id = ?');
    $stmt->execute([$userId]);
    $user = $stmt->fetch();

    if (!$user) {
        return;
    }

    $currentMonth = date('Y-m-01');
    if (!$user['month_reset_date'] || $user['month_reset_date'] < $currentMonth) {
        $stmt = $pdo->prepare('UPDATE users SET routines_used_this_month = 0, month_reset_date = ? WHERE id = ?');
        $stmt->execute([$currentMonth, $userId]);
    }
}

function fetchExistingMuscleGroupIds(array $muscleGroupIds): array
{
    if (empty($muscleGroupIds)) {
        return [];
    }

    $pdo = getDBConnection();
    $placeholders = implode(',', array_fill(0, count($muscleGroupIds), '?'));
    $stmt = $pdo->prepare("SELECT id FROM muscle_groups WHERE id IN ($placeholders)");
    $stmt->execute($muscleGroupIds);

    return array_map('intval', $stmt->fetchAll(PDO::FETCH_COLUMN));
}

function subgroupBelongsToMuscleGroup(?int $subgroupId, int $muscleGroupId): bool
{
    if ($subgroupId === null) {
        return true;
    }

    $pdo = getDBConnection();
    $stmt = $pdo->prepare('SELECT id FROM muscle_subgroups WHERE id = ? AND muscle_group_id = ?');
    $stmt->execute([$subgroupId, $muscleGroupId]);

    return (bool)$stmt->fetch();
}
