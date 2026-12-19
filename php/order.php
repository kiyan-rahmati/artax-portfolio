<?php
/**
 * ARTAX DEV — php/order.php
 * AJAX endpoint for project orders and collaboration requests.
 *
 * POST fields (order):
 *   type=order, name, email, phone, package, payment_method, deadline, budget, message, website (honeypot)
 * POST fields (collaboration):
 *   type=collab, name, email, phone, role, portfolio, message, website (honeypot)
 *
 * Every request is stored in data/orders.jsonl (protected from web access)
 * and a notification e-mail is sent to the team (best effort).
 */

declare(strict_types=1);

require __DIR__ . '/lib.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    json_response(['status' => 'error', 'message' => 'متد مجاز نیست.'], 405);
}

$config = require __DIR__ . '/config.php';
$dataDir = (string) $config['data_dir'];
$ordersFile = $dataDir . '/orders.jsonl';
ensure_data_dir($dataDir);

// Honeypot: bots that fill the hidden "website" field get a fake success without saving.
if (clean_text($_POST['website'] ?? '', 200) !== '') {
    json_response([
        'status' => 'success',
        'order_id' => 'ARX-' . date('Ymd') . '-0000',
        'message' => 'درخواست شما با موفقیت ثبت شد.',
        'amount' => 0,
    ]);
}

$type = clean_text($_POST['type'] ?? 'order', 20);
if (!in_array($type, ['order', 'collab'], true)) {
    json_response(['status' => 'error', 'message' => 'نوع درخواست نامعتبر است.'], 422);
}

$name    = clean_text($_POST['name'] ?? '', 120);
$email   = strtolower(clean_text($_POST['email'] ?? '', 190));
$phone   = clean_text($_POST['phone'] ?? '', 30);
// Accept Persian / Arabic digits in phone numbers and store them as Latin digits.
$phone   = strtr($phone, [
    '۰' => '0', '۱' => '1', '۲' => '2', '۳' => '3', '۴' => '4', '۵' => '5', '۶' => '6', '۷' => '7', '۸' => '8', '۹' => '9',
    '٠' => '0', '١' => '1', '٢' => '2', '٣' => '3', '٤' => '4', '٥' => '5', '٦' => '6', '٧' => '7', '٨' => '8', '٩' => '9',
]);
$message = clean_text($_POST['message'] ?? '', 5000);

// ---------- Validation ----------
$errors = [];
if ($name === '' || mb_strlen($name, 'UTF-8') < 2) {
    $errors[] = 'نام و نام خانوادگی الزامی است.';
}
if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'آدرس پست الکترونیک معتبر نیست.';
}
if ($phone !== '' && !preg_match('/^[0-9+\-\s()]{7,20}$/', $phone)) {
    $errors[] = 'شماره تماس معتبر نیست.';
}
if (mb_strlen($message, 'UTF-8') < 10) {
    $errors[] = 'توضیحات باید حداقل ۱۰ کاراکتر باشد.';
}
if (preg_match_all('#https?://#i', $message) > 4) {
    $errors[] = 'تعداد لینک‌ها در توضیحات بیش از حد مجاز است.';
}

$packages = $config['packages'];
$packageKey = '';
$packageTitle = '';
$amount = 0;
$paymentMethod = '';
$deadline = '';
$budget = '';
$role = '';
$portfolio = '';

if ($type === 'order') {
    $packageKey = clean_text($_POST['package'] ?? '', 30);
    if (!isset($packages[$packageKey])) {
        $errors[] = 'بسته انتخاب‌شده معتبر نیست.';
    } else {
        $packageTitle = (string) $packages[$packageKey]['title'];
        $amount = (int) $packages[$packageKey]['price'];
    }

    $paymentMethod = clean_text($_POST['payment_method'] ?? 'consult', 20);
    if (!in_array($paymentMethod, ['online', 'card', 'consult'], true)) {
        $errors[] = 'روش پرداخت نامعتبر است.';
    }

    $deadline = clean_text($_POST['deadline'] ?? 'normal', 20);
    if (!in_array($deadline, ['flexible', 'urgent', 'normal', 'long'], true)) {
        $deadline = 'normal';
    }
    $budget = clean_text($_POST['budget'] ?? '', 120);
} else {
    $role = clean_text($_POST['role'] ?? '', 120);
    if ($role === '') {
        $errors[] = 'حوزه همکاری را انتخاب کنید.';
    }
    $portfolio = clean_text($_POST['portfolio'] ?? '', 300);
}

if ($errors) {
    json_response(['status' => 'error', 'message' => implode(' ', $errors)], 422);
}

