# ARTAX DEV — Ruby API (Sinatra)

بک‌اند جایگزین و سبک برای فرم تماس و سفارش‌ها (PHP بک‌اند اصلی و شامل درگاه زرین‌پال است).

## مسیرها

| متد | مسیر | توضیح |
|---|---|---|
| `POST` | `/contact` | فرم تماس — فیلدها: `name`, `email`, `subject`, `message` |
| `POST` | `/order` | سفارش پروژه (`type=order`) یا درخواست همکاری (`type=collab`) |
| `GET` | `/health` | بررسی سلامت سرویس |

سفارش‌ها در `../data/orders.jsonl` ذخیره می‌شوند (همان فایل بک‌اند PHP).

## اجرا

```bash
cd ruby
bundle install
bundle exec ruby app.rb          # http://localhost:4567
```

## تنظیمات محیطی

| متغیر | پیش‌فرض | توضیح |
|---|---|---|
| `SMTP_HOST` | — | اگر ست نشود، ایمیل‌ها فقط در کنسول چاپ می‌شوند (حالت توسعه) |
| `SMTP_PORT` | `587` | پورت SMTP |
| `SMTP_USER` / `SMTP_PASS` | — | اطلاعات SMTP |
| `SMTP_FROM` | `noreply@artaxdev.ir` | فرستنده |
| `ARTAX_OWNER_EMAIL` | `kiyan.rahmati.ss@gmail.com` | دریافت‌کننده |

## اتصال به فرانت‌اند

در `js/app.js` آدرس‌ها را به Ruby تغییر بده:

```js
const API_ENDPOINT   = "http://localhost:4567/contact";
const ORDER_ENDPOINT = "http://localhost:4567/order";
```
