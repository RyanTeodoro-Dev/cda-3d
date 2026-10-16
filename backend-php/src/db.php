<?php
require_once __DIR__ . '/config.php';

function cda3d_db(): PDO
{
    static $pdo = null;
    if ($pdo !== null) {
        return $pdo;
    }

    $db = cda3d_config()['db'];
    $dsn = "mysql:host={$db['host']};dbname={$db['name']};charset=utf8mb4";

    try {
        $pdo = new PDO($dsn, $db['user'], $db['pass'], [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    } catch (PDOException $e) {
        error_log('[cda3d] Falha ao conectar no banco: ' . $e->getMessage());
        http_response_code(500);
        header('Content-Type: application/json');
        echo json_encode(['message' => 'Não foi possível conectar ao banco de dados.']);
        exit;
    }

    return $pdo;
}
