<?php
/**
 * ARTAX DEV — php/lib.php
 * Shared helpers for orders, payments and JSON responses.
 */

declare(strict_types=1);

/** Send a JSON response and exit. */
function json_response(array $data, int $code = 200): void
{
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: no-store');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

/** Clean a string input: trim, strip control chars, limit length. */
function clean_text($value, int $maxLen = 2000): string
{
    if (!is_string($value)) {
        return '';
    }
    $value = str_replace(["\r\n", "\r"], "\n", $value);
    $value = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $value) ?? '';
    $value = trim($value);
    if (mb_strlen($value, 'UTF-8') > $maxLen) {
        $value = mb_substr($value, 0, $maxLen, 'UTF-8');
    }
    return $value;
}

/** Ensure the data directory exists and is protected from direct web access. */
function ensure_data_dir(string $dir): void
{
    if (!is_dir($dir)) {
        @mkdir($dir, 0750, true);
    }
    $htaccess = $dir . '/.htaccess';
    if (!file_exists($htaccess)) {
        @file_put_contents(
            $htaccess,
            "Require all denied\n<IfModule !mod_authz_core.c>\nOrder allow,deny\nDeny from all\n</IfModule>\n"
        );
    }
    $index = $dir . '/index.html';
    if (!file_exists($index)) {
        @file_put_contents($index, '');
    }
}

/** Read all records from a JSONL file. */
function read_jsonl(string $file): array
{
    if (!is_file($file)) {
        return [];
    }
    $rows = [];
    $fp = @fopen($file, 'rb');
    if (!$fp) {
        return [];
    }
    while (($line = fgets($fp)) !== false) {
        $line = trim($line);
        if ($line === '') {
            continue;
        }
        $rec = json_decode($line, true);
        if (is_array($rec)) {
            $rows[] = $rec;
        }
    }
    fclose($fp);
    return $rows;
}

/** Append a record to a JSONL file (with an exclusive lock). */
function append_jsonl(string $file, array $record): bool
{
    $line = json_encode($record, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . "\n";
    return @file_put_contents($file, $line, FILE_APPEND | LOCK_EX) !== false;
}

/**
 * Update a JSONL file atomically.
 * $mutator receives each record by reference; return false to remove it.
 */
function update_jsonl(string $file, callable $mutator): bool
{
    if (!is_file($file)) {
        return false;
    }
    $fp = @fopen($file, 'c+b');
    if (!$fp) {
        return false;
    }
    if (!flock($fp, LOCK_EX)) {
        fclose($fp);
        return false;
    }
    $out = [];
    while (($line = fgets($fp)) !== false) {
        $line = trim($line);
        if ($line === '') {
            continue;
        }
        $rec = json_decode($line, true);
        if (!is_array($rec)) {
            continue;
        }
        if ($mutator($rec) !== false) {
            $out[] = json_encode($rec, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        }
    }
    rewind($fp);
    ftruncate($fp, 0);
    if ($out) {
        fwrite($fp, implode("\n", $out) . "\n");
    }
    fflush($fp);
    flock($fp, LOCK_UN);
    fclose($fp);
    return true;
}

/** Find one order by its tracking code. */
function find_order(string $file, string $orderId): ?array
{
    foreach (read_jsonl($file) as $row) {
        if (($row['id'] ?? '') === $orderId) {
            return $row;
        }
    }
    return null;
}

/** Find one payment by its Zarinpal authority. */
function find_payment(string $file, string $authority): ?array
{
    foreach (read_jsonl($file) as $row) {
        if (($row['authority'] ?? '') === $authority) {
            return $row;
        }
    }
    return null;
}

/** Client IP address (best effort). */
function client_ip(): string
{
    return (string) ($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0');
}

/**
 * POST JSON to a remote URL using cURL (with stream fallback).
 * @return array{status:int, body:string, json:?array, error:string}
 */
function http_post_json(string $url, array $payload, int $timeout = 20): array
{
    $body = json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    $result = ['status' => 0, 'body' => '', 'json' => null, 'error' => ''];

    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_POST           => true,
            CURLOPT_POSTFIELDS     => $body,
            CURLOPT_HTTPHEADER     => ['Content-Type: application/json', 'Accept: application/json'],
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT        => $timeout,
            CURLOPT_CONNECTTIMEOUT => 10,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_SSL_VERIFYHOST => 2,
        ]);
        $raw = curl_exec($ch);
        if ($raw === false) {
            $result['error'] = curl_error($ch) ?: 'curl failed';
        } else {
            $result['status'] = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
            $result['body'] = (string) $raw;
        }
        curl_close($ch);
    } else {
        $ctx = stream_context_create([
            'http' => [
                'method'        => 'POST',
                'header'        => "Content-Type: application/json\r\nAccept: application/json\r\n",
                'content'       => $body,
                'timeout'       => $timeout,
                'ignore_errors' => true,
            ],
        ]);
        $raw = @file_get_contents($url, false, $ctx);
        if ($raw === false) {
            $result['error'] = 'stream request failed';
        } else {
            $result['body'] = $raw;
            $result['status'] = 200;
            if (isset($http_response_header[0]) && preg_match('#\s(\d{3})\s#', $http_response_header[0], $m)) {
                $result['status'] = (int) $m[1];
            }
        }
    }

    if ($result['body'] !== '') {
        $decoded = json_decode($result['body'], true);
        if (is_array($decoded)) {
            $result['json'] = $decoded;
        }
    }
    return $result;
}

/** Extract a human-readable error message from a Zarinpal errors object. */
function zarinpal_error_message(?array $json, string $fallback = 'خطای نامشخص از درگاه پرداخت'): string
{
    if (!$json) {
        return $fallback;
    }
    $errors = $json['errors'] ?? null;
    if (is_array($errors)) {
        $msg = $errors['message'] ?? ($errors['error'] ?? '');
        if (is_string($msg) && $msg !== '') {
            return $msg;
        }
    } elseif (is_string($errors) && $errors !== '') {
        return $errors;
    }
    $msg = $json['message'] ?? '';
    return is_string($msg) && $msg !== '' ? $msg : $fallback;
}

/** Format an amount in Toman with Persian digits and thousand separators. */
function format_toman(int $amount): string
{
    $s = number_format($amount);
    return strtr($s, ['0' => '۰', '1' => '۱', '2' => '۲', '3' => '۳', '4' => '۴', '5' => '۵', '6' => '۶', '7' => '۷', '8' => '۸', '9' => '۹']) . ' تومان';
}
