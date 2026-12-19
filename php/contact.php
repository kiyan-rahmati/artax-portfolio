<?php
/**
 * ARTAX DEV — php/contact.php
 * AJAX contact endpoint. Validates input and emails the owner.
 * Works with the built-in PHP mail() function; for reliability on production
 * consider PHPMailer / an SMTP provider.
 */

declare(strict_types=1);

header("Content-Type: application/json; charset=utf-8");
header("X-Content-Type-Options: nosniff");

// Only POST allowed
if (($_SERVER["REQUEST_METHOD"] ?? "") !== "POST") {
    http_response_code(405);
    echo json_encode(["status" => "error", "message" => "متد مجاز نیست."], JSON_UNESCAPED_UNICODE);
    exit;
}

// --- Inputs ---
$name    = trim((string) filter_input(INPUT_POST, "name", FILTER_SANITIZE_SPECIAL_CHARS));
$email   = trim((string) filter_input(INPUT_POST, "email", FILTER_SANITIZE_EMAIL));
$subject = trim((string) filter_input(INPUT_POST, "subject", FILTER_SANITIZE_SPECIAL_CHARS));
$message = trim((string) filter_input(INPUT_POST, "message", FILTER_SANITIZE_SPECIAL_CHARS));

// --- Validation ---
$errors = [];
if ($name === "")    $errors[] = "نام و نام خانوادگی الزامی است.";
if ($email === "" || !filter_var($email, FILTER_VALIDATE_EMAIL)) $errors[] = "آدرس پست الکترونیک معتبر نیست.";
if ($subject === "") $errors[] = "موضوع الزامی است.";
if ($message === "") $errors[] = "متن پیام الزامی است.";

// Simple anti-spam: reject link-heavy or absurdly long messages
if (mb_strlen($message) > 5000) $errors[] = "متن پیام بیش از حد طولانی است.";
if (preg_match_all('#https?://#i', $message) > 3) $errors[] = "پیام شامل لینک‌های بیش از حد است.";

if ($errors) {
    http_response_code(422);
    echo json_encode(["status" => "error", "message" => implode(" ", $errors)], JSON_UNESCAPED_UNICODE);
    exit;
}

// --- Configuration ---
$to       = "kiyan.rahmati.ss@gmail.com";     // recipient
$fromMail = "noreply@artaxdev.ir";             // must match your domain on production
$fromName = "ARTAX DEV";

$body = "پیام جدید از فرم تماس ARTAX DEV\n"
      . str_repeat("-", 40) . "\n"
      . "نام: {$name}\n"
      . "ایمیل: {$email}\n"
      . "موضوع: {$subject}\n\n"
      . "پیام:\n{$message}\n"
      . str_repeat("-", 40) . "\n"
      . "ارسال‌شده از وب‌سایت ARTAX DEV";

$headers = implode("\r\n", [
    "From: {$fromName} <{$fromMail}>",
    "Reply-To: {$email}",
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "X-Mailer: PHP/" . phpversion(),
]);

// Encode subject (RFC 2047) for UTF-8
$encodedSubject = "=?UTF-8?B?" . base64_encode("پیام جدید: {$subject}") . "?=";

$sent = @mail($to, $encodedSubject, $body, $headers, "-f {$fromMail}");

if ($sent) {
    http_response_code(200);
    echo json_encode(["status" => "success", "message" => "پیام شما با موفقیت ارسال شد. به‌زودی پاسخ می‌دهم."], JSON_UNESCAPED_UNICODE);
} else {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "ارسال ایمیل با خطا مواجه شد. لطفاً دوباره تلاش کنید."], JSON_UNESCAPED_UNICODE);
}