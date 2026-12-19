<?php
/**
 * ARTAX DEV — php/payment-callback.php
 * Zarinpal redirects the customer back here after payment.
 * Verifies the transaction and shows a styled success / failure page.
 */

declare(strict_types=1);

require __DIR__ . '/lib.php';

$config = require __DIR__ . '/config.php';
$dataDir = (string) $config['data_dir'];
$ordersFile = $dataDir . '/orders.jsonl';
$paymentsFile = $dataDir . '/payments.jsonl';
ensure_data_dir($dataDir);

/**
 * Render a polished RTL result page and exit.
 */
function render_result(bool $ok, string $title, string $heading, string $text, array $details = [], int $httpCode = 200): void
{
    http_response_code($httpCode);
    header('Content-Type: text/html; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: no-store');

    $headingHtml = htmlspecialchars($heading, ENT_QUOTES, 'UTF-8');
    $textHtml = htmlspecialchars($text, ENT_QUOTES, 'UTF-8');
    $titleHtml = htmlspecialchars($title, ENT_QUOTES, 'UTF-8');

    $rows = '';
    foreach ($details as $label => $value) {
        $rows .= '<div class="row"><span>' . htmlspecialchars((string) $label, ENT_QUOTES, 'UTF-8')
               . '</span><b>' . htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8') . '</b></div>';
    }

    $accent = $ok ? '#4ade80' : '#f87171';
    $icon = $ok ? '✓' : '✕';
    $primaryLink = $ok
        ? '<a class="btn btn-gold" href="../index.html">بازگشت به صفحه اصلی</a><a class="btn btn-ghost" href="../projects/index.html">مشاهده پروژه‌ها</a>'
        : '<a class="btn btn-gold" href="../pricing/index.html#order">تلاش دوباره و ثبت سفارش</a><a class="btn btn-ghost" href="../index.html">بازگشت به خانه</a>';

    echo '<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>' . $titleHtml . ' | ARTAX DEV</title>
<link rel="icon" type="image/png" href="../assets/logo.png">
<link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;700;900&display=swap" rel="stylesheet">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    min-height: 100vh; display: grid; place-items: center; padding: 28px 16px;
    background: #08080a; color: #f5f1e8; font-family: "Vazirmatn", system-ui, -apple-system, sans-serif;
    background-image: radial-gradient(circle at 50% 12%, rgba(212,175,55,0.16), transparent 55%);
  }
  .card {
    width: min(620px, 100%); background: #121216; border: 1px solid rgba(212,175,55,0.3);
    border-radius: 26px; padding: 44px 32px; text-align: center;
    box-shadow: 0 30px 80px rgba(0,0,0,0.6); position: relative; overflow: hidden;
  }
  .card::before { content: ""; position: absolute; top: 0; right: 0; left: 0; height: 3px;
    background: linear-gradient(90deg, #a67c1a, #f5d76e, #a67c1a); }
  .logo { width: 84px; height: 84px; object-fit: cover; border-radius: 20px; border: 1px solid rgba(212,175,55,0.4);
    margin: 0 auto 20px; display: block; box-shadow: 0 12px 32px rgba(0,0,0,0.45); }
  .icon { width: 64px; height: 64px; margin: 0 auto 16px; border-radius: 50%; display: grid; place-items: center;
    font-size: 2rem; font-weight: 900; color: #08080a; background: ' . $accent . '; box-shadow: 0 0 0 8px ' . ($ok ? 'rgba(74,222,128,0.14)' : 'rgba(248,113,113,0.14)') . '; }
  h1 { font-size: clamp(1.35rem, 4vw, 1.8rem); font-weight: 900; margin-bottom: 10px; }
  p.lead { color: #cfc8b8; font-size: 0.95rem; line-height: 1.95; margin-bottom: 22px; }
  .details { background: #0e0e11; border: 1px dashed rgba(212,175,55,0.35); border-radius: 16px;
    padding: 16px 20px; margin-bottom: 26px; text-align: right; }
  .row { display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 9px 0;
    border-bottom: 1px solid rgba(212,175,55,0.12); font-size: 0.9rem; }
  .row:last-child { border-bottom: 0; }
  .row span { color: #8f897a; }
  .row b { color: #f5d76e; font-weight: 700; direction: ltr; unicode-bidi: embed; }
  .actions { display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; }
  .btn { display: inline-block; padding: 12px 24px; border-radius: 12px; font-weight: 700; font-size: 0.9rem;
    text-decoration: none; transition: transform 0.2s; }
  .btn:hover { transform: translateY(-2px); }
  .btn-gold { color: #17120a; background: linear-gradient(135deg, #f5d76e, #d4af37 45%, #a67c1a);
    box-shadow: 0 10px 28px rgba(212,175,55,0.3); }
  .btn-ghost { color: #f5d76e; border: 1px solid rgba(212,175,55,0.4); }
  .footer { margin-top: 24px; font-size: 0.75rem; color: #8f897a; }
</style>
</head>
<body>
  <main class="card">
    <img class="logo" src="../assets/logo.png" alt="ARTAX DEV">
    <div class="icon">' . $icon . '</div>
    <h1>' . $headingHtml . '</h1>
    <p class="lead">' . $textHtml . '</p>
    ' . ($rows !== '' ? '<div class="details">' . $rows . '</div>' : '') . '
    <div class="actions">' . $primaryLink . '</div>
    <p class="footer">ARTAX DEV — Engineering the Future</p>
  </main>
</body>
</html>';
    exit;
}

function fa_digits(string $value): string
{
    return strtr($value, ['0' => '۰', '1' => '۱', '2' => '۲', '3' => '۳', '4' => '۴', '5' => '۵', '6' => '۶', '7' => '۷', '8' => '۸', '9' => '۹']);
}

// ---------- Inputs from Zarinpal ----------
$authority = clean_text($_GET['Authority'] ?? ($_POST['Authority'] ?? ''), 80);
$status = clean_text($_GET['Status'] ?? ($_POST['Status'] ?? ''), 10);

if ($authority === '' || !preg_match('/^[A-Za-z0-9]{8,64}$/', $authority)) {
    render_result(false, 'پرداخت ناموفق', 'اطلاعات پرداخت ناقص است', 'پارامترهای بازگشتی از درگاه معتبر نیستند. اگر مبلغی از حساب شما کسر شده، طی ۷۲ ساعت آینده به‌صورت خودکار بازمی‌گردد.', [], 400);
}

$payment = find_payment($paymentsFile, $authority);
if ($payment === null) {
    render_result(false, 'تراکنش پیدا نشد', 'تراکنش پیدا نشد', 'تراکنشی با این شناسه در سیستم ثبت نشده است. لطفاً از طریق پشتیبانی پیگیری کنید.', [], 404);
}

$orderId = (string) ($payment['order_id'] ?? '');
$order = find_order($ordersFile, $orderId);
if ($order === null) {
    render_result(false, 'سفارش پیدا نشد', 'سفارش مربوط به این تراکنش پیدا نشد', 'با پشتیبانی ARTAX DEV تماس بگیرید و کد پیگیری را اعلام کنید.', ['کد پیگیری' => $orderId], 404);
}

$amount = (int) ($payment['amount'] ?? 0);

// Idempotent: already marked as paid
if (($payment['status'] ?? '') === 'paid') {
    render_result(true, 'پرداخت موفق', 'پرداخت قبلاً با موفقیت انجام شده است', 'این سفارش پرداخت شده و در صف بررسی تیم ARTAX DEV قرار دارد.', [
        'کد پیگیری سفارش' => $orderId,
        'مبلغ پرداخت‌شده' => format_toman($amount),
        'شماره مرجع پرداخت' => fa_digits((string) ($payment['ref_id'] ?? '—')),
    ]);
}

// Customer canceled or gateway reported failure
if ($status !== 'OK') {
    update_jsonl($paymentsFile, static function (array &$rec) use ($authority): bool {
        if (($rec['authority'] ?? '') === $authority) {
            $rec['status'] = 'canceled';
            $rec['canceled_at'] = gmdate('c');
        }
        return true;
    });
    render_result(false, 'پرداخت ناموفق', 'پرداخت انجام نشد یا لغو شد', 'مبلغی از حساب شما کسر نشده است. سفارش شما ثبت مانده و می‌توانید دوباره تلاش کنید یا پرداخت را کارت به کارت انجام دهید.', [
        'کد پیگیری سفارش' => $orderId,
        'مبلغ سفارش' => format_toman($amount),
    ]);
}

// ---------- Verify with Zarinpal ----------
$merchant = trim((string) ($config['zarinpal']['merchant_id'] ?? ''));
if ($merchant === '') {
    render_result(false, 'خطای پیکربندی', 'درگاه پرداخت پیکربندی نشده است', 'با پشتیبانی تماس بگیرید. اگر مبلغی کسر شده باشد، به‌صورت خودکار بازگردانده می‌شود.', [
        'کد پیگیری سفارش' => $orderId,
    ], 503);
}

$baseUrl = !empty($config['zarinpal']['sandbox']) ? 'https://sandbox.zarinpal.com' : 'https://payment.zarinpal.com';
$res = http_post_json($baseUrl . '/pg/v4/payment/verify.json', [
    'merchant_id' => $merchant,
    'amount'      => $amount,
    'authority'   => $authority,
], 25);

if ($res['error'] !== '' || $res['json'] === null) {
    render_result(false, 'خطای تأیید پرداخت', 'ارتباط با درگاه برای تأیید پرداخت برقرار نشد', 'اگر مبلغی از حساب شما کسر شده، نگران نباشید؛ تراکنش در وضعیت «در انتظار تأیید» است و طی حداکثر ۷۲ ساعت به‌صورت خودکار تسویه یا بازگردانده می‌شود. با پشتیبانی تماس بگیرید.', [
        'کد پیگیری سفارش' => $orderId,
        'مبلغ' => format_toman($amount),
    ], 502);
}

$json = $res['json'];
$verifyCode = $json['data']['code'] ?? null;
$refId = $json['data']['ref_id'] ?? '';

if ((int) $verifyCode === 100 || (int) $verifyCode === 101) {
    $refId = (string) $refId;

    update_jsonl($paymentsFile, static function (array &$rec) use ($authority, $refId): bool {
        if (($rec['authority'] ?? '') === $authority) {
            $rec['status'] = 'paid';
            $rec['ref_id'] = $refId;
            $rec['verified_at'] = gmdate('c');
        }
        return true;
    });

    update_jsonl($ordersFile, static function (array &$rec) use ($orderId, $refId): bool {
        if (($rec['id'] ?? '') === $orderId) {
            $rec['status'] = 'paid';
            $rec['ref_id'] = $refId;
            $rec['paid_at'] = gmdate('c');
        }
        return true;
    });

    // Best-effort payment notification e-mail
    $to = (string) $config['owner_email'];
    $from = (string) $config['from_email'];
    $subject = '=?UTF-8?B?' . base64_encode("پرداخت موفق سفارش {$orderId}") . '?=';
    $body = "پرداخت آنلاین با موفقیت انجام شد\n"
          . str_repeat('-', 42) . "\n"
          . "کد پیگیری سفارش: {$orderId}\n"
          . "مبلغ: " . format_toman($amount) . "\n"
          . "شماره مرجع (RefID): {$refId}\n"
          . "نام: " . (string) ($order['name'] ?? '') . "\n"
          . "ایمیل: " . (string) ($order['email'] ?? '') . "\n"
          . "تلفن: " . (string) ($order['phone'] ?? '—') . "\n";
    $headers = "From: ARTAX DEV <{$from}>\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8";
    @mail($to, $subject, $body, $headers, "-f {$from}");

    render_result(true, 'پرداخت موفق', 'پرداخت با موفقیت انجام شد 🎉', 'سفارش شما پرداخت شد و در صف بررسی تیم ARTAX DEV قرار گرفت. به‌زودی برای شروع پروژه با شما تماس می‌گیریم.', [
        'کد پیگیری سفارش' => $orderId,
        'مبلغ پرداخت‌شده' => format_toman($amount),
        'شماره مرجع پرداخت' => fa_digits($refId !== '' ? $refId : '—'),
    ]);
}

$failMsg = zarinpal_error_message($json, 'تأیید پرداخت ناموفق بود');

update_jsonl($paymentsFile, static function (array &$rec) use ($authority, $verifyCode): bool {
    if (($rec['authority'] ?? '') === $authority) {
        $rec['status'] = 'failed';
        $rec['verify_code'] = $verifyCode;
        $rec['failed_at'] = gmdate('c');
    }
    return true;
});

render_result(false, 'پرداخت ناموفق', 'تأیید پرداخت ناموفق بود', 'پرداخت شما تأیید نشد: ' . $failMsg . '. اگر مبلغی از حساب شما کسر شده باشد، طی ۷۲ ساعت آینده به‌صورت خودکار بازمی‌گردد.', [
    'کد پیگیری سفارش' => $orderId,
    'مبلغ سفارش' => format_toman($amount),
], 402);