// ---------- Simple rate limit (max 8 requests per IP per 10 minutes) ----------
$ip = client_ip();
$recent = 0;
$tenMinAgo = time() - 600;
foreach (read_jsonl($ordersFile) as $row) {
    if (($row['ip'] ?? '') === $ip && strtotime((string) ($row['created_at'] ?? '')) >= $tenMinAgo) {
        $recent++;
    }
}
if ($recent >= 8) {
    json_response(['status' => 'error', 'message' => 'تعداد درخواست‌های شما زیاد بود؛ لطفاً چند دقیقه بعد دوباره تلاش کنید.'], 429);
}

// ---------- Create tracking code ----------
$orderId = '';
for ($i = 0; $i < 5; $i++) {
    $candidate = 'ARX-' . date('Ymd') . '-' . strtoupper(bin2hex(random_bytes(2)));
    if (find_order($ordersFile, $candidate) === null) {
        $orderId = $candidate;
        break;
    }
}

// ---------- Save record ----------
$record = [
    'id'             => $orderId,
    'type'           => $type,
    'status'         => 'new',
    'created_at'     => gmdate('c'),
    'name'           => $name,
    'email'          => $email,
    'phone'          => $phone,
    'package'        => $packageKey,
    'package_title'  => $packageTitle,
    'amount'         => $amount,
    'payment_method' => $paymentMethod,
    'deadline'       => $deadline,
    'budget'         => $budget,
    'role'           => $role,
    'portfolio'      => $portfolio,
    'message'        => $message,
    'ip'             => $ip,
    'user_agent'     => clean_text($_SERVER['HTTP_USER_AGENT'] ?? '', 250),
];

if (!append_jsonl($ordersFile, $record)) {
    json_response(['status' => 'error', 'message' => 'ذخیره سفارش با خطا مواجه شد. لطفاً بعداً دوباره تلاش کنید.'], 500);
}

// ---------- Notify the team (best effort; does not block success) ----------
$to = (string) $config['owner_email'];
$from = (string) $config['from_email'];
if ($type === 'order') {
    $subjectText = "سفارش جدید {$orderId} — {$packageTitle}";
    $body = "سفارش جدید در ARTAX DEV\n"
          . str_repeat('-', 42) . "\n"
          . "کد پیگیری: {$orderId}\n"
          . "نام: {$name}\n"
          . "ایمیل: {$email}\n"
          . "تلفن: " . ($phone !== '' ? $phone : '—') . "\n"
          . "بسته: {$packageTitle} (" . format_toman($amount) . ")\n"
          . "روش پرداخت: {$paymentMethod}\n"
          . "زمان تحویل: {$deadline}\n"
          . "بودجه: " . ($budget !== '' ? $budget : '—') . "\n\n"
          . "توضیحات:\n{$message}\n"
          . str_repeat('-', 42) . "\n"
          . "ارسال‌شده از وب‌سایت ARTAX DEV";
} else {
    $subjectText = "درخواست همکاری جدید {$orderId} — {$role}";
    $body = "درخواست همکاری جدید در ARTAX DEV\n"
          . str_repeat('-', 42) . "\n"
          . "کد پیگیری: {$orderId}\n"
          . "نام: {$name}\n"
          . "ایمیل: {$email}\n"
          . "تلفن: " . ($phone !== '' ? $phone : '—') . "\n"
          . "حوزه همکاری: {$role}\n"
          . "نمونه‌کار / لینک: " . ($portfolio !== '' ? $portfolio : '—') . "\n\n"
          . "توضیحات:\n{$message}\n"
          . str_repeat('-', 42) . "\n"
          . "ارسال‌شده از وب‌سایت ARTAX DEV";
}
$headers = implode("\r\n", [
    "From: ARTAX DEV <{$from}>",
    "Reply-To: {$email}",
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "X-Mailer: PHP/" . phpversion(),
]);
$encodedSubject = '=?UTF-8?B?' . base64_encode($subjectText) . '?=';
@mail($to, $encodedSubject, $body, $headers, "-f {$from}");

// ---------- Response ----------
if ($type === 'order') {
    $respMessage = "سفارش شما با کد پیگیری {$orderId} با موفقیت ثبت شد.";
} else {
    $respMessage = "درخواست همکاری شما با کد پیگیری {$orderId} با موفقیت ثبت شد. به‌زودی با شما تماس می‌گیریم.";
}

json_response([
    'status'         => 'success',
    'order_id'       => $orderId,
    'type'           => $type,
    'package'        => $packageKey,
    'package_title'  => $packageTitle,
    'amount'         => $amount,
    'payment_method' => $paymentMethod,
    'message'        => $respMessage,
]);
