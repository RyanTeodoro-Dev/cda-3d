<?php
require_once __DIR__ . '/../response.php';
require_once __DIR__ . '/../config.php';

/**
 * Cotação de frete real via Melhor Envio (que já tem contrato com os
 * Correios) -- a API direta dos Correios exige contrato comercial próprio,
 * que essa loja não tem. Porta de MelhorEnvioService.java.
 */
function route_frete_calcular(): void
{
    $body = read_json_body();
    $missing = missing_fields($body, ['cep']);
    if ($missing) {
        api_error('CEP de destino é obrigatório.', 400);
    }

    $destino = preg_replace('/\D/', '', $body['cep']);
    if (strlen($destino) !== 8) {
        api_error('CEP de destino inválido.', 400);
    }

    $quantidade = max(1, (int) ($body['quantidade'] ?? 1));
    $valorDeclarado = isset($body['valorDeclarado']) ? (float) $body['valorDeclarado'] : 0.0;

    $config = cda3d_config();
    $origemCep = preg_replace('/\D/', '', $config['frete_origem_cep']);

    $payload = [
        'from' => ['postal_code' => $origemCep],
        'to' => ['postal_code' => $destino],
        'products' => [[
            'id' => '1',
            'width' => $config['frete_largura_cm'],
            'height' => $config['frete_altura_cm'],
            'length' => $config['frete_comprimento_cm'],
            'weight' => $config['frete_peso_kg'],
            'insurance_value' => $valorDeclarado,
            'quantity' => $quantidade,
        ]],
    ];

    $ch = curl_init(rtrim($config['melhorenvio_base_url'], '/') . '/api/v2/me/shipment/calculate');
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => json_encode($payload),
        CURLOPT_TIMEOUT => 10,
        CURLOPT_HTTPHEADER => [
            'Content-Type: application/json',
            'Accept: application/json',
            'Authorization: Bearer ' . $config['melhorenvio_token'],
            'User-Agent: CDA 3D (contato@cda3d.com.br)',
        ],
    ]);

    $responseBody = curl_exec($ch);
    $curlError = curl_error($ch);
    curl_close($ch);

    if ($responseBody === false || $curlError) {
        api_error('Não foi possível calcular o frete agora. Tente novamente.', 502);
    }

    $items = json_decode($responseBody, true);
    $opcoes = [];

    if (is_array($items)) {
        foreach ($items as $item) {
            $company = $item['company']['name'] ?? '';
            $isCorreios = strcasecmp($company, 'correios') === 0;
            $hasError = !empty($item['error']);

            if ($isCorreios && !$hasError && isset($item['price'])) {
                $opcoes[] = [
                    'servico' => $item['name'] ?? 'Correios',
                    'preco' => (float) $item['price'],
                    'prazoDias' => isset($item['delivery_time']) ? (int) $item['delivery_time'] : null,
                ];
            }
        }
    }

    usort($opcoes, static fn($a, $b) => $a['preco'] <=> $b['preco']);

    $freteGratis = $valorDeclarado >= $config['frete_gratis_a_partir_de'];
    if ($freteGratis) {
        $opcoes = array_map(static function ($o) {
            $o['preco'] = 0.0;
            return $o;
        }, $opcoes);
    }

    json_response($opcoes);
}
