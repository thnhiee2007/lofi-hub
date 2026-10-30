<?php
session_start();
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../../config/db.php';

if (empty($_SESSION['user_id'])) {
    respond(false, 'Please log in to create playlists.');
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(false, 'Method not allowed.');
}

$body = json_decode(file_get_contents('php://input'), true) ?? [];
$name = trim($body['name'] ?? '');
$desc = trim($body['description'] ?? '');

if (empty($name)) {
    respond(false, 'Playlist name is required.');
}
if (strlen($name) > 100) {
    respond(false, 'Name is too long (max 100 characters).');
}

$db   = getDB();

// Giới hạn 20 playlist / user
$count = $db->prepare('SELECT COUNT(*) FROM user_playlists WHERE user_id = ?');
$count->execute([$_SESSION['user_id']]);
if ($count->fetchColumn() >= 20) {
    respond(false, 'You can only have up to 20 playlists.');
}

$stmt = $db->prepare(
    'INSERT INTO user_playlists (user_id, name, description) VALUES (?, ?, ?)'
);
$stmt->execute([$_SESSION['user_id'], $name, $desc ?: null]);

respond(true, 'Playlist created!', [
    'playlist' => [
        'id'   => (int) $db->lastInsertId(),
        'name' => $name,
        'description' => $desc,
        'track_count' => 0,
    ]
]);