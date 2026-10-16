<?php
require_once __DIR__ . '/jwt.php';
require_once __DIR__ . '/response.php';
require_once __DIR__ . '/config.php';

/**
 * Equivalente ao JwtAuthFilter + `.authenticated()` do SecurityConfig.java:
 * todo endpoint /api/admin/** chama isso antes de fazer qualquer coisa.
 * Encerra a requisição com 401 se o token faltar, for inválido ou tiver
 * expirado; devolve o username do token se estiver tudo certo.
 */
function require_admin(): string
{
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? '';

    // Em algumas configs de Apache/PHP-FPM o header Authorization some de
    // $_SERVER; apache_request_headers() é o fallback pra esses casos.
    if ($header === '' && function_exists('apache_request_headers')) {
        $headers = apache_request_headers();
        $header = $headers['Authorization'] ?? $headers['authorization'] ?? '';
    }

    if (!str_starts_with($header, 'Bearer ')) {
        api_error('Não autenticado.', 401);
    }

    $token = substr($header, 7);
    $payload = jwt_decode($token, cda3d_config()['jwt_secret']);

    if ($payload === null || !isset($payload['sub'])) {
        api_error('Token inválido ou expirado.', 401);
    }

    return $payload['sub'];
}
