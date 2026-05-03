<?php
require_once __DIR__ . '/../config/database.php';
setApiHeaders();
requireMethod('GET');

$user = getCurrentUser();
if (!$user) {
    successResponse(['authenticated' => false]);
}

checkMonthlyReset((int)$user['id']);
$user = getCurrentUser();

successResponse([
    'authenticated' => true,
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
