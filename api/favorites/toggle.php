<?php
session_start();
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../../config/db.php';

if (empty($_SESSION['user_id'])) {
    respond(false, 'Please log in.');
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(false, 'Method not allowed.');
}

$body    = json_decode(file_get_contents('php://input'), true) ?? [];
$trackId = (int)($body['track_id'] ?? 0);

if (!$trackId) {
    respond(false, 'Missing track_id.');
}

$db     = getDB();
$userId = $_SESSION['user_id'];

// Kiểm tra đã fav chưa
$check = $db->prepare(
    'SELECT id FROM user_favorites WHERE user_id = ? AND track_id = ?'
);
$check->execute([$userId, $trackId]);

if ($check->fetch()) {
    // Đã có → xóa (unfavorite)
    $db->prepare('DELETE FROM user_favorites WHERE user_id = ? AND track_id = ?')
       ->execute([$userId, $trackId]);
    respond(true, 'removed', ['favorited' => false]);
} else {
    // Chưa có → thêm (favorite)
    $db->prepare('INSERT INTO user_favorites (user_id, track_id) VALUES (?, ?)')
       ->execute([$userId, $trackId]);
    respond(true, 'added', ['favorited' => true]);
}