<?php
session_start();
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');

require_once __DIR__ . '/../config/db.php';

//chi nhan POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(false, 'Method not allowed.');
}

//lay dl json tu body
$body     = json_decode(file_get_contents('php://input'), true) ?? [];
$username = trim($body['username'] ?? '');
$email    = trim($body['email']    ?? '');
$password =      $body['password'] ?? '';

//validate
if (empty($username) || empty($email) || empty($password)) {
    respond(false, 'Please fill in all fields.');
}

if (strlen($username) < 3 || strlen($username) > 50) {
    respond(false, 'Username must be between 3 and 50 characters.');
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(false, 'Invalid email address.');
}

if (strlen($password) < 6) {
    respond(false, 'Password must be at least 6 characters.');
}

//check trung email/username
$db   = getDB();
$stmt = $db->prepare('SELECT id FROM users WHERE email = ? OR username = ? LIMIT 1');
$stmt->execute([$email, $username]);

if ($stmt->fetch()) {
    respond(false, 'Email or username already exists.');
}

//luu vo db
$hash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);
$stmt = $db->prepare(
    'INSERT INTO users (username, email, password) VALUES (?, ?, ?)'
);
$stmt->execute([$username, $email, $hash]);
$userId = (int) $db->lastInsertId();

//auto login sau khi dk
$_SESSION['user_id']  = $userId;
$_SESSION['username'] = $username;
$_SESSION['email']    = $email;

respond(true, 'Account created successfully!', [
    'user' => [
        'id'       => $userId,
        'username' => $username,
        'email'    => $email,
    ]
]);