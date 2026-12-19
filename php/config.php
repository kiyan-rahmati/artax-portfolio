<?php
/**
 * ARTAX DEV — php/config.php
 * Central configuration for orders, e-mail notifications and the Zarinpal gateway.
 *
 * برای فعال‌سازی پرداخت آنلاین:
 *   - merchant_id را از پنل زرین‌پال بگیر و در مقدار پیش‌فرض قرار بده
 *     یا متغیر محیطی ZARINPAL_MERCHANT_ID را ست کن.
 *   - برای تست روی سندباکس، sandbox را true بگذار (merchant_id سندباکس).
 *   - callback_url به‌صورت خودکار از آدرس سایت ساخته می‌شود؛ اگر لازم بود دستی بده.
 */

declare(strict_types=1);

$env = static function (string $key, string $default = ''): string {
    $v = getenv($key);
    return ($v === false || $v === '') ? $default : (string) $v;
};

return [
    'owner_email' => $env('ARTAX_OWNER_EMAIL', 'kiyan.rahmati.ss@gmail.com'),
    'from_email'  => $env('ARTAX_FROM_EMAIL', 'noreply@artaxdev.ir'),
    'data_dir'    => dirname(__DIR__) . '/data',

    // بسته‌ها — قیمت‌ها به تومان. همین کلیدها در pricing.html استفاده شده‌اند.
    'packages' => [
        'starter'  => ['title' => 'سایت تک‌صفحه‌ای',            'price' => 2500000],
        'business' => ['title' => 'سایت شرکتی / فروشگاهی',     'price' => 6500000],
        'store'    => ['title' => 'فروشگاه آنلاین / وب‌اپلیکیشن', 'price' => 12000000],
        'ai'       => ['title' => 'راهکار هوش مصنوعی و بات',    'price' => 8000000],
        'custom'   => ['title' => 'پروژه سفارشی (توافقی)',      'price' => 0],
    ],

    // درگاه پرداخت زرین‌پال (API v4)
    'zarinpal' => [
        'merchant_id'  => $env('ZARINPAL_MERCHANT_ID', ''),
        'sandbox'      => filter_var($env('ZARINPAL_SANDBOX', 'true'), FILTER_VALIDATE_BOOLEAN),
        'callback_url' => $env('ZARINPAL_CALLBACK_URL', ''), // خالی = ساخت خودکار
    ],
];
