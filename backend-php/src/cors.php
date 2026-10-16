<?php
require_once __DIR__ . '/config.php';

/** Mesma lógica do CorsConfigurationSource do SecurityConfig.java: lista de origens exatas, sem coringa. */
function apply_cors(): void
{
    $allowed = array_map('trim', explode(',', cda3d_config()['cors_allowed_origins']));
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';

    if ($origin !== '' && in_array($origin, $allowed, true)) {
        header("Access-Control-Allow-Origin: $origin");
        header('Vary: Origin');
        header('Access-Control-Allow-Credentials: true');
    }

    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization');
    header('Access-Control-Max-Age: 86400');

    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}
