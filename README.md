# Hilook Overseas online store

The website for **hilookoverseas.com**: a shop for sarees, jewellery, cushion covers, blankets, crochet and handicrafts, with an admin panel to manage products and orders.

**What it can do**

- **Shop:** home page, categories, product pages with photo gallery and options (colour, size), search with price filters, cart, and delivery check by pincode.
- **Customers:** log in with a one-time code sent to their email (no password), checkout, order history and tracking.
- **Payments:** Razorpay (UPI, cards, netbanking, wallets) and cash on delivery.
- **Delivery:** Shiprocket shows the shipping charge and checks the pincode. Paid orders are sent to Shiprocket automatically.
- **Admin** at `/admin`: add, edit, hide and delete products with photos, stock and options. Upload many products from a CSV file. Manage orders and shipments and see payments.
- **Security:** database security rules on every table, prices and stock always checked on the server, payment signatures verified, rate limits on login and checkout, and secure browser headers.

**What it costs:** ₹0 a month for hosting and the database on the free plans of Vercel and Supabase. You pay only Razorpay's fee per online payment (about 2%) and Shiprocket's charge per parcel. You already own the domain.

---

## Setting it up, step by step

You do not need to code. Follow these steps in order. Keep your keys private: never paste them in a chat, email or on GitHub. They only go into Vercel.

### Step 1. Set up the database (Supabase), about 10 minutes

