<?php
session_start();
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');

require_once __DIR__ . '/../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(false, 'Method not allowed.');
}

$body     = json_decode(file_get_contents('php://input'), true) ?? [];
$email    = trim($body['email']    ?? '');
$password =      $body['password'] ?? '';

//Validate
if (empty($email) || empty($password)) {
    respond(false, 'Please fill in all fields.');
}

//Tìm user theo email
$db   = getDB();
$stmt = $db->prepare('SELECT id, username, email, password FROM users WHERE email = ? LIMIT 1');
$stmt->execute([$email]);
$user = $stmt->fetch();

//dung de chong timing attack
if (!$user || !password_verify($password, $user['password'])) {
    respond(false, 'Incorrect email or password.');
}

//Cập nhật last login 
$db->prepare('UPDATE users SET last_login = NOW() WHERE id = ?')
   ->execute([$user['id']]);

//Ghi session
$_SESSION['user_id']  = $user['id'];
$_SESSION['username'] = $user['username'];
$_SESSION['email']    = $user['email'];

respond(true, 'Login successful!', [
    'user' => [
        'id'       => $user['id'],
        'username' => $user['username'],
        'email'    => $user['email'],
    ]
]);