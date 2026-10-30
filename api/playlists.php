<?php
session_start();
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');

require_once __DIR__ . '/../config/db.php';

$db   = getDB();
$stmt = $db->query('SELECT * FROM playlists ORDER BY id');
$playlists = $stmt->fetchAll();

respond(true, 'OK', ['playlists' => $playlists]);