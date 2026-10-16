<?php
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../response.php';

function route_categorias_listar(): void
{
    $stmt = cda3d_db()->query('SELECT id, nome, icon, foto FROM categorias ORDER BY ordem');
    $rows = $stmt->fetchAll();

    $categorias = array_map(static fn($r) => [
        'id' => $r['id'],
        'name' => $r['nome'],
        'icon' => $r['icon'],
        'photo' => $r['foto'],
    ], $rows);

    json_response($categorias);
}
