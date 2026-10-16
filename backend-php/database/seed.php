<?php
/**
 * Popula o banco com o catálogo real da CDA 3D (portado de DataSeeder.java)
 * e o usuário admin único. Idempotente: só roda se as tabelas ainda
 * estiverem vazias. Rodar uma vez via CLI: `php database/seed.php`
 */

require_once __DIR__ . '/../src/db.php';
require_once __DIR__ . '/../src/config.php';
require_once __DIR__ . '/../src/products_repo.php';

const IMG = '/img/produtos';
const CAT_IMG = '/img/categorias';

function seed_categorias(PDO $db): void
{
    $count = (int) $db->query('SELECT COUNT(*) c FROM categorias')->fetch()['c'];
    if ($count > 0) {
        echo "Categorias já seedadas, pulando.\n";
        return;
    }

    $categorias = [
        ['miniaturas', 'Miniaturas', 'ri-user-3-line', CAT_IMG . '/miniaturas.jpg'],
        ['decoracao', 'Decoração', 'ri-sparkling-2-line', CAT_IMG . '/decoracao.jpg'],
        ['organizadores', 'Organizadores', 'ri-archive-2-line', CAT_IMG . '/organizadores.jpg'],
        ['utilidades', 'Utilidades', 'ri-tools-line', CAT_IMG . '/utilidades.jpg'],
        ['personalizados', 'Personalizados', 'ri-magic-line', CAT_IMG . '/personalizados.jpg'],
        ['casa-jardim', 'Casa & Jardim', 'ri-plant-line', CAT_IMG . '/casa-jardim.jpg'],
        ['brinquedos', 'Brinquedos', 'ri-bear-smile-line', CAT_IMG . '/brinquedos.jpg'],
    ];

    $stmt = $db->prepare('INSERT INTO categorias (id, nome, icon, foto, ordem) VALUES (?, ?, ?, ?, ?)');
    foreach ($categorias as $i => $c) {
        $stmt->execute([...$c, $i + 1]);
    }
    echo count($categorias) . " categorias inseridas.\n";
}

function seed_admin(PDO $db): void
{
    $count = (int) $db->query('SELECT COUNT(*) c FROM admin_usuarios')->fetch()['c'];
    if ($count > 0) {
        echo "Admin já seedado, pulando.\n";
        return;
    }

    $config = cda3d_config();
    $hash = password_hash($config['admin_password'], PASSWORD_BCRYPT);
    $db->prepare('INSERT INTO admin_usuarios (username, senha_hash) VALUES (?, ?)')
        ->execute([$config['admin_username'], $hash]);
    echo "Admin '{$config['admin_username']}' inserido.\n";
}

/** @return array{id:string,slug:string,name:string,category:string,price:float,compareAtPrice:?float,badge:?string,featured:bool,tint:string,icon:string,description:string,images:string[],colors:array,details:array} */
function p(string $id, string $slug, string $name, string $category, float $price, ?float $compareAtPrice, ?string $badge, bool $featured, string $tint, string $icon, string $description, array $images, array $colors, array $details): array
{
    return compact('id', 'slug', 'name', 'category', 'price', 'compareAtPrice', 'badge', 'featured', 'tint', 'icon', 'description', 'images', 'colors', 'details');
}

function c(string $name, string $hex): array
{
    return ['name' => $name, 'hex' => $hex];
}

function d(string $label, string $value): array
{
    return ['label' => $label, 'value' => $value];
}

