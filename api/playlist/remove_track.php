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
    respond(false, 'Missing playlist_id or track_id.');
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

$stmt = $db->prepare(
    'DELETE FROM user_playlist_tracks WHERE playlist_id = ? AND track_id = ?'
);
$stmt->execute([$playlistId, $trackId]);

respond(true, 'Track removed.');