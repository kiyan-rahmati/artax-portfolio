# ARTAX DEV — Portfolio

وب‌سایت حرفه‌ای و چندصفحه‌ای **تیم ARTAX DEV** — توسعه فرانت‌اند، بک‌اند و هوش مصنوعی.

> Engineering the Future

## 🗂️ صفحه‌ها و ساختار پوشه‌ها

صفحه اصلی در ریشه (`index.html`) است و بقیه صفحه‌ها هر کدام پوشه مستقل خودشان را دارند:

```
kiyan-portfolio-pro/
├── index.html                 # صفحه اصلی (هوم): هیرو، درباره، خدمات، مهارت‌ها،
│                              #   پیش‌نمایش ۳ پروژه زنده، نظرات، تیم، فرم تماس
├── projects/
│   └── index.html             # پروژه‌های زنده تیم (GitHub API) + آمار کلی + فیلتر عضو
├── pricing/
│   └── index.html             # نرخ‌نامه، فرم سفارش پروژه، درخواست همکاری، پرداخت آنلاین
├── kiyan/
│   └── index.html             # صفحه اختصاصی کیان رحمتی + پروژه‌های زنده خودش
├── sepanta/
│   └── index.html             # صفحه اختصاصی سپنتا حسینی + پروژه‌های زنده خودش
├── css/style.css
├── js/app.js                  # تم، منو، پروژه‌های زنده، فرم‌ها، پرداخت (AJAX)
├── php/
│   ├── config.php             # تنظیمات (ایمیل، بسته‌ها، زرین‌پال)
│   ├── lib.php                # توابع مشترک (JSON، JSONL، HTTP)
│   ├── contact.php            # فرم تماس (AJAX)
│   ├── order.php              # ثبت سفارش پروژه و درخواست همکاری
│   ├── payment.php            # درخواست پرداخت زرین‌پال (API v4)
│   └── payment-callback.php   # تأیید پرداخت و صفحه نتیجه
├── ruby/                      # بک‌اند جایگزین Ruby/Sinatra
│   ├── app.rb                 # POST /contact و POST /order (مشابه PHP)
│   ├── Gemfile
│   └── README.md
├── data/                      # ذخیره سفارش‌ها و تراکنش‌ها (orders.jsonl / payments.jsonl)
│   ├── .htaccess              # مسدود کردن دسترسی مستقیم وب
│   └── index.html
├── assets/
│   ├── logo.png               # لوگوی اصلی ARTAX DEV
│   ├── logo.svg               # فالبک وکتوری لوگو
│   └── team/{kiyan,sepanta}.jpg
├── .htaccess                  # هدرهای امنیتی، فشرده‌سازی، کش، 404
├── robots.txt
├── sitemap.xml
├── 404.html
└── README.md
```

## 👥 اعضای تیم

