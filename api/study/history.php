<?php
session_start();
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../../config/db.php';

if (empty($_SESSION['user_id'])) {
    respond(true, 'OK', ['sessions' => []]);
}

$db   = getDB();
$stmt = $db->prepare('
    SELECT
        id,
        started_at,
        ended_at,
        duration_seconds,
        completed,
        DATE(started_at) AS study_date
    FROM study_sessions
    WHERE user_id = ?
    ORDER BY started_at DESC
    LIMIT 50
');
$stmt->execute([$_SESSION['user_id']]);

respond(true, 'OK', ['sessions' => $stmt->fetchAll()]);