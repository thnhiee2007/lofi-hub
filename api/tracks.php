<?php
session_start();
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');

require_once __DIR__ . '/../config/db.php';

$db = getDB();

// Lấy tham số từ URL
// api/tracks.php                    → tất cả tracks
// api/tracks.php?genre=rain         → lọc theo genre
// api/tracks.php?playlist_id=1      → lọc theo playlist
$genre      = isset($_GET['genre'])       ? trim($_GET['genre'])      : '';
$playlistId = isset($_GET['playlist_id']) ? (int)$_GET['playlist_id'] : 0;

if ($genre && $genre !== 'all') {
    // Lọc theo genre
    $stmt = $db->prepare(
        'SELECT * FROM tracks WHERE genre = ? ORDER BY sort_order, id'
    );
    $stmt->execute([$genre]);

} elseif ($playlistId > 0) {
    // Lọc theo playlist
    $stmt = $db->prepare(
        'SELECT * FROM tracks WHERE playlist_id = ? ORDER BY sort_order, id'
    );
    $stmt->execute([$playlistId]);

} else {
    // Tất cả tracks
    $stmt = $db->query('SELECT * FROM tracks ORDER BY sort_order, id');
}

$tracks = $stmt->fetchAll();

respond(true, 'OK', ['tracks' => $tracks]);