# frozen_string_literal: true

# ARTAX DEV — Ruby API (Sinatra)
# A lightweight alternative to the PHP endpoints.
#
# Run:
#   bundle install
#   bundle exec ruby app.rb          # http://localhost:4567
#
# Endpoints:
#   POST /contact  → contact form            (fields: name, email, subject, message)
#   POST /order    → project orders & collaboration requests
#                    (fields: type=order|collab, name, email, phone, message, website,
#                     package, payment_method, deadline, budget, role, portfolio)
#   GET  /health   → health check
#
# Orders/collaboration requests are appended to ../data/orders.jsonl
# (protected by ../data/.htaccess on Apache).
# Set SMTP_* env vars to enable real email delivery; otherwise it logs to console.
# For online payments (Zarinpal) use the PHP endpoint php/payment.php.

require "sinatra"
require "json"
require "mail" # gem "mail"
require "time"
require "securerandom"
require "fileutils"

set :bind, "0.0.0.0"
set :port, ENV.fetch("PORT", 4567).to_i

DATA_DIR    = File.expand_path("../data", __dir__)
ORDERS_FILE = File.join(DATA_DIR, "orders.jsonl")

# Package catalog (Toman) — keep in sync with php/config.php and pricing/index.html
PACKAGES = {
  "starter"  => { "title" => "سایت تک‌صفحه‌ای",              "price" => 2_500_000 },
  "business" => { "title" => "سایت شرکتی / فروشگاهی",       "price" => 6_500_000 },
  "store"    => { "title" => "فروشگاه آنلاین / وب‌اپلیکیشن", "price" => 12_000_000 },
  "ai"       => { "title" => "راهکار هوش مصنوعی و بات",     "price" => 8_000_000 },
  "custom"   => { "title" => "پروژه سفارشی (توافقی)",        "price" => 0 }
}.freeze

PAYMENT_METHODS = %w[online card consult].freeze
DEADLINES       = %w[flexible urgent normal long].freeze

# Allow the static front-end to call this API from another origin.
before do
  headers "Access-Control-Allow-Origin" => "*",
          "Access-Control-Allow-Methods" => "POST, OPTIONS",
          "Access-Control-Allow-Headers" => "Content-Type, Accept"
  content_type :json
end

options "/contact" do
  200
end

options "/order" do
  200
end

# Health check
get "/health" do
  { status: "ok", service: "artax-dev-ruby", time: Time.now.utc.iso8601 }.to_json
end

# Contact endpoint
post "/contact" do
  payload = params
  name    = payload["name"].to_s.strip
  email   = payload["email"].to_s.strip
  subject = payload["subject"].to_s.strip
  message = payload["message"].to_s.strip

  errors = []
  errors << "نام و نام خانوادگی الزامی است." if name.empty?
  errors << "آدرس پست الکترونیک معتبر نیست." unless email.match?(/\A[^@\s]+@[^@\s]+\.[^@\s]+\z/)
  errors << "موضوع الزامی است." if subject.empty?
  errors << "متن پیام الزامی است." if message.empty?
  errors << "متن پیام بیش از حد طولانی است." if message.length > 5000

  unless errors.empty?
    status 422
    return { status: "error", message: errors.join(" ") }.to_json
  end

  body = <<~TEXT
    پیام جدید از فرم تماس ARTAX DEV
    ----------------------------------------
    نام: #{name}
    ایمیل: #{email}
    موضوع: #{subject}

    پیام:
    #{message}
    ----------------------------------------
    ارسال‌شده از وب‌سایت ARTAX DEV
  TEXT

  delivered = deliver_email(reply_to: email, subject: "پیام جدید: #{subject}", body: body)

  if delivered
    status 200
    { status: "success", message: "پیام شما با موفقیت ارسال شد. به‌زودی پاسخ می‌دهم." }.to_json
  else
    status 500
    { status: "error", message: "ارسال ایمیل با خطا مواجه شد. لطفاً دوباره تلاش کنید." }.to_json
  end
end

