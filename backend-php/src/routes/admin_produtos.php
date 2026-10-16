<?php
require_once __DIR__ . '/../products_repo.php';
require_once __DIR__ . '/../response.php';

function uuid_v4(): string
{
    $data = random_bytes(16);
    $data[6] = chr(ord($data[6]) & 0x0f | 0x40);
    $data[8] = chr(ord($data[8]) & 0x3f | 0x80);
    return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($data), 4));
}

/** Mesma validação do ProductDto.java (@NotBlank/@NotNull). */
function validate_product_dto(array $dto): void
{
    $required = ['slug', 'name', 'category', 'tint', 'icon', 'description'];
    $missing = missing_fields($dto, $required);

    if (!isset($dto['price']) || !is_numeric($dto['price'])) {
        $missing[] = 'price';
    }

    if ($missing) {
        api_error('Campos obrigatórios ausentes: ' . implode(', ', $missing), 400);
    }

    // images/colors/details são opcionais, mas se vierem, têm que ser listas
    // (senão o foreach lá na frente quebraria com um erro 500 feio em vez
    // de uma resposta 400 limpa pra um corpo de requisição malformado).
    foreach (['images', 'colors', 'details'] as $listField) {
        if (isset($dto[$listField]) && !is_array($dto[$listField])) {
            api_error("Campo '$listField' precisa ser uma lista.", 400);
        }
    }

    foreach (($dto['colors'] ?? []) as $cor) {
        if (!is_array($cor) || !isset($cor['name'], $cor['hex'])) {
            api_error("Cada cor precisa ter 'name' e 'hex'.", 400);
        }
    }

    foreach (($dto['details'] ?? []) as $det) {
        if (!is_array($det) || !isset($det['label'], $det['value'])) {
            api_error("Cada detalhe precisa ter 'label' e 'value'.", 400);
        }
    }

    foreach (($dto['images'] ?? []) as $img) {
        if (!is_string($img)) {
            api_error('Cada imagem precisa ser uma URL (texto).', 400);
        }
    }
}

function route_admin_produtos_criar(): void
{
    $dto = read_json_body();
    validate_product_dto($dto);

    if (product_slug_taken($dto['slug'])) {
        api_error('Já existe um produto com esse slug: ' . $dto['slug'], 409);
    }

    $id = uuid_v4();
    product_save($id, $dto);
    json_response(product_find_by_id($id), 201);
}

function route_admin_produtos_atualizar(string $id): void
{
    if (!product_exists($id)) {
        api_error('Produto não encontrado.', 404);
    }

    $dto = read_json_body();
    validate_product_dto($dto);

    if (product_slug_taken($dto['slug'], $id)) {
        api_error('Já existe um produto com esse slug: ' . $dto['slug'], 409);
    }

    product_save($id, $dto);
    json_response(product_find_by_id($id));
}

function route_admin_produtos_excluir(string $id): void
{
    if (!product_exists($id)) {
        api_error('Produto não encontrado.', 404);
    }
    product_delete($id);
    http_response_code(204);
    exit;
}
