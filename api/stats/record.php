<?php
session_start();
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../../config/db.php';

if (empty($_SESSION['user_id'])) {
    respond(true, 'Not logged in, skip.');
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(false, 'Method not allowed.');
}

$body    = json_decode(file_get_contents('php://input'), true) ?? [];
$trackId = (int)($body['track_id'] ?? 0);
$genre   = trim($body['genre']    ?? '');

if (!$trackId) respond(false, 'Missing track_id.');

$db = getDB();
$db->prepare('INSERT INTO play_history (user_id, track_id, genre) VALUES (?, ?, ?)')
   ->execute([$_SESSION['user_id'], $trackId, $genre ?: null]);

respond(true, 'Recorded.');