<?php

define('DB_HOST', 'localhost');
define('DB_NAME', 'lofi_hub');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_CHARSET', 'utf8mb4');

function getDB(): PDO {

    static $pdo = null;

    if ($pdo === null) {

        $dsn = sprintf(
            'mysql:host=%s;dbname=%s;charset=%s',
            DB_HOST,
            DB_NAME,
            DB_CHARSET
        );

        $options = [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ];

        try {

            $pdo = new PDO(
                $dsn,
                DB_USER,
                DB_PASS,
                $options
            );

        } catch (PDOException $e) {

            http_response_code(500);

            echo json_encode([
                'success' => false,
                'message' => $e->getMessage()
            ]);

            exit;
        }
    }

    return $pdo;
}

function respond(
    bool $success,
    string $message,
    array $data = []
): void {

    header('Content-Type: application/json; charset=utf-8');

    echo json_encode(array_merge(
        [
            'success' => $success,
            'message' => $message
        ],
        $data
    ));

    exit;
}