- **کیان رحمتی** — بنیان‌گذار و مدیر ARTAX DEV · دانشجوی مهندسی کامپیوتر · توسعه‌دهنده وب
  (HTML, CSS, JavaScript, PHP, Laravel, SQL/MySQL, AJAX, Git, C#, .NET)
  صفحه اختصاصی: `kiyan/index.html`
- **سپنتا حسینی** — دانشجوی مهندسی مکانیک · علاقه‌مند به هوش مصنوعی
  (Python, AI & Machine Learning, Engineering Applications)
  صفحه اختصاصی: `sepanta/index.html`

عکس‌ها در `assets/team/` هستند (`kiyan.jpg` و `sepanta.jpg`) و در کارت‌های تیم دایره‌ای برش داده می‌شوند.

## ✨ ویژگی‌ها

- **۵ پوسته**: ۳ تیره (`obsidian` پیش‌فرض، `navy`، `emerald`) + ۲ روشن (`ivory`، `pearl`) — انتخاب کاربر در `localStorage` ذخیره می‌شود.
- کاملاً **ریسپانسیو** و **RTL** با فونت وزیرمتن.
- **پروژه‌های زنده از GitHub API**: لیست ریپازیتوری‌های عمومی هر دو حساب
  (`kiyan-rahmati` و `sepanta-hosseini`) به‌صورت خودکار خوانده می‌شود؛ هر پروژه جدید خودکار نمایش داده می‌شود.
  - آمار کلی در صفحه پروژه‌ها: تعداد پروژه، ستاره‌ها، تعداد زبان‌ها، آخرین به‌روزرسانی
  - فیلتر بر اساس عضو تیم (همه / کیان / سپنتا)
  - کش ۱۰ دقیقه‌ای در `sessionStorage` + دکمه بروزرسانی
  - لیست جایگزین (fallback) در صورت قطعی یا محدودیت GitHub API
- **صفحه نرخ‌نامه و سفارش**:
  - ۵ بسته: تک‌صفحه‌ای (۲٬۵۰۰٬۰۰۰)، شرکتی/فروشگاهی (۶٬۵۰۰٬۰۰۰ — پیشنهاد ویژه)،
    فروشگاه/وب‌اپ (۱۲٬۰۰۰٬۰۰۰)، هوش مصنوعی و بات (۸٬۰۰۰٬۰۰۰)، سفارشی (توافقی)
  - تب «سفارش پروژه» و تب «درخواست همکاری» با اعتبارسنجی کامل
  - ۳ روش پرداخت: **آنلاین (زرین‌پال)**، کارت به کارت، هماهنگی تلفنی
  - دکمه «ثبت سفارش این بسته» روی هر کارت، بسته را انتخاب و فرم را باز می‌کند
  - پشتیبانی از `?package=ai` در آدرس برای انتخاب خودکار بسته
- فرم تماس با **AJAX** (PHP یا Ruby)
- انیمیشن‌های اسکرول، preloader، منوی موبایل، back-to-top، ها نیپات ضد اسپم و محدودیت نرخ ارسال.

> **حالت نمایشی روی هاست استاتیک:** اگر سایت را روی GitHub Pages یا هر هاست بدون PHP بگذارید،
> فرم سفارش/همکاری پیام «ثبت نمایشی» با کد `ARX-DEMO-...` نشان می‌دهد و پرداخت آنلاین انجام نمی‌شود.
> به‌محض انتقال به هاست PHP (یا اتصال به بک‌اند Ruby)، ثبت واقعی سفارش‌ها فعال می‌شود.

## 🎨 تغییر لوگو

فایل `assets/logo.png` را جایگزین کن (بدون تغییر کد). آدرس لوگو در بالای `js/app.js` هم قابل تنظیم است:

```js
const LOGO_SRC = PAGE_BASE + "assets/logo.png";
const LOGO_FALLBACK = PAGE_BASE + "assets/logo.svg";
```

## 🖥️ اجرای محلی

```bash
# بک‌اند PHP (پیش‌فرض)
cd kiyan-portfolio-pro
php -S localhost:8000
# مرورگر: http://localhost:8000
```

در این حالت مسیرهای `/projects/index.html`، `/pricing/index.html`، `/kiyan/index.html` و `/sepanta/index.html` کار می‌کنند و فرم‌ها به PHP وصل‌اند.

> نکته: سرور داخلی PHP فایل `.htaccess` را نمی‌خواند؛ روی هاست Apache پوشه `data/` با `.htaccess` مسدود است.
> اگر روی Nginx مستقر می‌کنی این خط را به کانفیگ اضافه کن:
> `location ^~ /data/ { deny all; }`

## 💳 فعال‌سازی پرداخت آنلاین (زرین‌پال)

کد درگاه (API v4) از قبل در `php/payment.php` و `php/payment-callback.php` پیاده‌سازی شده است. برای فعال شدن:

1. از پنل زرین‌پال یک `merchant_id` (مرچنت کد ۳۶ کاراکتری) بگیر.
2. آن را یا در متغیر محیطی `ZARINPAL_MERCHANT_ID` بگذار یا در `php/config.php` مقدار پیش‌فرض `merchant_id` را جایگزین کن.
3. برای تست روی سندباکس، `ZARINPAL_SANDBOX=true` (پیش‌فرض) و مرچنت کد سندباکس را بگذار؛ برای پرداخت واقعی `ZARINPAL_SANDBOX=false`.
4. آدرس برگشت (callback) به‌صورت خودکار از دامنه و مسیر `php/payment-callback.php` ساخته می‌شود؛ در صورت نیاز با `ZARINPAL_CALLBACK_URL` دستی تنظیمش کن (باید با `https://` باشد).

جریان پرداخت:
`فرم سفارش → php/order.php (ذخیره در data/orders.jsonl) → php/payment.php (درخواست به زرین‌پال) → درگاه → php/payment-callback.php (تأیید verify و صفحه موفقیت/خطا)`

- اگر `merchant_id` خالی باشد، سفارش ذخیره می‌شود ولی `payment.php` خطای `gateway_unconfigured` برمی‌گرداند و کاربر پیام راهنما (کارت به کارت/تماس) می‌بیند.
- برای بسته «سفارشی» (مبلغ ۰) یا روش‌های کارت به کارت/تلفنی، سفارش فقط ثبت می‌شود.
- مبلغ همیشه سمت سرور از روی `php/config.php` محاسبه می‌شود (نه از فرم).

### تنظیمات ایمیل اطلاع‌رسانی (`php/config.php`)

| متغیر محیطی | پیش‌فرض | توضیح |
|---|---|---|
| `ARTAX_OWNER_EMAIL` | `kiyan.rahmati.ss@gmail.com` | دریافت‌کننده سفارش‌ها و پیام‌ها |
| `ARTAX_FROM_EMAIL` | `noreply@artaxdev.ir` | فرستنده ایمیل‌های اطلاع‌رسانی |
| `ZARINPAL_MERCHANT_ID` | خالی | مرچنت کد زرین‌پال |
| `ZARINPAL_SANDBOX` | `true` | `true` سندباکس، `false` پرداخت واقعی |
| `ZARINPAL_CALLBACK_URL` | خالی (خودکار) | آدرس بازگشت پرداخت |

اگر `mail()` روی هاست فعال نباشد، سفارش همچنان در `data/orders.jsonl` ذخیره می‌شود و فقط ایمیل ارسال نمی‌شود.

## 💎 بک‌اند Ruby (Sinatra) — اختیاری

```bash
cd ruby
bundle install
bundle exec ruby app.rb          # http://localhost:4567
```

مسیرها: `POST /contact`، `POST /order` (سفارش و درخواست همکاری، ذخیره در `data/orders.jsonl`)، `GET /health`.
برای استفاده از Ruby به‌جای PHP، در بالای `js/app.js` آدرس‌ها را عوض کن:

```js
const API_ENDPOINT  = "http://localhost:4567/contact";
const ORDER_ENDPOINT = "http://localhost:4567/order";
```

پرداخت آنلاین زرین‌پال در بک‌اند PHP پیاده شده است؛ Ruby برای تماس و سفارش‌ها جایگزین سبک است.

## 🚀 دیپلوی

### هاست PHP (پیشنهادی)
کل پوشه را در `public_html` آپلود کن و مطمئن شو پوشه `data/` قابل نوشتن (writable) است. برای پرداخت آنلاین `ZARINPAL_MERCHANT_ID` را تنظیم کن (یا مستقیم در `php/config.php`). روی Apache فایل `data/.htaccess` از دسترسی مستقیم به لاگ سفارش‌ها جلوگیری می‌کند.

### هاست استاتیک (GitHub Pages / Netlify / Vercel)
نسخه فعلی روی **GitHub Pages** در آدرس زیر منتشر می‌شود:
`https://kiyan-rahmati.github.io/artax-portfolio-/`

روی GitHub Pages همه صفحات، ۵ پوسته، پروژه‌های زنده گیت‌هاب و فرم‌ها در **حالت نمایشی** کار می‌کنند
(PHP اجرا نمی‌شود، پس سفارش با کد `ARX-DEMO-...` نمایش داده می‌شود و پرداخت آنلاین فعال نیست).
برای فعال‌سازی واقعی سفارش‌ها و پرداخت زرین‌پال، پوشه را روی یک هاست PHP آپلود کن و
`ZARINPAL_MERCHANT_ID` را تنظیم کن، یا بک‌اند Ruby را روی Render/Railway/Fly اجرا کن.
فایل `.nojekyll` در ریشه باعث می‌شود GitHub Pages بدون پردازش Jekyll فایل‌ها را همان‌طور که هستند منتشر کند.

### Git
```bash
git init
git add .
git commit -m "ARTAX DEV — multi-page portfolio (live GitHub projects, pricing, orders)"
git remote add origin https://github.com/kiyan-rahmati/kiyan-rahmati.github.io.git
git push -u origin main
```
# artax-portfolio-
