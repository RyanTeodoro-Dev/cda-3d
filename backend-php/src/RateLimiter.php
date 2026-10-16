<?php
require_once __DIR__ . '/db.php';

/**
 * Bloqueio de força bruta no login por IP -- mesma regra do
 * LoginRateLimiter.java (5 tentativas / 15 min), só que guardado numa
 * tabela em vez de em memória, porque cada request PHP é um processo novo
 * sem estado compartilhado entre si.
 *
 * Usa time() do PHP pra tudo (nunca NOW()/UNIX_TIMESTAMP() do MySQL): o
 * fuso horário configurado no servidor de banco pode não bater com o do
 * PHP, o que já causou bloqueio quebrado em teste local (diferença de
 * várias horas entre os dois "agora").
 */
final class RateLimiter
{
    private const MAX_TENTATIVAS = 5;
    private const JANELA_SEGUNDOS = 15 * 60;

    public static function isBlocked(string $ip): bool
    {
        $stmt = cda3d_db()->prepare('SELECT quantidade, inicio_janela_epoch FROM login_tentativas WHERE ip = ?');
        $stmt->execute([$ip]);
        $row = $stmt->fetch();

        if (!$row) {
            return false;
        }

        if (time() - (int) $row['inicio_janela_epoch'] > self::JANELA_SEGUNDOS) {
            return false;
        }

        return (int) $row['quantidade'] >= self::MAX_TENTATIVAS;
    }

    public static function registerFailure(string $ip): void
    {
        $db = cda3d_db();
        $stmt = $db->prepare('SELECT quantidade, inicio_janela_epoch FROM login_tentativas WHERE ip = ?');
        $stmt->execute([$ip]);
        $row = $stmt->fetch();

        $janelaExpirada = $row && (time() - (int) $row['inicio_janela_epoch']) > self::JANELA_SEGUNDOS;

        if (!$row || $janelaExpirada) {
            $db->prepare('REPLACE INTO login_tentativas (ip, quantidade, inicio_janela_epoch) VALUES (?, 1, ?)')
                ->execute([$ip, time()]);
            return;
        }

        $db->prepare('UPDATE login_tentativas SET quantidade = quantidade + 1 WHERE ip = ?')->execute([$ip]);
    }

    public static function registerSuccess(string $ip): void
    {
        cda3d_db()->prepare('DELETE FROM login_tentativas WHERE ip = ?')->execute([$ip]);
    }
}