function seed_produtos(PDO $db): void
{
    $count = (int) $db->query('SELECT COUNT(*) c FROM produtos')->fetch()['c'];
    if ($count > 0) {
        echo "Produtos já seedados, pulando.\n";
        return;
    }

    $produtos = [
        p('p1', 'miniatura-harry-potter', 'Miniatura Harry Potter', 'miniaturas', 129.0, 184.3, null, true, '#fdf3df', 'ri-magic-line',
            'Miniatura personagem inspirada em Harry Potter, impressa em 3D com excelente qualidade e acabamento.',
            [IMG . '/harry-potter-1.png', IMG . '/harry-potter-2.png', IMG . '/harry-potter-3.png'], [],
            [d('Altura', '22 cm'), d('Fotos', 'Fotos reais do produto')]),

        p('p2', 'miniatura-hello-kitty', 'Miniatura Hello Kitty', 'miniaturas', 75.0, 187.5, null, false, '#eaf3ff', 'ri-magic-line',
            'Miniatura personagem inspirada em Hello Kitty, impressa em 3D com excelente qualidade e acabamento.',
            [IMG . '/hello-kitty-1.png'], [],
            [d('Altura', '25 cm'), d('Fotos', 'Fotos reais do produto')]),

        p('p3', 'miniatura-venom', 'Miniatura Venom', 'miniaturas', 54.0, 77.14, null, false, '#efefef', 'ri-magic-line',
            'Miniatura personagem inspirada no Venom, impressa em 3D com excelente qualidade e acabamento.',
            [IMG . '/venom-1.png', IMG . '/venom-2.png'], [],
            [d('Altura', '16 cm'), d('Fotos', 'Fotos reais do produto')]),

        p('p4', 'miniatura-o-mascara', 'Miniatura O Máskara', 'miniaturas', 85.0, null, null, false, '#eaf6ee', 'ri-magic-line',
            'Miniatura personagem inspirada em O Máskara, impressa em 3D com excelente qualidade e acabamento.',
            [IMG . '/mascara-1.png'], [],
            [d('Altura', '15 cm'), d('Fotos', 'Fotos reais do produto')]),

        p('p5', 'miniatura-homem-aranha', 'Miniatura Homem-Aranha', 'miniaturas', 85.9, 214.75, null, false, '#eaf3ff', 'ri-magic-line',
            'Miniatura personagem inspirada no Homem-Aranha, impressa em 3D com excelente qualidade e acabamento.',
            [IMG . '/homem-aranha-1.png', IMG . '/homem-aranha-2.png'], [],
            [d('Altura', '23 cm'), d('Fotos', 'Fotos reais do produto')]),

        p('p6', 'miniatura-monstros-sa', 'Miniatura Monstros S.A.', 'miniaturas', 120.0, 171.43, null, false, '#efeafb', 'ri-magic-line',
            'Miniatura personagem inspirada em Monstros S.A., impressa em 3D com excelente qualidade e acabamento.',
            [IMG . '/monstros-sa-1.png', IMG . '/monstros-sa-2.png'], [],
            [d('Altura', '25 cm'), d('Fotos', 'Fotos reais do produto')]),

        p('p7', 'miniatura-star-wars', 'Miniatura Star Wars', 'miniaturas', 155.0, null, null, false, '#eaf6ee', 'ri-magic-line',
            'Miniatura personagem inspirada em Star Wars, impressa em 3D com excelente qualidade e acabamento.',
            [IMG . '/star-wars-grogu-1.png', IMG . '/star-wars-grogu-2.png'], [],
            [d('Altura', '24 cm'), d('Fotos', 'Fotos reais do produto')]),

        p('p8', 'pikachu-natalino', 'Pikachu Natalino', 'miniaturas', 149.0, 372.5, 'Novo', true, '#fdecec', 'ri-magic-line',
            'Pikachu em versão natalina, impresso em 3D com excelente qualidade e acabamento.',
            [IMG . '/pikachu-natalino-1.png', IMG . '/pikachu-natalino-2.png'], [],
            [d('Altura', '22 cm'), d('Fotos', 'Fotos reais do produto')]),

        p('p9', 'porta-escova-blocos', 'Porta-Escova Blocos de Montar', 'utilidades', 45.0, 112.5, null, false, '#fdecec', 'ri-tools-line',
            'Porta-escova de dentes com design inspirado em blocos de montar, ideal para organização e decoração do banheiro.',
            [IMG . '/porta-escova-blocos-1.png', IMG . '/porta-escova-blocos-2.png', IMG . '/porta-escova-blocos-3.png'],
            [c('Amarelo', '#FFC107'), c('Azul', '#1E88E5'), c('Verde', '#43A047'), c('Vermelho', '#E53935')],
            [d('Dimensões', '7 cm de altura e 5 cm de largura')]),

        p('p10', 'porta-canetas-gatinho', 'Porta-Canetas Gatinho', 'organizadores', 35.0, 50.0, null, true, '#fdf3df', 'ri-archive-2-line',
            'Porta-canetas com design de gatinho, ideal para organizar canetas, pincéis, lápis e outros objetos.',
            [IMG . '/porta-canetas-gatinho-1.png'],
            [c('Marrom', '#8B5E3C'), c('Branco', '#FFFFFF')],
            [d('Dimensões', '12 cm de altura e 8,4 cm de largura')]),

        p('p11', 'suporte-controle-headset', 'Suporte para Controle e Headset', 'utilidades', 65.0, null, null, false, '#eaf3ff', 'ri-gamepad-line',
            'Suporte para controles e headset, ideal para organização do setup gamer.',
            [IMG . '/suporte-controle-headset-1.png', IMG . '/suporte-controle-headset-2.png'], [],
            [d('Altura', '24 cm')]),

        p('p12', 'mao-do-grinch', 'Mão do Grinch', 'decoracao', 115.0, 287.5, null, true, '#eaf6ee', 'ri-sparkling-2-line',
            'Modelo inspirado na mão do Grinch, ideal para decoração de Natal.',
            [IMG . '/mao-do-grinch-1.png'], [],
            [d('Dimensões', '33 cm de altura e 15 cm de largura'), d('Observação', 'Vendido somente com a mão do Grinch, sem a bola decorativa')]),

        p('p13', 'krusty-simpsons', 'Krusty (Os Simpsons)', 'miniaturas', 125.0, 178.6, null, false, '#efeafb', 'ri-magic-line',
            'Personagem inspirado no Krusty, de Os Simpsons, com pintura em detalhes e cores vibrantes. Ideal para decoração e colecionadores.',
            [IMG . '/krusty-1.png'], [],
            [d('Altura', '26 cm')]),

        p('p14', 'porta-papel-toalha', 'Porta Papel-Toalha', 'utilidades', 65.0, 92.86, null, false, '#f5f6fb', 'ri-tools-line',
            'Suporte para papel-toalha com design moderno e funcional, ideal para organização da cozinha.',
            [IMG . '/porta-papel-toalha-1.png'],
            [c('Branco', '#FFFFFF'), c('Preto', '#1A1A1A')],
            [d('Altura', '25 cm')]),

        p('p15', 'soldado-decorativo', 'Soldado Decorativo', 'decoracao', 29.9, null, null, false, '#fdecec', 'ri-sparkling-2-line',
            'Soldado decorativo com design moderno, ideal para decoração e presentes.',
            [IMG . '/soldado-decorativo-1.png', IMG . '/soldado-decorativo-2.png'],
            [c('Vermelho', '#E53935'), c('Verde', '#43A047')],
            [d('Altura', '15 cm')]),

        p('p16', 'boneco-alienigena', 'Boneco Alienígena', 'miniaturas', 139.0, 347.5, null, false, '#eaf6ee', 'ri-magic-line',
            'Boneco de alienígena com design divertido e pintura em detalhes e cores vibrantes. Ideal para decoração e colecionadores.',
            [IMG . '/alienigena-1.png', IMG . '/alienigena-2.png'], [],
            [d('Altura', '25 cm')]),

        p('p17', 'et-extraterrestre', 'E.T. — O Extraterrestre', 'miniaturas', 79.0, 112.86, null, false, '#f5f0e6', 'ri-magic-line',
            'Personagem inspirado no E.T. – O Extraterrestre, com pintura em detalhes e cores vibrantes. Ideal para decoração e colecionadores.',
            [IMG . '/et-1.png', IMG . '/et-2.png'], [],
            [d('Altura', '20 cm')]),

        p('p18', 'vaso-com-flores', 'Vaso com Flores Decorativas', 'casa-jardim', 115.0, 287.5, null, true, '#fdf3df', 'ri-plant-line',
            'Vaso com 8 flores decorativas em diferentes cores, ideal para decoração e presentes.',
            [IMG . '/vaso-flores-1.png', IMG . '/vaso-flores-2.png'],
            [
                c('Rosa', '#EF5DA8'),
                c('Vermelha', '#E53935'),
                c('Sortida', 'linear-gradient(135deg, #EF5DA8 50%, #FFC107 50%)'),
                c('Rosas + Brancas', 'linear-gradient(135deg, #EF5DA8 50%, #FFFFFF 50%)'),
                c('Vermelhas + Brancas', 'linear-gradient(135deg, #E53935 50%, #FFFFFF 50%)'),
            ],
            [d('Conteúdo', '1 vaso + 8 flores decorativas'), d('Altura', '20 cm')]),

        p('p19', 'pote-decorativo-lacos', 'Pote Decorativo com Laços', 'organizadores', 65.0, null, null, true, '#fdecec', 'ri-archive-2-line',
            'Pote decorativo com laços, ideal para organização e decoração.',
            [IMG . '/pote-lacos-1.png', IMG . '/pote-lacos-2.png'],
            [c('Rosa', '#EF5DA8'), c('Azul', '#4CC9F0'), c('Vermelho', '#E53935')],
            [d('Dimensões', '12 cm de altura e 12 cm de largura')]),

        p('p20', 'letras-decorativas-iniciais', 'Letras Decorativas (Iniciais)', 'personalizados', 65.0, 162.5, null, true, '#f5f6fb', 'ri-magic-line',
            'Letras decorativas com as iniciais do seu casal ou família, ideal para decoração e presentes.',
            [IMG . '/letras-coracao-1.png'], [],
            [d('Dimensões', '20 cm de altura e 10 cm de largura'), d('Observação', 'Mande as iniciais desejadas no chat após a compra')]),

        p('p21', 'estrela-decorativa', 'Estrela Decorativa', 'decoracao', 35.0, 50.0, null, false, '#fbe4f0', 'ri-sparkling-2-line',
            'Estrela decorativa em formato moderno, ideal para decoração e presentes.',
            [IMG . '/estrela-decorativa-1.png', IMG . '/estrela-decorativa-2.png'], [],
            [d('Largura', '10 cm')]),

        p('p22', 'suporte-controle-caveira', 'Suporte para Controle Caveira', 'utilidades', 40.0, null, null, false, '#eaf3ff', 'ri-gamepad-line',
            'Suporte para controle com design inspirado em crânio, ideal para organização e decoração do setup.',
            [IMG . '/suporte-controle-caveira-1.png'], [],
            [d('Dimensões', '12 cm de largura e 9 cm de altura')]),

        p('p23', 'capivara-articulada', 'Capivara Articulada', 'brinquedos', 29.0, 72.5, null, false, '#fdf3df', 'ri-puzzle-line',
            'Modelo de capivara articulada, peça divertida e decorativa. Ideal para decoração, coleção e presentes.',
            [IMG . '/capivara-articulada-1.png'], [],
            [d('Dimensões', '6 cm de largura e 5,5 cm de altura')]),

        p('p24', 'polvo-articulado', 'Polvo Articulado', 'brinquedos', 15.0, 21.43, null, false, '#fdecec', 'ri-puzzle-line',
            'Polvo articulado com partes móveis, design divertido e detalhado. Ideal para decoração, coleção e presentes.',
            [IMG . '/polvo-articulado-1.png', IMG . '/polvo-articulado-2.png'], [],
            [d('Dimensões', '5,5 cm de largura e 2,2 cm de altura')]),

        p('p25', 'rena-de-natal', 'Rena de Natal', 'decoracao', 25.0, null, null, false, '#f5ede0', 'ri-sparkling-2-line',
            'Boneco de rena com detalhes decorativos, ideal para decoração e presentes.',
            [IMG . '/rena-natal-1.png', IMG . '/rena-natal-2.png', IMG . '/rena-natal-3.png'], [],
            [d('Altura', '6 cm'), d('Tamanhos', 'Pequeno e grande')]),

        p('p26', 'porta-absorvente-floral', 'Porta-Absorvente Floral', 'organizadores', 35.0, 87.5, null, false, '#fbe4f0', 'ri-archive-2-line',
            'Porta-absorvente com design delicado e detalhes de flores, prático para organização do banheiro.',
            [IMG . '/porta-absorvente-floral-1.png'], [],
            [d('Dimensões', '9 cm de largura e 4,5 cm de altura')]),

        p('p27', 'kit-bolas-natal', 'Kit Bolas Decorativas de Natal', 'decoracao', 125.0, 178.57, null, false, '#fdecec', 'ri-sparkling-2-line',
            'Kit com 8 bolas decorativas, design moderno com detalhes variados. Ideal para decoração de Natal.',
            [IMG . '/kit-bolas-natal-1.png'], [],
            [d('Dimensões', '6 cm de largura e 7 cm de altura (cada bola)')]),

        p('p28', 'cubo-infinito-fidget', 'Cubo Infinito (Fidget Toy)', 'brinquedos', 15.0, null, null, true, '#eaf3ff', 'ri-puzzle-line',
            'Cubo articulado com partes móveis, ideal para aliviar o estresse e manter as mãos ocupadas.',
            [IMG . '/cubo-infinito-1.png', IMG . '/cubo-infinito-2.png', IMG . '/cubo-infinito-3.png'],
            [c('Azul claro', '#4CC9F0'), c('Azul escuro', '#1B2957')],
            [d('Tamanho', '10 cm, formato quadrado')]),
    ];

    foreach ($produtos as $produto) {
        $id = $produto['id'];
        unset($produto['id']);
        product_save($id, $produto);
    }

    echo count($produtos) . " produtos inseridos.\n";
}

$db = cda3d_db();
seed_categorias($db);
seed_admin($db);
seed_produtos($db);
echo "Seed concluído.\n";
