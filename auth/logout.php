<?php
session_start();
header('Content-Type: application/json; charset=utf-8');

$_SESSION = [];
session_destroy();

require_once __DIR__ . '/../config/db.php';
respond(true, 'Logged out successfully.');