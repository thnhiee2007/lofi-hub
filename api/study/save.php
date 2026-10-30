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

$body      = json_decode(file_get_contents('php://input'), true) ?? [];
$startedAt = trim($body['started_at'] ?? '');
$endedAt   = trim($body['ended_at']   ?? '');
$duration  = (int)($body['duration_seconds'] ?? 0);
$completed = (int)($body['completed']        ?? 0);

if (!$startedAt || !$duration) {
    respond(false, 'Missing data.');
}

$db = getDB();
$db->prepare('
    INSERT INTO study_sessions (user_id, started_at, ended_at, duration_seconds, completed)
    VALUES (?, ?, ?, ?, ?)
')->execute([$_SESSION['user_id'], $startedAt, $endedAt ?: null, $duration, $completed]);

respond(true, 'Session saved.');