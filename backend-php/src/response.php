<?php

function json_response($data, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

/** Equivalente ao ApiException+ApiExceptionHandler do backend Java: uma linha, resposta JSON limpa. */
function api_error(string $message, int $status = 400): never
{
    json_response(['message' => $message], $status);
}

/** Lê e decodifica o corpo JSON da requisição; erro 400 se não vier um objeto válido. */
function read_json_body(): array
{
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);
    if (!is_array($data)) {
        api_error('Corpo da requisição inválido.', 400);
    }
    return $data;
}

/** @return string[] lista de campos ausentes/vazios entre os exigidos */
function missing_fields(array $data, array $required): array
{
    $missing = [];
    foreach ($required as $field) {
        if (!isset($data[$field]) || (is_string($data[$field]) && trim($data[$field]) === '')) {
            $missing[] = $field;
        }
    }
    return $missing;
}
