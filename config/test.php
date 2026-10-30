<?php
try {
    $pdo = new PDO("mysql:host=localhost;dbname=lofi_hub;charset=utf8mb4", "root", "");
    echo "Kết nối thành công";
} catch (PDOException $e) {
    echo "Lỗi: " . $e->getMessage();
}