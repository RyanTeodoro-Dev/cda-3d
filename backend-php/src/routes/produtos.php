<?php
require_once __DIR__ . '/../products_repo.php';
require_once __DIR__ . '/../response.php';

function route_produtos_listar(): void
{
    json_response(product_find_all());
}

function route_produtos_obter(string $id): void
{
    $produto = product_find_by_id($id);
    if (!$produto) {
        api_error('Produto não encontrado.', 404);
    }
    json_response($produto);
}
