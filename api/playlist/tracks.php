<?php
session_start();
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../../config/db.php';

if (empty($_SESSION['user_id'])) {
    respond(false, 'Please log in.');
}

$playlistId = isset($_GET['id']) ? (int)$_GET['id'] : 0;
if (!$playlistId) {
    respond(false, 'Playlist ID is required.');
}

$db = getDB();

// Kiểm tra playlist thuộc về user này
$check = $db->prepare(
    'SELECT id, name FROM user_playlists WHERE id = ? AND user_id = ?'
);
$check->execute([$playlistId, $_SESSION['user_id']]);
$playlist = $check->fetch();

if (!$playlist) {
    respond(false, 'Playlist not found.');
}

$stmt = $db->prepare('
    SELECT t.*
    FROM tracks t
    JOIN user_playlist_tracks pt ON pt.track_id = t.id
    WHERE pt.playlist_id = ?
    ORDER BY pt.added_at ASC
');
$stmt->execute([$playlistId]);

respond(true, 'OK', [
    'playlist' => $playlist,
    'tracks'   => $stmt->fetchAll(),
]);