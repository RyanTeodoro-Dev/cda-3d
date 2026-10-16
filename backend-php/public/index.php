<?php
/** Front controller: toda requisição /api/** cai aqui (ver .htaccess). */

// Só entra em ação com o servidor embutido do PHP (`php -S`, usado em teste
// local) -- deixa ele servir arquivos reais (as fotos em /uploads/) direto,
// do jeito que o .htaccess já faz no Apache de produção antes disso aqui
// rodar. Sem isso, o teste local não replica fielmente a produção.
if (PHP_SAPI === 'cli-server') {
    $requested = __DIR__ . parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
    if ($requested !== __DIR__ . '/index.php' && is_file($requested)) {
        return false;
    }
}

// Nunca mostra erro na tela em produção -- só loga no servidor.
// (equivalente ao server.error.include-stacktrace=never do application.properties)
ini_set('display_errors', '0');
error_reporting(E_ALL);

require_once __DIR__ . '/../src/response.php';
require_once __DIR__ . '/../src/cors.php';

set_exception_handler(static function (Throwable $e): void {
    error_log('[cda3d] Erro não tratado: ' . $e->getMessage() . ' em ' . $e->getFile() . ':' . $e->getLine());
    if (!headers_sent()) {
        http_response_code(500);
        header('Content-Type: application/json; charset=utf-8');
    }
    echo json_encode(['message' => 'Erro interno. Tente novamente em instantes.']);
    exit;
});

apply_cors();

$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$path = rtrim($path, '/');
if ($path === '') {
    $path = '/';
}
$method = $_SERVER['REQUEST_METHOD'];

// ---- rotas públicas ----

if ($method === 'GET' && $path === '/api/categorias') {
    require_once __DIR__ . '/../src/routes/categorias.php';
    route_categorias_listar();
}

if ($method === 'GET' && $path === '/api/produtos') {
    require_once __DIR__ . '/../src/routes/produtos.php';
    route_produtos_listar();
}

if ($method === 'GET' && preg_match('#^/api/produtos/([^/]+)$#', $path, $m)) {
    require_once __DIR__ . '/../src/routes/produtos.php';
    route_produtos_obter($m[1]);
}

if ($method === 'POST' && $path === '/api/auth/login') {
    require_once __DIR__ . '/../src/routes/auth.php';
    route_auth_login();
}

if ($method === 'POST' && $path === '/api/frete/calcular') {
    require_once __DIR__ . '/../src/routes/frete.php';
    route_frete_calcular();
}

// ---- rotas admin (protegidas por JWT) ----

if ($method === 'POST' && $path === '/api/admin/produtos') {
    require_once __DIR__ . '/../src/require_admin.php';
    require_once __DIR__ . '/../src/routes/admin_produtos.php';
    require_admin();
    route_admin_produtos_criar();
}

if ($method === 'PUT' && preg_match('#^/api/admin/produtos/([^/]+)$#', $path, $m)) {
    require_once __DIR__ . '/../src/require_admin.php';
    require_once __DIR__ . '/../src/routes/admin_produtos.php';
    require_admin();
    route_admin_produtos_atualizar($m[1]);
}

if ($method === 'DELETE' && preg_match('#^/api/admin/produtos/([^/]+)$#', $path, $m)) {
    require_once __DIR__ . '/../src/require_admin.php';
    require_once __DIR__ . '/../src/routes/admin_produtos.php';
    require_admin();
    route_admin_produtos_excluir($m[1]);
}

if ($method === 'POST' && $path === '/api/admin/upload') {
    require_once __DIR__ . '/../src/require_admin.php';
    require_once __DIR__ . '/../src/routes/admin_upload.php';
    require_admin();
    route_admin_upload();
}

api_error('Rota não encontrada.', 404);
