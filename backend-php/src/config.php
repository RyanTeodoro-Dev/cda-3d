<?php
/**
 * Carrega config.local.php (dev, fora do git) como base e deixa qualquer
 * variável de ambiente do sistema sobrescrever os mesmos valores -- em
 * produção você define as env vars no painel de hospedagem e nem precisa
 * ter um config.local.php lá.
 */

function cda3d_config(): array
{
    static $config = null;
    if ($config !== null) {
        return $config;
    }

    $base = [];
    $localFile = __DIR__ . '/../config.local.php';
    if (is_file($localFile)) {
        $base = require $localFile;
    }

    $env = static fn(string $key, $default = null) => ($_SERVER[$key] ?? getenv($key)) !== false
        ? ($_SERVER[$key] ?? getenv($key))
        : $default;

    $config = [
        'db' => [
            'host' => $env('DB_HOST', $base['db']['host'] ?? 'localhost'),
            'name' => $env('DB_NAME', $base['db']['name'] ?? 'cda3d'),
            'user' => $env('DB_USER', $base['db']['user'] ?? 'root'),
            'pass' => $env('DB_PASS', $base['db']['pass'] ?? ''),
        ],
        'jwt_secret' => $env('JWT_SECRET', $base['jwt_secret'] ?? null),
        'jwt_expiration_minutes' => (int) $env('JWT_EXPIRATION_MINUTES', $base['jwt_expiration_minutes'] ?? 720),
        'admin_username' => $env('ADMIN_USERNAME', $base['admin_username'] ?? null),
        'admin_password' => $env('ADMIN_PASSWORD', $base['admin_password'] ?? null),
        'cors_allowed_origins' => $env('CORS_ALLOWED_ORIGINS', $base['cors_allowed_origins'] ?? 'http://localhost:4200'),
        'app_base_url' => $env('APP_BASE_URL', $base['app_base_url'] ?? 'http://localhost:8080'),
        'melhorenvio_token' => $env('MELHORENVIO_TOKEN', $base['melhorenvio_token'] ?? ''),
        'melhorenvio_base_url' => $env('MELHORENVIO_BASE_URL', $base['melhorenvio_base_url'] ?? 'https://melhorenvio.com.br'),
        'frete_origem_cep' => $env('FRETE_ORIGEM_CEP', $base['frete_origem_cep'] ?? '06763-220'),
        'frete_peso_kg' => (float) $env('FRETE_PESO_KG', $base['frete_peso_kg'] ?? 0.7),
        'frete_comprimento_cm' => (float) $env('FRETE_COMPRIMENTO_CM', $base['frete_comprimento_cm'] ?? 40),
        'frete_altura_cm' => (float) $env('FRETE_ALTURA_CM', $base['frete_altura_cm'] ?? 18),
        'frete_largura_cm' => (float) $env('FRETE_LARGURA_CM', $base['frete_largura_cm'] ?? 25),
        'frete_gratis_a_partir_de' => (float) $env('FRETE_GRATIS_A_PARTIR_DE', $base['frete_gratis_a_partir_de'] ?? 350),
    ];

    if (!$config['jwt_secret'] || !$config['admin_username'] || !$config['admin_password']) {
        http_response_code(500);
        header('Content-Type: application/json');
        echo json_encode(['message' => 'Configuração incompleta no servidor (JWT_SECRET/ADMIN_USERNAME/ADMIN_PASSWORD).']);
        exit;
    }

    return $config;
}
