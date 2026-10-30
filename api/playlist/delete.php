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

if (!$playlistId) {
    respond(false, 'Missing playlist_id.');
}

$db = getDB();
$stmt = $db->prepare(
    'DELETE FROM user_playlists WHERE id = ? AND user_id = ?'
);
$stmt->execute([$playlistId, $_SESSION['user_id']]);

if ($stmt->rowCount() === 0) {
    respond(false, 'Playlist not found.');
}

respond(true, 'Playlist deleted.');