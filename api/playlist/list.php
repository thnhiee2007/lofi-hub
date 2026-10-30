<?php
session_start();
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../../config/db.php';

if (empty($_SESSION['user_id'])) {
    respond(true, 'OK', ['playlists' => []]);
}

$db   = getDB();
$stmt = $db->prepare('
    SELECT
        p.id,
        p.name,
        p.description,
        p.created_at,
        COUNT(pt.id) AS track_count
    FROM user_playlists p
    LEFT JOIN user_playlist_tracks pt ON pt.playlist_id = p.id
    WHERE p.user_id = ?
    GROUP BY p.id
    ORDER BY p.created_at DESC
');
$stmt->execute([$_SESSION['user_id']]);

respond(true, 'OK', ['playlists' => $stmt->fetchAll()]);