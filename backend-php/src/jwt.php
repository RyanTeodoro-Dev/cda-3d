<?php
/**
 * JWT mínimo (HS256), sem biblioteca externa -- shared hosting nem sempre
 * tem Composer disponível, então preferimos zero dependências. Mesma ideia
 * do JwtService.java que ele substitui: token simples pro admin único,
 * sem refresh token nem claims extras.
 */

function jwt_base64url_encode(string $data): string
{
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function jwt_base64url_decode(string $data): string|false
{
    $padded = str_pad($data, strlen($data) % 4 === 0 ? strlen($data) : strlen($data) + (4 - strlen($data) % 4), '=');
    return base64_decode(strtr($padded, '-_', '+/'));
}

function jwt_encode(array $payload, string $secret): string
{
    $header = jwt_base64url_encode(json_encode(['typ' => 'JWT', 'alg' => 'HS256']));
    $body = jwt_base64url_encode(json_encode($payload));
    $signature = jwt_base64url_encode(hash_hmac('sha256', "$header.$body", $secret, true));
    return "$header.$body.$signature";
}

/** Retorna o payload (array) se o token for válido e não estiver expirado, senão null. */
function jwt_decode(string $token, string $secret): ?array
{
    $parts = explode('.', $token);
    if (count($parts) !== 3) {
        return null;
    }
    [$header, $body, $signature] = $parts;

    $expected = jwt_base64url_encode(hash_hmac('sha256', "$header.$body", $secret, true));
    if (!hash_equals($expected, $signature)) {
        return null;
    }

    $payload = json_decode(jwt_base64url_decode($body), true);
    if (!is_array($payload)) {
        return null;
    }

    if (isset($payload['exp']) && time() >= $payload['exp']) {
        return null;
    }

    return $payload;
}
