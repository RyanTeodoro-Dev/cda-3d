<?php
require_once __DIR__ . '/../response.php';
require_once __DIR__ . '/../config.php';
require_once __DIR__ . '/admin_produtos.php'; // uuid_v4()

const UPLOAD_EXTENSOES_PERMITIDAS = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
const UPLOAD_MAX_BYTES = 10 * 1024 * 1024; // 10MB, mesmo limite do backend Java

function route_admin_upload(): void
{
    if (!isset($_FILES['file']) || $_FILES['file']['error'] === UPLOAD_ERR_NO_FILE) {
        api_error('Envie um arquivo.', 400);
    }

    $file = $_FILES['file'];

    if ($file['error'] !== UPLOAD_ERR_OK) {
        api_error('Falha no envio do arquivo.', 400);
    }

    if ($file['size'] > UPLOAD_MAX_BYTES) {
        api_error('Arquivo muito grande (máximo 10MB).', 400);
    }

    $extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    if (!in_array($extension, UPLOAD_EXTENSOES_PERMITIDAS, true)) {
        api_error('Formato de imagem não suportado. Use JPG, PNG, WEBP ou GIF.', 400);
    }

    // Confere o conteúdo de verdade (magic bytes), não só a extensão/Content-Type
    // que o cliente manda -- os dois são fáceis de falsificar.
    $mime = mime_content_type($file['tmp_name']);
    if (!$mime || !str_starts_with($mime, 'image/')) {
        api_error('O arquivo enviado não é uma imagem válida.', 400);
    }

    $uploadDir = __DIR__ . '/../../public/uploads';
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0755, true);
    }

    $filename = uuid_v4() . '.' . $extension;
    $destination = $uploadDir . '/' . $filename;

    if (!move_uploaded_file($file['tmp_name'], $destination)) {
        api_error('Não foi possível salvar o arquivo.', 500);
    }

    $baseUrl = rtrim(cda3d_config()['app_base_url'], '/');
    json_response(['url' => "$baseUrl/uploads/$filename"]);
}
