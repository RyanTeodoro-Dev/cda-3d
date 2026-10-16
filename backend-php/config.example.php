<?php
/**
 * Modelo de configuração -- copie este arquivo para `config.local.php`
 * (nunca comitado, ver .gitignore) e preencha com os valores reais.
 *
 * Em produção, prefira definir os mesmos valores como variável de ambiente
 * no painel de hospedagem (se disponível) em vez de um arquivo; quando a
 * env var existir, ela tem prioridade sobre o que estiver aqui.
 */
return [
    'db' => [
        'host' => 'localhost',
        'name' => 'cda3d',
        'user' => 'root',
        'pass' => '',
    ],

    // String longa e aleatória -- gere uma nova para produção, nunca reuse a de dev.
    'jwt_secret' => 'troque-por-um-segredo-longo-e-aleatorio',
    'jwt_expiration_minutes' => 720,

    // Único usuário admin do painel.
    'admin_username' => 'cda3d-adm',
    'admin_password' => 'troque-esta-senha',

    // Domínio(s) do frontend que podem chamar esta API (separados por vírgula).
    'cors_allowed_origins' => 'http://localhost:4200',

    // URL pública desta própria API (usada para montar o link das fotos enviadas).
    'app_base_url' => 'http://localhost:8080',

    // Melhor Envio -- cotação de frete real.
    'melhorenvio_token' => '',
    'melhorenvio_base_url' => 'https://melhorenvio.com.br',
    'frete_origem_cep' => '06763-220',
    'frete_peso_kg' => 0.7,
    'frete_comprimento_cm' => 40,
    'frete_altura_cm' => 18,
    'frete_largura_cm' => 25,
    'frete_gratis_a_partir_de' => 350,
];
