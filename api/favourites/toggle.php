<?php
session_start();
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Credentials: true');

require_once __DIR__ . '/../../config/db.php';

if (empty($_SESSION['user_id'])) {
    respond(false, 'Please log in.');
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(false, 'Method not allowed.');
}

$raw  = file_get_contents('php://input');
$body = json_decode($raw, true) ?? [];

// Debug: uncomment nếu vẫn lỗi
// error_log("Body: " . $raw);

$trackId = isset($body['track_id']) ? (int)$body['track_id'] : 0;

if (!$trackId) {
    respond(false, 'Missing track_id. Received: ' . json_encode($body));
}

$db     = getDB();
$userId = (int)$_SESSION['user_id'];

$check = $db->prepare(
    'SELECT id FROM user_favorites WHERE user_id = ? AND track_id = ?'
);
$check->execute([$userId, $trackId]);

if ($check->fetch()) {
    $db->prepare('DELETE FROM user_favorites WHERE user_id = ? AND track_id = ?')
       ->execute([$userId, $trackId]);
    respond(true, 'removed', ['favorited' => false]);
} else {
    $db->prepare('INSERT INTO user_favorites (user_id, track_id) VALUES (?, ?)')
       ->execute([$userId, $trackId]);
    respond(true, 'added', ['favorited' => true]);
}