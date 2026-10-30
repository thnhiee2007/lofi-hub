<?php
session_start();
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../../config/db.php';

if (empty($_SESSION['user_id'])) {
    respond(false, 'Not logged in.');
}

$db     = getDB();
$userId = (int)$_SESSION['user_id'];

// Tổng tracks đã nghe
$total = $db->prepare('SELECT COUNT(*) FROM play_history WHERE user_id = ?');
$total->execute([$userId]);
$totalPlays = (int)$total->fetchColumn();

// Nghe hôm nay
$today = $db->prepare(
    'SELECT COUNT(*) FROM play_history WHERE user_id = ? AND DATE(played_at) = CURDATE()'
);
$today->execute([$userId]);
$todayPlays = (int)$today->fetchColumn();

// Số ngày active
$days = $db->prepare(
    'SELECT COUNT(DISTINCT DATE(played_at)) FROM play_history WHERE user_id = ?'
);
$days->execute([$userId]);
$activeDays = (int)$days->fetchColumn();

// Genre breakdown
$genres = $db->prepare('
    SELECT genre, COUNT(*) AS count
    FROM play_history
    WHERE user_id = ? AND genre IS NOT NULL
    GROUP BY genre
    ORDER BY count DESC
');
$genres->execute([$userId]);
$genreData = $genres->fetchAll();

// Top 5 tracks
$topTracks = $db->prepare('
    SELECT t.title, t.artist, COUNT(*) AS count
    FROM play_history ph
    JOIN tracks t ON t.id = ph.track_id
    WHERE ph.user_id = ?
    GROUP BY ph.track_id
    ORDER BY count DESC
    LIMIT 5
');
$topTracks->execute([$userId]);
$topData = $topTracks->fetchAll();

// Study time tổng
$studyTime = $db->prepare('
    SELECT COALESCE(SUM(duration_seconds), 0) AS total
    FROM study_sessions
    WHERE user_id = ?
');
$studyTime->execute([$userId]);
$totalStudy = (int)$studyTime->fetchColumn();

// Study sessions 7 ngày gần nhất (cho biểu đồ)
$studyWeek = $db->prepare('
    SELECT DATE(started_at) AS day,
           SUM(duration_seconds) AS seconds
    FROM study_sessions
    WHERE user_id = ?
      AND started_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
    GROUP BY DATE(started_at)
    ORDER BY day ASC
');
$studyWeek->execute([$userId]);
$studyWeekData = $studyWeek->fetchAll();

respond(true, 'OK', [
    'total_plays'   => $totalPlays,
    'today_plays'   => $todayPlays,
    'active_days'   => $activeDays,
    'total_study'   => $totalStudy,
    'genres'        => $genreData,
    'top_tracks'    => $topData,
    'study_week'    => $studyWeekData,
]);