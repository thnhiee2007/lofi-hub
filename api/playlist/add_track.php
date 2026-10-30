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

$body       = json_decode(file_get_contents('php://input'), true) ?? [];
$playlistId = (int)($body['playlist_id'] ?? 0);
$trackId    = (int)($body['track_id']    ?? 0);

if (!$playlistId || !$trackId) {
    respond(false, "Debug — playlist_id: {$playlistId} | track_id: {$trackId}");
}

$db = getDB();

// Kiểm tra playlist thuộc về user
$check = $db->prepare(
    'SELECT id FROM user_playlists WHERE id = ? AND user_id = ?'
);
$check->execute([$playlistId, $_SESSION['user_id']]);
if (!$check->fetch()) {
    respond(false, 'Playlist not found.');
}

// Kiểm tra track tồn tại
$track = $db->prepare('SELECT id FROM tracks WHERE id = ?');
$track->execute([$trackId]);
if (!$track->fetch()) {
    respond(false, 'Track not found.');
}

// Thêm vào (IGNORE nếu đã có)
$stmt = $db->prepare(
    'INSERT IGNORE INTO user_playlist_tracks (playlist_id, track_id) VALUES (?, ?)'
);
$stmt->execute([$playlistId, $trackId]);

if ($stmt->rowCount() === 0) {
    respond(false, 'Track is already in this playlist.');
}

respond(true, 'Track added to playlist!');