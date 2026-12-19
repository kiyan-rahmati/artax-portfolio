<?php
/**
 * ARTAX DEV — php/payment.php
 * Creates a Zarinpal (API v4) payment request for a registered order and
 * returns the gateway URL so the browser can redirect the customer.
 *
 * POST field: order_id
 * Response on success: { status: "success", payment_url, authority }
 *
 * If ZARINPAL_MERCHANT_ID is not configured the endpoint responds with
 * code "gateway_unconfigured" — the order remains saved and the customer
 * can pay via card-to-card or phone coordination.
 */

declare(strict_types=1);

require __DIR__ . '/lib.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    json_response(['status' => 'error', 'message' => 'متد مجاز نیست.'], 405);
}

$config = require __DIR__ . '/config.php';
$dataDir = (string) $config['data_dir'];
$ordersFile = $dataDir . '/orders.jsonl';
$paymentsFile = $dataDir . '/payments.jsonl';
ensure_data_dir($dataDir);

$orderId = clean_text($_POST['order_id'] ?? '', 40);
if ($orderId === '' || !preg_match('/^ARX-[0-9]{8}-[A-Z0-9]{4}$/', $orderId)) {
    json_response(['status' => 'error', 'message' => 'کد سفارش معتبر نیست.'], 422);
}

$order = find_order($ordersFile, $orderId);
if ($order === null) {
    json_response(['status' => 'error', 'message' => 'سفارش با این کد پیدا نشد.'], 404);
}
if (($order['type'] ?? '') !== 'order') {
    json_response(['status' => 'error', 'message' => 'این کد مربوط به سفارش پروژه نیست.'], 422);
}
if (($order['status'] ?? '') === 'paid') {
    json_response(['status' => 'error', 'code' => 'already_paid', 'message' => 'این سفارش قبلاً پرداخت شده است.'], 409);
}

$amount = (int) ($order['amount'] ?? 0);
if ($amount <= 0) {
    json_response([
        'status' => 'error',
        'code' => 'no_amount',
        'message' => 'این سفارش مبلغ ثابت ندارد؛ مبلغ پس از مشاوره اعلام و هماهنگ می‌شود.',
    ], 422);
}

// Already a successful payment?
foreach (read_jsonl($paymentsFile) as $pay) {
    if (($pay['order_id'] ?? '') === $orderId && ($pay['status'] ?? '') === 'paid') {
        json_response(['status' => 'error', 'code' => 'already_paid', 'message' => 'این سفارش قبلاً پرداخت شده است.'], 409);
    }
}

// ---------- Gateway configuration ----------
$zp = $config['zarinpal'];
$merchant = trim((string) ($zp['merchant_id'] ?? ''));
$sandbox = (bool) ($zp['sandbox'] ?? true);

if ($merchant === '') {
    json_response([
        'status' => 'error',
        'code' => 'gateway_unconfigured',
        'message' => 'درگاه پرداخت آنلاین هنوز پیکربندی نشده است. لطفاً مبلغ را کارت به کارت یا با هماهنگی تلفنی پرداخت کنید.',
    ], 503);
}

// ---------- Callback URL ----------
$callback = trim((string) ($zp['callback_url'] ?? ''));
if ($callback === '') {
    $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
    $host = (string) ($_SERVER['HTTP_HOST'] ?? 'localhost');
    $script = str_replace('\\', '/', (string) ($_SERVER['SCRIPT_NAME'] ?? '/php/payment.php')); // e.g. /php/payment.php
    $basePath = rtrim(str_replace('\\', '/', dirname(dirname($script))), '/');                 // '' or /subfolder
    $callback = ($https ? 'https://' : 'http://') . $host . $basePath . '/php/payment-callback.php';
}

$baseUrl = $sandbox ? 'https://sandbox.zarinpal.com' : 'https://payment.zarinpal.com';
$packageTitle = (string) ($order['package_title'] ?? 'سفارش ARTAX DEV');

$payload = [
    'merchant_id'  => $merchant,
    'amount'       => $amount,
    'currency'     => 'IRT',
    'callback_url' => $callback,
    'description'  => "سفارش {$orderId} — {$packageTitle} | ARTAX DEV",
    'metadata'     => array_filter([
        'email'  => (string) ($order['email'] ?? ''),
        'mobile' => (string) ($order['phone'] ?? ''),
    ], static fn ($v) => $v !== ''),
];

$res = http_post_json($baseUrl . '/pg/v4/payment/request.json', $payload, 25);

if ($res['error'] !== '' || $res['json'] === null) {
    json_response([
        'status' => 'error',
        'code' => 'gateway_unreachable',
        'message' => 'ارتباط با درگاه پرداخت برقرار نشد. لطفاً چند لحظه بعد دوباره تلاش کنید.',
    ], 502);
}

$json = $res['json'];
$code = $json['data']['code'] ?? null;
$authority = (string) ($json['data']['authority'] ?? '');

if ((int) $code !== 100 || $authority === '') {
    $gwMsg = zarinpal_error_message($json);
    json_response([
        'status' => 'error',
        'code' => 'gateway_error',
        'message' => 'درخواست پرداخت از سوی درگاه رد شد: ' . $gwMsg,
        'gateway_code' => $code,
    ], 502);
}

// ---------- Store pending payment ----------
$saved = append_jsonl($paymentsFile, [
    'authority'     => $authority,
    'order_id'      => $orderId,
    'amount'        => $amount,
    'package_title' => $packageTitle,
    'sandbox'       => $sandbox,
    'status'        => 'pending',
    'created_at'    => gmdate('c'),
]);

if (!$saved) {
    json_response([
        'status' => 'error',
        'code' => 'storage_error',
        'message' => 'خطا در ثبت تراکنش. لطفاً دوباره تلاش کنید.',
    ], 500);
}

json_response([
    'status'      => 'success',
    'payment_url' => $baseUrl . '/pg/StartPay/' . rawurlencode($authority),
    'authority'   => $authority,
]);
