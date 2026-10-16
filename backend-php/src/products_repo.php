<?php
require_once __DIR__ . '/db.php';

/** Monta o mesmo formato do ProductDto.java a partir de uma linha de `produtos` + suas tabelas filhas. */
function product_to_dto(array $produto): array
{
    $db = cda3d_db();

    $imgStmt = $db->prepare('SELECT url FROM produto_imagens WHERE produto_id = ? ORDER BY ordem');
    $imgStmt->execute([$produto['id']]);
    $images = array_map(static fn($r) => $r['url'], $imgStmt->fetchAll());

    $colorStmt = $db->prepare('SELECT nome, hex FROM produto_cores WHERE produto_id = ? ORDER BY id');
    $colorStmt->execute([$produto['id']]);
    $colors = array_map(static fn($r) => ['name' => $r['nome'], 'hex' => $r['hex']], $colorStmt->fetchAll());

    $detailStmt = $db->prepare('SELECT label, valor FROM produto_detalhes WHERE produto_id = ? ORDER BY id');
    $detailStmt->execute([$produto['id']]);
    $details = array_map(static fn($r) => ['label' => $r['label'], 'value' => $r['valor']], $detailStmt->fetchAll());

    return [
        'id' => $produto['id'],
        'slug' => $produto['slug'],
        'name' => $produto['nome'],
        'category' => $produto['categoria'],
        'price' => (float) $produto['preco'],
        'compareAtPrice' => $produto['preco_comparativo'] !== null ? (float) $produto['preco_comparativo'] : null,
        'badge' => $produto['badge'],
        'featured' => (bool) $produto['destaque'],
        'tint' => $produto['tint'],
        'icon' => $produto['icon'],
        'images' => $images,
        'colors' => $colors,
        'description' => $produto['descricao'],
        'details' => $details,
    ];
}

function product_find_all(): array
{
    $stmt = cda3d_db()->query('SELECT * FROM produtos ORDER BY criado_em');
    return array_map('product_to_dto', $stmt->fetchAll());
}

function product_find_by_id(string $id): ?array
{
    $stmt = cda3d_db()->prepare('SELECT * FROM produtos WHERE id = ?');
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    return $row ? product_to_dto($row) : null;
}

function product_exists(string $id): bool
{
    $stmt = cda3d_db()->prepare('SELECT 1 FROM produtos WHERE id = ?');
    $stmt->execute([$id]);
    return (bool) $stmt->fetch();
}

function product_slug_taken(string $slug, ?string $excludeId = null): bool
{
    if ($excludeId === null) {
        $stmt = cda3d_db()->prepare('SELECT 1 FROM produtos WHERE slug = ?');
        $stmt->execute([$slug]);
    } else {
        $stmt = cda3d_db()->prepare('SELECT 1 FROM produtos WHERE slug = ? AND id <> ?');
        $stmt->execute([$slug, $excludeId]);
    }
    return (bool) $stmt->fetch();
}

/** Cria (se $id for novo) ou atualiza um produto e todas as suas tabelas filhas, numa transação. */
function product_save(string $id, array $dto): void
{
    $db = cda3d_db();
    $db->beginTransaction();

    try {
        $exists = product_exists($id);

        if ($exists) {
            $stmt = $db->prepare(
                'UPDATE produtos SET slug=?, nome=?, categoria=?, preco=?, preco_comparativo=?, badge=?, destaque=?, tint=?, icon=?, descricao=? WHERE id=?'
            );
            $stmt->execute([
                $dto['slug'], $dto['name'], $dto['category'], $dto['price'],
                $dto['compareAtPrice'] ?? null, $dto['badge'] ?? null, ($dto['featured'] ?? false) ? 1 : 0,
                $dto['tint'], $dto['icon'], $dto['description'], $id,
            ]);
        } else {
            $stmt = $db->prepare(
                'INSERT INTO produtos (id, slug, nome, categoria, preco, preco_comparativo, badge, destaque, tint, icon, descricao) VALUES (?,?,?,?,?,?,?,?,?,?,?)'
            );
            $stmt->execute([
                $id, $dto['slug'], $dto['name'], $dto['category'], $dto['price'],
                $dto['compareAtPrice'] ?? null, $dto['badge'] ?? null, ($dto['featured'] ?? false) ? 1 : 0,
                $dto['tint'], $dto['icon'], $dto['description'],
            ]);
        }

        $db->prepare('DELETE FROM produto_imagens WHERE produto_id = ?')->execute([$id]);
        $imgStmt = $db->prepare('INSERT INTO produto_imagens (produto_id, url, ordem) VALUES (?, ?, ?)');
        foreach (($dto['images'] ?? []) as $ordem => $url) {
            $imgStmt->execute([$id, $url, $ordem]);
        }

        $db->prepare('DELETE FROM produto_cores WHERE produto_id = ?')->execute([$id]);
        $colorStmt = $db->prepare('INSERT INTO produto_cores (produto_id, nome, hex) VALUES (?, ?, ?)');
        foreach (($dto['colors'] ?? []) as $cor) {
            $colorStmt->execute([$id, $cor['name'], $cor['hex']]);
        }

        $db->prepare('DELETE FROM produto_detalhes WHERE produto_id = ?')->execute([$id]);
        $detailStmt = $db->prepare('INSERT INTO produto_detalhes (produto_id, label, valor) VALUES (?, ?, ?)');
        foreach (($dto['details'] ?? []) as $det) {
            $detailStmt->execute([$id, $det['label'], $det['value']]);
        }

        $db->commit();
    } catch (Throwable $e) {
        $db->rollBack();
        throw $e;
    }
}

function product_delete(string $id): void
{
    cda3d_db()->prepare('DELETE FROM produtos WHERE id = ?')->execute([$id]);
}
