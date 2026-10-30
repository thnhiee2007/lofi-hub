<?php
// Trả về thông tin user đang login (dùng khi F5 trang)
session_start();
header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../config/db.php';

if (empty($_SESSION['user_id'])) {
    respond(false, 'Not authenticated.');
}

respond(true, 'OK', [
    'user' => [
        'id'       => $_SESSION['user_id'],
        'username' => $_SESSION['username'],
        'email'    => $_SESSION['email'],
    ]
]);