1. Go to [supabase.com](https://supabase.com), sign in, and open your project `hilook` (Mumbai region).
2. In the left menu, click **SQL Editor**, then **New query**.
3. Open the file [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql) here on GitHub, click the **Copy raw file** button, paste it into the SQL Editor and click **Run**. You should see "Success".
4. Click **New query** again. Do the same with [`supabase/migrations/0002_category_tree.sql`](supabase/migrations/0002_category_tree.sql) (this lets categories have sub-categories). Then do the same with [`supabase/migrations/0004_api_grants.sql`](supabase/migrations/0004_api_grants.sql) (this lets the website read the tables; new Supabase projects need it). Then one more **New query** with [`supabase/seed.sql`](supabase/seed.sql). This adds 7 categories, 27 sub-categories and 35 sample products priced at ₹1, so the shop is not empty. You can edit, hide or delete them later in `/admin`.
5. Login emails: do **Step 1b** below. Without it, customers never get their login code.
6. Go to **Authentication → URL Configuration**. Set **Site URL** to your live address. Until hilookoverseas.com points to Vercel, use your Vercel address (like `https://hilook-store.vercel.app`). Change it to `https://hilookoverseas.com` once the domain works.
7. Go to **Project Settings → API Keys**. Keep this page open. You need three values in Step 3:
   - the **Project URL** (looks like `https://abcd.supabase.co`, shown under **Project Settings → Data API**, or on the project home page)
   - the **Publishable key** (starts with `sb_publishable_`)
   - the **Secret key** (starts with `sb_secret_`; click to reveal). Treat this like a bank password.

### Step 1b. Make login codes reach every customer (Brevo, free), about 20 minutes

Supabase's built-in email sender only emails **your own Supabase team members**, at most 2 an hour, and it will not let you edit the email. So customers get no code until you connect a free email service. Brevo's free plan sends 300 emails a day.

**In Brevo**

1. Sign up at [brevo.com](https://www.brevo.com) (free plan).
2. Click your name (top right) → **Senders, Domains & Dedicated IPs** → **Domains** → **Add a domain**. Type `hilookoverseas.com`.
3. Brevo shows a few DNS records (TXT and CNAME, for "Brevo code", DKIM and DMARC). Open your domain control panel in another tab, go to **DNS / Zone editor**, and add each record exactly as Brevo shows it. Back in Brevo, click **Authenticate**. It can take from a few minutes up to 48 hours to turn green.
4. Go to **Senders** → **Add a sender**. Name: `Hi-Look Overseas`. Email: `no-reply@hilookoverseas.com`.
5. Click the gear icon → **SMTP & API** → **SMTP** tab. Note the **Login** shown there and click **Generate a new SMTP key**. Copy the key straight into Supabase in the next part. Do not paste it anywhere else.

**In Supabase**

6. Go to **Authentication → Emails → SMTP Settings**. Turn on **Enable custom SMTP** and fill in:
   - Sender email: `no-reply@hilookoverseas.com`
   - Sender name: `Hi-Look Overseas`
   - Host: `smtp-relay.brevo.com`
   - Port: `587`
   - Minimum interval: leave `60`
   - Username: the **Login** from Brevo's SMTP tab
   - Password: the SMTP key

   Click **Save changes**.
7. Go to **Authentication → Rate Limits**. Set "emails sent per hour" to `100` and save.
8. Go to **Authentication → Emails → Templates**. Edit **two** templates. New customers get "Confirm signup", returning customers get "Magic Link", so both need the code.
   - **Confirm signup**: subject `Your Hi-Look login code`, message:
   - **Magic Link**: the same subject and message.

   ```html
   <h2>Your Hi-Look Overseas login code</h2>
   <p>Enter this code to log in: <strong style="font-size:24px;letter-spacing:4px">{{ .Token }}</strong></p>
   <p>Or tap here: <a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email">Log in to Hi-Look</a></p>
   <p>The code works once and expires in 10 minutes. If you did not ask for it, ignore this email.</p>
   ```

   Click **Save** after each one.
9. Go to **Authentication → Sign In / Providers → Email** and set **Email OTP Length** to `6`, then **Save**. (New Supabase projects default to 8; the login page shows 6 boxes. If you keep 8, add `LOGIN_CODE_LENGTH` = `8` in Vercel instead.) On the same screen set **Email OTP Expiration** to `600` seconds (10 minutes), so a login code cannot be guessed or reused later.
10. Test: open your site in a private window, go to **Login**, enter an email that is not your Supabase login, and check the inbox (and spam). You should get a 6-digit code.

### Step 2. Set up Razorpay in test mode, about 5 minutes

1. Log in to the [Razorpay dashboard](https://dashboard.razorpay.com) and switch to **Test Mode** (toggle at the top).
2. Go to **Account & Settings → API Keys → Generate Test Key**. Copy the **Key Id** (starts with `rzp_test_`) and the **Key Secret**.
3. You will add the webhook after the site is online (Step 5).

### Step 3. Put the website online (Vercel), about 10 minutes

1. Go to [vercel.com](https://vercel.com) and click **Add New → Project**.
2. Find **hilook-store** in the list and click **Import**.
3. Open **Environment Variables** and add each of these (name on the left, value on the right):

   | Name | Value |
   |---|---|
   | `NEXT_PUBLIC_SITE_URL` | `https://hilookoverseas.com` |
   | `NEXT_PUBLIC_STORE_NAME` | `Hilook Overseas` |
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project URL |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key |
   | `SUPABASE_SECRET_KEY` | Supabase secret key |
   | `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Razorpay Key Id (`rzp_test_...`) |
   | `RAZORPAY_KEY_SECRET` | Razorpay Key Secret |
   | `RAZORPAY_WEBHOOK_SECRET` | Make up a long random password now, for example 30 letters and numbers. You will type the same one in Razorpay in Step 5. |
   | `FLAT_SHIPPING_FEE` | `79` (rupees charged for shipping while Shiprocket is not connected) |
   | `FREE_SHIPPING_ABOVE` | `999` (orders at or above this get free shipping; `0` turns this off) |
   | `SHOP_OPEN` | Leave it out until you are ready. `true` opens the shop for orders (Step 8). |
   | `ENABLE_COD` | `true` or `false` |
   | `COD_FEE` | `49` (extra charge for cash on delivery; `0` for none) |

   The full list with notes is in [`.env.example`](.env.example). Leave the Shiprocket ones out for now.
4. Click **Deploy**. After about 2 minutes you get an address like `hilook-store.vercel.app`. Open it: you should see the shop with sample products.

### Step 4. Make yourself the admin

1. On your new site, click **Log in**, enter your email, and type the code you receive.
2. In Supabase, open **SQL Editor → New query**, paste this with your own email, and click **Run**:

   ```sql
   update public.profiles set role = 'admin' where email = 'your-email@example.com';
   ```
3. Refresh the site. An **Admin** link appears at the top. Your admin panel is at `/admin`.

Only accounts with the admin role can open `/admin` or change products. Everyone else is a customer.

### Step 5. Connect Razorpay webhooks and test a payment

Webhooks let Razorpay tell the shop about a payment even if the customer closes the browser.

1. In Razorpay (Test Mode), go to **Account & Settings → Webhooks → Add New Webhook**.
2. **Webhook URL:** `https://www.hilookoverseas.com/api/webhooks/razorpay` (until your domain is connected, use your `vercel.app` address instead, and update it later). Keep the `www`: the address without it redirects, and Razorpay does not follow redirects.
3. **Secret:** the same value you used for `RAZORPAY_WEBHOOK_SECRET`.
4. **Active events:** tick `payment.captured`, `payment.failed`, `order.paid` and `payment_link.paid` (the last one is for WhatsApp orders). Click **Create Webhook**.
5. Place a test order on your site. In the Razorpay window, pay with UPI ID `success@razorpay`, or use a test card from [Razorpay's test card list](https://razorpay.com/docs/payments/payments/test-card-details/). No real money is charged in test mode.
6. Check `/admin/orders`. The order shows as **Paid**, and stock went down.

### Step 6. Connect your domain hilookoverseas.com, about 15 minutes plus waiting

1. In Vercel, open the project, go to **Settings → Domains**, and add `hilookoverseas.com`. Also add `www.hilookoverseas.com` and choose to redirect it to `hilookoverseas.com`.
2. Vercel shows the DNS records to add. Usually they are:

   | Type | Name / Host | Value |
   |---|---|---|
   | A | `@` | the IP address Vercel shows (often `76.76.21.21`) |
   | CNAME | `www` | the value Vercel shows (often ending in `vercel-dns.com`) |

   Always copy the exact values Vercel shows you, because they can differ per project.
3. Log in to your domain's control panel (cPanel or similar). Open **Zone Editor** or **DNS Management** for hilookoverseas.com.
   - Edit the existing **A** record whose name is `hilookoverseas.com` or `@`, and change its value to Vercel's IP. If there are other A records for `@`, delete them.
   - Edit or add the **CNAME** record for `www` with Vercel's value. If `www` has an A record, delete it first.
   - Do not touch MX records. They handle your email.
4. Wait. It usually works within an hour, sometimes up to 24 hours. Vercel shows a green tick when ready, and sets up the padlock (HTTPS) for free.
5. If you used the `vercel.app` address in the Razorpay webhook, change it to `https://www.hilookoverseas.com/api/webhooks/razorpay`.

### Step 7. Connect Shiprocket for real shipping rates and automatic shipments

Until you do this, the shop charges the flat shipping fee and you ship orders by hand (type the tracking number in the order page in admin).

1. In [Shiprocket](https://app.shiprocket.in), add your **pickup address** under **Settings → Pickup Addresses**. Note its nickname (for example `Primary`) and pincode.
2. Go to **Settings → API → Configure → Create an API User**. Use a different email from your main Shiprocket login and set a password.
3. Add these in Vercel (**Settings → Environment Variables**), then go to **Deployments** and click **Redeploy** on the latest one:

   | Name | Value |
   |---|---|
   | `SHIPROCKET_EMAIL` | the API user email |
   | `SHIPROCKET_PASSWORD` | the API user password |
   | `SHIPROCKET_PICKUP_PINCODE` | your pickup pincode |
   | `SHIPROCKET_PICKUP_LOCATION` | your pickup address nickname, for example `Primary` |

Now checkout shows the real courier charge for the customer's pincode (still free above `FREE_SHIPPING_ABOVE`), and refuses pincodes no courier serves. Every paid or cash-on-delivery order is created in Shiprocket automatically. Open the order in `/admin/orders`, click **Assign courier and request pickup**, then print the label from Shiprocket. Customers see the tracking number and live status under **My orders**.

> Shiprocket has no test mode. Orders created there are real, but you are only charged when a courier picks up a parcel. Cancel any test order in Shiprocket.

### Step 8. Go live

1. Edit your business details in [`src/lib/policies.ts`](src/lib/policies.ts): replace every `[square bracket]` with your email, phone, address and city. You can do this on GitHub: open the file, click the pencil icon, edit, and click **Commit changes**. Vercel updates the site automatically in about 2 minutes. Razorpay checks these pages (Contact, Shipping, Refunds, Terms, Privacy) during approval.
2. Complete KYC in Razorpay. Once approved, switch to **Live Mode**, generate **Live** API keys and create the webhook again in Live Mode (same URL, events and a new secret).
3. In Vercel, replace `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` and `RAZORPAY_WEBHOOK_SECRET` with the live values, then **Redeploy**.
4. Open the shop: in Vercel, add `SHOP_OPEN` with the value `true`, then **Redeploy**. Until then the site says "Opening soon" and only an admin can check out, for test orders. To close it again, change the value to `false` and redeploy.
5. Hide or delete the sample products in `/admin/products`, and add your own. You are open for business.

### Step 9. WhatsApp chatbot (optional), about 45 minutes

Customers can message your shop on WhatsApp to browse categories, order with a product code (paying with a Razorpay link or cash on delivery), track an order, raise a support ticket or talk to you. Chats show up in `/admin/whatsapp` and tickets in `/admin/tickets`.

**Cost:** Meta charges no monthly fee. Replies to customers are free for the first 1,000 a month per number and about ₹0.12 each after that. Messages you start yourself more than 24 hours after the customer last wrote need a paid "template" and are not used by this bot.

**You need:** a phone number for the shop that can receive an SMS or call, and that is **not** registered on WhatsApp or the WhatsApp Business app. (If it is, delete that WhatsApp account first in the app: Settings → Account → Delete account.) A new SIM is simplest.

1. **Run the database update.** In Supabase, open **SQL Editor → New query**, paste all of [`supabase/migrations/0003_whatsapp.sql`](supabase/migrations/0003_whatsapp.sql) and click **Run**. It is safe to run twice.
2. **Create a Meta business portfolio** at [business.facebook.com](https://business.facebook.com) with your company name, Hi-Look Overseas.
3. **Create a Meta app.** Go to [developers.facebook.com](https://developers.facebook.com) → **My Apps → Create App**. Choose the use case **Connect with customers through WhatsApp**, and link it to your business portfolio.
4. **Add your number.** In the app, open **WhatsApp → API Setup**. Click **Add phone number**, type the display name (for example "Hi-Look Overseas"), choose a category (Shopping and retail), and verify the number with the code Meta sends. Then pick your number in the **From** list and copy its **Phone number ID** (a long number, not the phone number itself).
5. **Add a payment method** in **WhatsApp Manager → Billing / Payment methods**, so you can go past the free messages.
6. **Get a permanent access token.**
   1. Go to **Business settings → Users → System users → Add**. Name it "hilook-bot" with the **Admin** role.
   2. Click **Assign assets**: give it **Full control** of your app and your WhatsApp account.
   3. Click **Generate new token**, pick your app, set expiry to **Never**, and tick `whatsapp_business_messaging` and `whatsapp_business_management`. Copy the token right away; Meta shows it only once.
7. **Copy the app secret** from **App settings → Basic → App secret → Show**.
8. **Add these in Vercel** (Project → Settings → Environment Variables), then **Redeploy**:
   - `WHATSAPP_ACCESS_TOKEN`: the token from step 6
   - `WHATSAPP_PHONE_NUMBER_ID`: from step 4
   - `WHATSAPP_APP_SECRET`: from step 7
   - `WHATSAPP_VERIFY_TOKEN`: any long password you make up, such as `hilook-` plus random letters
   - `NEXT_PUBLIC_WHATSAPP_NUMBER`: your shop number with 91 in front, digits only (for example `919876543210`). This shows the green chat button on the site.
   - Optional: `WHATSAPP_SUPPORT_HOURS`, such as `Mon to Sat, 10 AM to 7 PM`
9. **Connect the webhook.** In the Meta app, open **WhatsApp → Configuration → Webhook → Edit**. Callback URL: `https://www.hilookoverseas.com/api/webhooks/whatsapp` (or your `vercel.app` address). Verify token: the same `WHATSAPP_VERIFY_TOKEN`. Click **Verify and save**. Then under **Webhook fields**, click **Manage** and **Subscribe** to `messages`.
10. **Publish the app.** In the app dashboard, add your privacy policy URL `https://hilookoverseas.com/policies/privacy` under **App settings → Basic**, then switch **App mode** to **Live**.
11. **Check Razorpay** has `payment_link.paid` ticked in its webhook (Step 5).
12. **Test it.** From your personal WhatsApp, send "Hi" to the shop number. You should get the menu. Try ordering with a product code (the SKU shown on product pages), and check `/admin/whatsapp`. In Razorpay test mode, pay the link with UPI ID `success@razorpay`.

**Business verification** (Business settings → Security centre → Start verification, with GST or company papers) is not needed to start. It raises how many customers you can message a day and is needed for a green tick later.

### Step 10. Usernames, profile photos and mobile-number login

**Part A (needed now, 2 minutes): usernames and profile photos.** In Supabase, open **SQL Editor → New query**, paste all of [`supabase/migrations/0005_profiles_username.sql`](supabase/migrations/0005_profiles_username.sql) and click **Run**. It adds usernames, date of birth and profile photos (a new `avatars` storage bucket). It is safe to run twice. New customers then pick a username right after their first login code, and everyone can edit their details at **My account → Edit profile** (`/account/profile`).

**Part B (optional, when you are ready): login with a mobile number.** The "Mobile number" tab on the login page says "coming soon" until this is done. Supabase does not send texts itself, so the website sends the code for it. Two ways, pick one:

| | WhatsApp code (recommended) | SMS code (Fast2SMS) |
|---|---|---|
| Cost per login | about ₹0.12 to ₹0.15 (Meta's "authentication" rate) | about ₹0.25 |
| Fixed cost | none | DLT registration, about ₹5,900 a year |
| Setup | finish Step 9 (WhatsApp) first, then 1 template | DLT approval can take 1 to 2 weeks |

*WhatsApp code:*
1. Finish Step 9 so `WHATSAPP_ACCESS_TOKEN` and `WHATSAPP_PHONE_NUMBER_ID` are in Vercel.
2. In **WhatsApp Manager → Message templates → Create template**, choose **Authentication**, name it `login_code`, language **English**, delivery **Copy code**. Submit; approval is usually quick.

*SMS code (only if you prefer SMS):* register your business on a DLT portal (for example Jio or Vodafone DLT), get a sender ID (such as `HILOOK`) and an approved OTP template like `{#var#} is your Hi-Look login code. Do not share it.`, then create a [Fast2SMS](https://www.fast2sms.com) account, add the DLT details there and copy the API key.

*Then, for either way:*
1. In Supabase, open **Authentication → Sign In / Providers → Phone**, turn **Enable phone provider** on and save (pick any SMS provider in the list; it is not used, the hook below replaces it). If it asks for provider details, leave them empty or use placeholders.
2. Open **Authentication → Auth Hooks → Add hook → Send SMS hook**. Choose **HTTPS**, URL `https://www.hilookoverseas.com/api/webhooks/auth-sms`, click **Generate secret**, copy the secret (it starts with `v1,whsec_`) and **Create**.
3. In Vercel add these, then **Redeploy**:
   - `SEND_SMS_HOOK_SECRET`: the secret from step 2
   - `ENABLE_PHONE_LOGIN`: `true`
   - For WhatsApp: `OTP_CHANNEL` = `whatsapp` (and `WHATSAPP_OTP_TEMPLATE` only if you named the template something other than `login_code`)
   - For SMS: `OTP_CHANNEL` = `fast2sms`, plus `FAST2SMS_API_KEY`, `FAST2SMS_SENDER_ID` and `FAST2SMS_TEMPLATE_ID`
4. Test: log out, choose **Mobile number**, enter your number and type the code you get.

Customers who log in by mobile number have no email, so checkout asks them for one for order updates.

---

## Everyday use

- **Add a product:** `/admin/products/new`. Add photos straight from your phone. They are resized automatically. Use **Options** for colours or sizes, each with its own stock.
- **Add many products at once:** `/admin/products/import`. Download the sample CSV, fill it in Excel or Google Sheets, save as CSV and upload. Rows with an existing SKU update that product.
- **Hide a product** without deleting it: click **Hide** in the product list, or untick **Visible in the shop**.
- **Orders:** `/admin/orders` shows orders to ship first. Open one to create the shipment, assign a courier, change the status or add a private note. A ⚠️ means the order needs your attention, for example a payment amount that did not match.
- **Cancelling:** set the status to **Cancelled** and leave **Put the items back in stock** ticked. If the order has a Shiprocket shipment, cancel it there too.
- **Refunds:** refund in the Razorpay dashboard, then set the order status to **Refunded**. For a parcel that came back, tick **Put the items back in stock** only if you can sell the items again.
- **Categories:** `/admin/categories` to add, rename, reorder or delete.
- **WhatsApp:** `/admin/whatsapp` lists chats, with **Needs reply** at the top. Open one to reply. Replying pauses the bot for that customer; click **Hand back to bot** when you're done, or the customer can type MENU. WhatsApp only allows free-form replies within 24 hours of the customer's last message.
- **Tickets:** `/admin/tickets`. Set each one to In progress or Resolved, and use **Open chat** to answer on WhatsApp.

## Good to know

- Free plan limits are generous for a new shop: Supabase gives 500 MB of database and 1 GB of photo storage. Photos are shrunk to about 100 to 300 KB each, so that is several thousand photos. A free Supabase project pauses after 7 days with no visits at all. Any visitor activity keeps it awake.
- Stock goes down when a payment succeeds or a cash-on-delivery order is placed. If two people pay for the last item at the same moment, the second order is marked ⚠️ so you can refund it.
- Website customers must log in (with an email code) to check out, so every website order has a verified email and shows in their order history. WhatsApp orders are linked to the customer's WhatsApp number instead, and email is optional.

## For developers

Next.js 16 (App Router, TypeScript), Tailwind CSS 4, Supabase (Postgres, Auth, Storage) and Zod.

```bash
npm install
cp .env.example .env.local   # fill in values
npm run dev                  # http://localhost:3000
npm run lint && npm test && npm run build
```

- `src/app`: pages (storefront, `/account`, `/admin`) and API routes (`/api/checkout/*`, `/api/webhooks/razorpay`, `/api/webhooks/whatsapp`, `/api/pincode`)
- `src/lib/whatsapp`: WhatsApp Cloud API client, webhook parsing, and the bot (`bot.ts`, pure logic behind a `BotStore` interface; `store.ts` is the Supabase/Razorpay implementation). WhatsApp orders use Razorpay Payment Links and are marked paid on `payment_link.paid`.
- `src/lib/orders.ts`: server-side pricing, shipping quote, `markOrderPaid` (idempotent, shared by checkout verify and webhook)
- `src/lib/razorpay.ts`, `src/lib/shiprocket.ts`: API clients
- `src/proxy.ts`: session refresh and login redirect for private pages
- `supabase/migrations`: schema, RLS policies, storage bucket, stock and rate-limit functions
- Money is stored as integer paise everywhere.


## Order emails and stock return (migration 0007)

1. In Supabase, open **SQL Editor → New query**, paste all of `supabase/migrations/0007_stock_return.sql` and press **Run**. It is safe to run before or after the website updates. Until you do, cancelled orders do not return their stock.
2. In Brevo, open **Settings → SMTP & API → API keys** and click **Generate API key**. This is a different key from the SMTP key used for login codes. If you choose **Restricted** access, allow transactional emails.
3. In Vercel, add `BREVO_API_KEY` with that key, then **Redeploy**.
4. In Brevo, under your name → **Security → Authorized IPs**, keep the blocking of unknown IP addresses off for API keys. Vercel's address changes, so blocking would stop the emails.
5. Place a test order. You get a "New order" email and the customer gets a confirmation. If nothing arrives, look at Brevo's transactional email logs and the Vercel logs.

Customers get an email when an order is confirmed, shipped, cancelled or refunded. Alerts go to the email in `src/lib/business.ts` unless you set `ORDER_ALERT_EMAIL`. The sender is `no-reply@hilookoverseas.com` unless you set `ORDER_EMAIL_FROM`. Replies go to your shop email. Brevo's free plan sends 300 emails a day, shared with login codes.

Parcel sizes for Shiprocket are in `src/lib/parcel.ts`. Change them if your real packets are bigger or smaller.

## GST invoices (migration 0008)

1. In Supabase, open **SQL Editor → New query**, paste all of `supabase/migrations/0008_gst_invoices.sql` and press **Run**. It is safe to run before or after the website updates.
2. Open **Admin → GST** and type the HSN code and GST rate your CA gave you for each category. If one product is different, set it on that product's page.
3. When you pack an order, open it in **Admin → Orders**, press **Create invoice**, then **Open and print**. Sign the printed copy and put it in the parcel. Customers also see it on their order page.

Invoices are numbered in order for each financial year (HL/26-27/0001) and cannot be changed afterwards. Orders paid with Razorpay test keys get none. If your CA says delivery must not be taxed, change `GST_ON_DELIVERY` in `src/lib/gst.ts`. Credit notes for orders cancelled after invoicing are not built yet.

## Security, privacy and complaints (migration 0006)

1. In Supabase, open **SQL Editor → New query**, paste all of `supabase/migrations/0006_security.sql` and press **Run**. It is safe to run before or after the website updates.
2. Open `/admin` on your site and add an authenticator app (Google or Microsoft Authenticator) straight away. Until you do, your email code alone still opens the admin page. After that, both the website and the database ask for the app's code.
3. Your legal and contact details are in `src/lib/business.ts`. Change them there. They appear on the policy pages, the complaints page and the footer.
4. Check **Admin → Complaints** often. The law asks for a reply within 48 hours and a solution within a month.
5. For every product, fill in **Legal details** (country of origin, maker, quantity, expiry).

6. Run `supabase/migrations/0008_profile_limits.sql` in the SQL Editor the same way. It adds extra locks on customer profiles.

*Lost the phone with your authenticator app?* In Supabase, open **SQL Editor** and run this with your own email, then set the app up again at `/admin`:

```sql
delete from auth.mfa_factors where user_id = (select id from auth.users where email = 'you@example.com');
```

Protect your Supabase, Vercel, GitHub, Razorpay and hosting accounts with two-step login too. Anyone who gets into those can get past the website's own protection.

## Bot check at login (Cloudflare Turnstile, free)

About 10 minutes. It stops bots from using your login to send hundreds of emails. Keep to this order: if Supabase asks for the check before the website has it, **nobody can log in**.

1. Make a free account at [dash.cloudflare.com](https://dash.cloudflare.com), open **Turnstile** and add a widget. Hostname: `hilookoverseas.com`. Mode: **Managed**. You don't need to move your domain to Cloudflare.
2. In Vercel → **Settings → Environment Variables**, add `NEXT_PUBLIC_TURNSTILE_SITE_KEY` with the **Site key**, then redeploy.
3. Open `/login` on your site and check that the **Send login code** button still works.
4. In Supabase, open **Authentication** and find **Bot and Abuse Protection** (also called **Attack Protection**). Turn on **Enable CAPTCHA protection**, choose **Turnstile**, paste the **Secret key** and save.
5. Log out and log in once to test it. If login fails, turn the Supabase switch off again and check the two keys.

## Sample catalogue and pictures

The sample product pictures in `public/catalogue/` are original illustrations drawn by
`scripts/generate-catalogue.mjs` (no stock photos, so no copyright or licence issues).
To change the sample products, edit `scripts/catalogue/data.mjs`, run
`node scripts/generate-catalogue.mjs`, and run the new `supabase/seed.sql` in the
Supabase SQL Editor. It is safe to run more than once.

Brand files: `public/brand/` holds the Hi-Look monogram and wordmark traced from the
original logo. Their shapes are unchanged; the site colours them with CSS.
Home page slides live in `src/lib/hero.ts`.