# Order + collaboration endpoint (mirrors php/order.php)
post "/order" do
  payload = params

  # Honeypot: bots that fill the hidden "website" field get a fake success without saving.
  unless payload["website"].to_s.strip.empty?
    return {
      status: "success",
      order_id: "ARX-#{Time.now.utc.strftime('%Y%m%d')}-0000",
      amount: 0,
      message: "درخواست شما با موفقیت ثبت شد."
    }.to_json
  end

  type    = payload["type"].to_s.strip
  type    = "order" if type.empty?
  unless %w[order collab].include?(type)
    status 422
    return { status: "error", message: "نوع درخواست نامعتبر است." }.to_json
  end

  name    = payload["name"].to_s.strip[0, 120]
  email   = payload["email"].to_s.strip.downcase[0, 190]
  phone   = payload["phone"].to_s.strip.tr("۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩", "01234567890123456789")[0, 30]
  message = payload["message"].to_s.strip[0, 5000]

  errors = []
  errors << "نام و نام خانوادگی الزامی است." if name.length < 2
  errors << "آدرس پست الکترونیک معتبر نیست." unless email.match?(/\A[^@\s]+@[^@\s]+\.[^@\s]+\z/)
  errors << "شماره تماس معتبر نیست." if !phone.empty? && !phone.match?(/\A[0-9+\-\s()]{7,20}\z/)
  errors << "توضیحات باید حداقل ۱۰ کاراکتر باشد." if message.length < 10
  errors << "تعداد لینک‌ها در توضیحات بیش از حد مجاز است." if message.scan(%r{https?://}i).length > 4

  package_key = ""
  package_title = ""
  amount = 0
  payment_method = ""
  deadline = ""
  budget = ""
  role = ""
  portfolio = ""

  if type == "order"
    package_key = payload["package"].to_s.strip
    pkg = PACKAGES[package_key]
    if pkg
      package_title = pkg["title"]
      amount = pkg["price"]
    else
      errors << "بسته انتخاب‌شده معتبر نیست."
    end

    payment_method = payload["payment_method"].to_s.strip
    payment_method = "consult" if payment_method.empty?
    errors << "روش پرداخت نامعتبر است." unless PAYMENT_METHODS.include?(payment_method)

    deadline = payload["deadline"].to_s.strip
    deadline = "normal" unless DEADLINES.include?(deadline)
    budget = payload["budget"].to_s.strip[0, 120]
  else
    role = payload["role"].to_s.strip[0, 120]
    errors << "حوزه همکاری را انتخاب کنید." if role.empty?
    portfolio = payload["portfolio"].to_s.strip[0, 300]
  end

  unless errors.empty?
    status 422
    return { status: "error", message: errors.join(" ") }.to_json
  end

  ensure_data_dir

  order_id = ""
  5.times do
    candidate = "ARX-#{Time.now.utc.strftime('%Y%m%d')}-#{SecureRandom.hex(2).upcase}"
    unless order_exists?(candidate)
      order_id = candidate
      break
    end
  end
  order_id = "ARX-#{Time.now.utc.strftime('%Y%m%d')}-#{SecureRandom.hex(3).upcase}" if order_id.empty?

  record = {
    id: order_id,
    type: type,
    status: "new",
    created_at: Time.now.utc.iso8601,
    name: name,
    email: email,
    phone: phone,
    package: package_key,
    package_title: package_title,
    amount: amount,
    payment_method: payment_method,
    deadline: deadline,
    budget: budget,
    role: role,
    portfolio: portfolio,
    message: message,
    ip: request.ip.to_s,
    user_agent: request.user_agent.to_s[0, 250]
  }

  begin
    File.open(ORDERS_FILE, "a") do |f|
      f.flock(File::LOCK_EX)
      f.puts(JSON.generate(record))
      f.flush
    end
  rescue StandardError => e
    warn "[ARTAX DEV][error] ذخیره سفارش: #{e.class}: #{e.message}"
    status 500
    return { status: "error", message: "ذخیره سفارش با خطا مواجه شد. لطفاً بعداً دوباره تلاش کنید." }.to_json
  end

  # Notify the team (best effort; never blocks the success response)
  if type == "order"
    subject = "سفارش جدید #{order_id} — #{package_title}"
    body = <<~TEXT
      سفارش جدید در ARTAX DEV
      ------------------------------------------
      کد پیگیری: #{order_id}
      نام: #{name}
      ایمیل: #{email}
      تلفن: #{phone.empty? ? '—' : phone}
      بسته: #{package_title} (#{format_toman(amount)})
      روش پرداخت: #{payment_method}
      زمان تحویل: #{deadline}
      بودجه: #{budget.empty? ? '—' : budget}

      توضیحات:
      #{message}
      ------------------------------------------
      ارسال‌شده از وب‌سایت ARTAX DEV
    TEXT
    response_message = "سفارش شما با کد پیگیری #{order_id} با موفقیت ثبت شد."
  else
    subject = "درخواست همکاری جدید #{order_id} — #{role}"
    body = <<~TEXT
      درخواست همکاری جدید در ARTAX DEV
      ------------------------------------------
      کد پیگیری: #{order_id}
      نام: #{name}
      ایمیل: #{email}
      تلفن: #{phone.empty? ? '—' : phone}
      حوزه همکاری: #{role}
      نمونه‌کار / لینک: #{portfolio.empty? ? '—' : portfolio}

      توضیحات:
      #{message}
      ------------------------------------------
      ارسال‌شده از وب‌سایت ARTAX DEV
    TEXT
    response_message = "درخواست همکاری شما با کد پیگیری #{order_id} با موفقیت ثبت شد. به‌زودی با شما تماس می‌گیریم."
  end

  deliver_email(reply_to: email, subject: subject, body: body)

  {
    status: "success",
    order_id: order_id,
    type: type,
    package: package_key,
    package_title: package_title,
    amount: amount,
    payment_method: payment_method,
    message: response_message
  }.to_json
end

# Simple 404 for unknown API routes
not_found do
  content_type :json
  { status: "error", message: "مسیر یافت نشد." }.to_json
end

helpers do
  # Ensure the data directory exists and is protected from direct web access.
  def ensure_data_dir
    FileUtils.mkdir_p(DATA_DIR, mode: 0o750)
    htaccess = File.join(DATA_DIR, ".htaccess")
    unless File.exist?(htaccess)
      File.write(htaccess, "Require all denied\n<IfModule !mod_authz_core.c>\nOrder allow,deny\nDeny from all\n</IfModule>\n")
    end
    index = File.join(DATA_DIR, "index.html")
    File.write(index, "") unless File.exist?(index)
  end

  # Check whether an order tracking code already exists.
  def order_exists?(order_id)
    return false unless File.exist?(ORDERS_FILE)

    File.foreach(ORDERS_FILE) do |line|
      line = line.strip
      next if line.empty?

      row = JSON.parse(line) rescue nil
      return true if row.is_a?(Hash) && row["id"] == order_id
    end
    false
  end

  # Format an amount in Toman (Latin digits; the front-end converts to Persian).
  def format_toman(amount)
    "#{amount.to_i.to_s.reverse.scan(/.{1,3}/).join(',').reverse} تومان"
  end

  # Send via SMTP if configured; otherwise print to stdout (dev mode).
  def deliver_email(reply_to:, subject:, body:)
    to = ENV.fetch("ARTAX_OWNER_EMAIL", "kiyan.rahmati.ss@gmail.com")

    unless ENV["SMTP_HOST"]
      puts "[ARTAX DEV][dev] #{subject} — از #{reply_to}"
      puts body
      return true
    end

    mail = Mail.new do
      from     ENV.fetch("SMTP_FROM", "noreply@artaxdev.ir")
      to       to
      subject  subject
      body     body
      reply_to reply_to
    end

    mail.delivery_method(:smtp,
      address:              ENV["SMTP_HOST"],
      port:                 ENV.fetch("SMTP_PORT", 587).to_i,
      user_name:            ENV["SMTP_USER"],
      password:             ENV["SMTP_PASS"],
      authentication:       :plain,
      enable_starttls_auto: true)

    mail.deliver!
    true
  rescue StandardError => e
    warn "[ARTAX DEV][error] #{e.class}: #{e.message}"
    false
  end
end
