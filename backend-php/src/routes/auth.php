<?php
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../jwt.php';
require_once __DIR__ . '/../config.php';
require_once __DIR__ . '/../response.php';
require_once __DIR__ . '/../RateLimiter.php';

/** Atrás de proxy/load balancer, o IP real vem no X-Forwarded-For (senão todo mundo conta como o IP do proxy). */
function client_ip(): string
{
    $forwarded = $_SERVER['HTTP_X_FORWARDED_FOR'] ?? '';
    if ($forwarded !== '') {
        return trim(explode(',', $forwarded)[0]);
    }
    return $_SERVER['REMOTE_ADDR'] ?? 'desconhecido';
}

function route_auth_login(): void
{
    $ip = client_ip();

    if (RateLimiter::isBlocked($ip)) {
        api_error('Muitas tentativas. Aguarde alguns minutos e tente de novo.', 429);
    }

    $body = read_json_body();
    $missing = missing_fields($body, ['username', 'password']);
    if ($missing) {
        api_error('Usuário e senha são obrigatórios.', 400);
    }

    $username = trim($body['username']);

    $stmt = cda3d_db()->prepare('SELECT id, username, senha_hash FROM admin_usuarios WHERE username = ?');
    $stmt->execute([$username]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($body['password'], $user['senha_hash'])) {
        RateLimiter::registerFailure($ip);
        api_error('Usuário ou senha inválidos.', 401);
    }

    RateLimiter::registerSuccess($ip);

    $config = cda3d_config();
    $token = jwt_encode([
        'sub' => $user['username'],
        'iat' => time(),
        'exp' => time() + $config['jwt_expiration_minutes'] * 60,
    ], $config['jwt_secret']);

    json_response(['token' => $token]);
}
