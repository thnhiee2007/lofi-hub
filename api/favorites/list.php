<?php
session_start();
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../../config/db.php';

if (empty($_SESSION['user_id'])) {
    respond(true, 'OK', ['tracks' => [], 'ids' => []]);
}

$db   = getDB();
$stmt = $db->prepare('
    SELECT t.*
    FROM tracks t
    JOIN user_favorites f ON f.track_id = t.id
    WHERE f.user_id = ?
    ORDER BY f.created_at DESC
');
$stmt->execute([$_SESSION['user_id']]);
$tracks = $stmt->fetchAll();

// Trả thêm mảng ids để JS biết track nào đang được fav
$ids = array_column($tracks, 'id');

respond(true, 'OK', ['tracks' => $tracks, 'ids' => array_map('intval', $ids)]);