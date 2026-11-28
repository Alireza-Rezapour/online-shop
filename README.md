<div align="center">

# Online Shop

**A full-stack, production-style clothing e-commerce platform with a complete storefront and admin back office.**

Built solo in about two weeks with Next.js 16, React 19, TypeScript, Prisma 7 and PostgreSQL.

[**Live demo**](https://online-shop-theta-lime.vercel.app/) · [Features](#features) · [Architecture](#architecture) · [Engineering decisions](#key-engineering-decisions) · [Quick start](#quick-start)

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?logo=postgresql&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-v4-06B6D4?logo=tailwindcss&logoColor=white)

<br />

![Storefront home page](docs/screenshots/home-desktop.png)

</div>

---

## Table of contents

- [Overview](#overview)
- [Try it in 30 seconds](#try-it-in-30-seconds)
- [Screenshots](#screenshots)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Key engineering decisions](#key-engineering-decisions)
- [Data model](#data-model)
- [Project structure](#project-structure)
- [Quick start](#quick-start)
- [Environment variables](#environment-variables)
- [Scripts](#scripts)
- [Deployment](#deployment)
- [Known limitations and roadmap](#known-limitations-and-roadmap)
- [About the author](#about-the-author)

---

## Overview

Online Shop is a complete clothing store: a customer-facing storefront (browse, search, favorite, review, check out) and a role-protected admin panel (catalog, orders, shipments, marketing content, analytics) on top of a relational data model with 30+ tables.

I built it to show how I design and ship a whole product, not just screens. The parts I focused on:

- **Correctness in the money path.** Prices are never trusted from the client, orders are created in transactions, and stock is reserved and released explicitly.
- **A maintainable backend.** Thin route handlers, services that hold the business logic, and Zod schemas next to each service.
- **A real admin experience.** Multi-step product wizard, drag-and-drop ordering, live previews, charts and moderation tools.
- **Localization done properly.** The whole UI is Persian (RTL) with Jalali dates and Toman pricing. This is a deliberate showcase of internationalization work, not a missing translation.

> **Note for reviewers who don't read Persian:** the storefront and admin are in Persian by design. The code, schema, comments and this documentation are in English.

## Try it in 30 seconds

**Live demo:** https://online-shop-theta-lime.vercel.app/

| What you want to see | How |
| --- | --- |
| The admin panel | Open the login page and click **Try the demo**. It signs you in to a **read-only** admin account. Every page is viewable, and write operations are blocked. |
| The customer experience | Register a normal account (email and password), then add items to the cart and go through checkout. |
| Manual admin login | `demo@example.com` / `Demo@12345` |

Checkout uses a **simulated payment gateway**, so no real money moves. See [Known limitations](#known-limitations-and-roadmap).

## Screenshots

| | |
| --- | --- |
| ![Shop the Look](docs/screenshots/shop-the-look.png) **Shop the Look**: editorial lookbook carousel | ![Product page](docs/screenshots/product-page.png) **Product page**: gallery, color and size selectors, reviews |
| ![Checkout](docs/screenshots/checkout.png) **Checkout**: 3-step wizard (address, review, payment) | ![Mobile](docs/screenshots/home-mobile.png) **Mobile storefront**: bottom bar, drawers, calm layout |
| ![Admin dashboard](docs/screenshots/admin-dashboard.png) **Admin dashboard**: sales and catalog analytics | ![Product wizard](docs/screenshots/admin-product-wizard.png) **Product wizard**: variants, stock, images |
| ![Hero editor](docs/screenshots/admin-hero-editor.png) **Hero editor**: live preview, scheduling, focal point | |

## Features

### Storefront

- **Home page** with a configurable hero slider, category grid, "New arrivals" and "Best sellers" carousels, collections carousel and a **Shop the Look** lookbook where each look links to its products.
- **Navigation**: desktop navbar with mega menu, cart preview, mobile bottom bar, and category and search drawers.
- **Search**: autosuggest in the navbar plus a full `/search` results page, backed by PostgreSQL full-text search (`tsvector` generated column with a GIN index).
- **Product pages**: image gallery, color and size selectors, quantity selector, tabs and reviews.
- **Collections** (`/collections/[slug]`), curated groups of products with optional start and end dates.
- **Cart** held in Redux. The cart only carries `variantId` and `quantity`; it never carries prices.
- **Checkout wizard**: shipping address, order review, payment. Includes an address book with a single default address and carrier selection.
- **Coupons**: percentage or fixed discounts with minimum order amount, maximum discount cap, total and per-user usage limits, and validity windows.
- **Reviews**: logged-in users can review a product once. Reviews go through moderation and get a server-computed **verified purchase** badge.
- **Favorites** (wishlist).
- **Authentication**: email and password sign up and login with [better-auth](https://www.better-auth.com/).

### Admin panel

- **Dashboard**: sales and catalog statistics with charts (Recharts via shadcn chart), Jalali dates and Toman currency.
- **Product management**: a multi-step wizard with draft saving after step 1, a color × size variant matrix, per-variant price and stock, auto-generated and editable SKUs, inline creation of categories, attributes, colors and sizes, and image upload. The product table supports filtering and management.
- **Catalog structure**: nested category tree, reusable size charts, attribute definitions per category, colors, and collections.
- **Order management**: order list and details, status updates with validated transitions, and clear error messages for invalid actions.
- **Payments and shipments**: payment records, carriers with costs, shipment creation, tracking codes and shipment status.
- **Review moderation**: approve, reject, reply and delete.
- **Marketing content**: hero slides (drag-and-drop reorder, active toggle, scheduling, focal point, text tone, 9-position content layout, live preview), Shop the Look editor with product search, and coupon management with pagination.
- **Access control**: every admin page and every admin API route checks the user's role.

### Platform

- **Direct-to-bucket image uploads** using presigned S3 URLs (Arvan Cloud S3, any S3-compatible storage works).
- **Read-only demo mode** so the live deployment can be explored safely.
- **Responsive and RTL** across the whole app, with a light and dark theme.

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | **Next.js 16** (App Router, route handlers), **React 19** with the React Compiler |
| Language | **TypeScript** |
| Database | **PostgreSQL** (Neon in production) |
| ORM | **Prisma 7** with the `@prisma/adapter-pg` driver adapter |
| Auth | **better-auth** (email and password, admin plugin, role-based access) |
| State and data fetching | **Redux Toolkit** and **RTK Query** (`injectEndpoints` per model) |
| Validation | **Zod** (schemas live next to services), **React Hook Form** |
| UI | **Tailwind CSS v4**, **shadcn/ui** (Radix), Lucide icons |
| Motion and carousels | **Framer Motion**, **Swiper**, **Embla** |
| Charts | **Recharts** |
| Drag and drop | **dnd-kit** |
| File storage | S3-compatible object storage via `@aws-sdk/client-s3` and presigned URLs |
| Hosting | **Vercel** (app), **Neon** (database), **Arvan Cloud** (images) |

## Architecture

```mermaid
flowchart LR
    B["Browser<br/>React 19 + RTK Query"] -->|"fetch"| R["Route Handlers<br/>/api and /api/admin"]
    R -->|"auth + validate"| S["Services<br/>business logic"]
    S --> P["Prisma Client"]
    P --> D[("PostgreSQL")]
    B -->|"presigned PUT"| O[("S3-compatible bucket")]
    R -->|"issue presigned URL"| O
```

The backend follows one pattern for every model:

| Layer | Responsibility |
| --- | --- |
| **Route handler** | Authenticate, authorize (role check where needed), validate input with Zod, call a service, shape the response. No business logic. |
| **Service** (`<model>.service.ts`) | All business rules and Prisma access. Multi-step writes run in `prisma.$transaction`. |
| **Schema** (`<model>.schema.ts`) | Zod schemas for inputs, shared by routes and forms. |
| **RTK Query API** (`<model>Api.ts`) | Typed client endpoints injected into one shared base API. |

Shared helpers keep handlers consistent: `withErrorHandling` for uniform error responses and `requireAdmin` for admin-only routes.

### Checkout and payment flow

```mermaid
sequenceDiagram
    participant C as Customer
    participant API as Route handlers
    participant S as Services
    participant DB as PostgreSQL
    participant G as Gateway (simulated)

    C->>API: Place order (variantId + quantity, address, coupon)
    API->>S: createOrderService
    S->>DB: Transaction: load variants, validate stock, price from DB, apply coupon, create Order + OrderItems (snapshots)
    S-->>C: orderId, total
    C->>API: Start payment
    API->>S: createPaymentService
    S->>DB: Create Payment (PENDING), reserve stock (reservedStock +qty)
    C->>G: Pay
    G->>API: Result callback
    API->>S: verifyPaymentService
    alt success
        S->>DB: Payment SUCCESS, Order PAID, stock -qty, reservedStock -qty
    else failure
        S->>DB: Payment FAILED, reservedStock -qty (order stays PENDING)
    end
```

### Order lifecycle

```mermaid
stateDiagram-v2
    [*] --> PENDING
    PENDING --> PAID: payment verified
    PENDING --> CANCELLED
    PAID --> PROCESSING
    PAID --> CANCELLED
    PROCESSING --> SHIPPED
    SHIPPED --> DELIVERED
    DELIVERED --> RETURNED
```

## Key engineering decisions

**1. The database is the only source of truth for money.**
The cart sends only `variantId` and `quantity`. Subtotal, sale prices, coupon discount, shipping fee and total are all recomputed on the server from database values. A tampered client cannot change what it pays.

**2. Orders are immutable snapshots.**
An order stores its own copy of the shipping address and, per line item, the SKU, product title, color, size, unit price, sale price, line total and image. Editing a product or deleting an address later never rewrites order history.

**3. Explicit stock reservation.**
`ProductVariant` has both `stock` and `reservedStock`. Starting a payment reserves stock, a successful verification commits it (both counters decrease), and any failure releases the reservation. That prevents overselling during the payment window, and a payment failure never leaves stock stuck.

**4. Safe, replaceable payment verification.**
`verifyPaymentService` refuses to touch a payment that is already `SUCCESS` or `FAILED`, so repeated callbacks are harmless. The gateway is a plain field on `Payment`, so the simulated gateway can be swapped for a real one without changing the order logic.

**5. Defense in depth for authorization.**
Admin pages are guarded in the admin layout (`session.user.role === "admin"`), and every admin API route independently calls `requireAdmin`. User-owned resources (addresses, reviews, coupon validation) always derive the user from the session. They never trust a `userId` sent by the client.

**6. Thin handlers, fat services.**
Keeping business rules in services makes them reusable (for example a payment callback and an admin action can call the same function) and easy to reason about. Zod schemas sit beside the services that use them.

**7. Database-native search.**
Product search uses a generated `tsvector` column with a GIN index instead of `LIKE '%term%'` scans or an extra search service. That keeps the stack small and queries fast.

**8. Uploads never pass through the server.**
The browser uploads straight to the bucket with a short-lived presigned URL. The server only issues the URL, which avoids serverless body-size limits and keeps function time low. A `StorageObject` table with a reference count and a grace period tracks which files are still in use.

**9. A flexible but constrained catalog model.**
Categories form a tree. Size charts are reusable and attached to categories. Attributes are defined per category and assigned to products as values. Variants are unique per `(product, color, size)`, enforced by the database.

**10. Verified reviews without trusting the client.**
`isVerifiedPurchase` is computed on the server by checking for a paid or delivered order containing the product. Each user can review a product once, and all reviews go through moderation first.

**11. A safe public demo.**
The live site has a dedicated read-only admin identity, reachable with one click, so reviewers can inspect the whole back office without being able to damage it. Real customers can still register and use the store.

## Data model

The Prisma schema covers authentication, catalog, orders, marketing and storage. A simplified view of the core relationships:

```mermaid
erDiagram
    USER ||--o{ ORDER : places
    USER ||--o{ ADDRESS : has
    USER ||--o{ REVIEW : writes
    USER ||--o{ FAVORITE : saves
    CATEGORY ||--o{ PRODUCT : contains
    CATEGORY }o--o| SIZE_CHART : uses
    SIZE_CHART ||--o{ SIZE : defines
    PRODUCT ||--o{ PRODUCT_VARIANT : has
    PRODUCT ||--o{ PRODUCT_IMAGE : has
    PRODUCT ||--o{ REVIEW : receives
    PRODUCT }o--o{ COLLECTION : "grouped in"
    PRODUCT }o--o{ LOOK : "featured in"
    PRODUCT_VARIANT }o--|| COLOR : "in"
    PRODUCT_VARIANT }o--|| SIZE : "in"
    ORDER ||--|{ ORDER_ITEM : contains
    ORDER ||--o| PAYMENT : "paid by"
    ORDER ||--o| SHIPMENT : "shipped as"
    ORDER }o--o| COUPON : uses
    SHIPMENT }o--|| CARRIER : "carried by"
```

Other models: `Attribute`, `AttributeValue`, `CategoryAttribute`, `ProductAttribute`, `CouponUser`, `HeroSlide`, `LookItem`, `StorageObject`, plus the better-auth tables (`Session`, `Account`, `Verification`).

Notable details: all money is stored as integers (Toman), enums model order, payment, shipment and review states, and indexes cover the hot query paths (status, createdAt, foreign keys, and a GIN index for search).

## Project structure

```text
.
├── app/
│   ├── (storefront pages)      # home, product, search, collections, checkout, account
│   ├── (admin pages)           # /admin/* back office
│   └── api/                    # public route handlers
│       └── admin/              # role-protected route handlers
├── components/                 # UI components (shadcn/ui, storefront, admin, shared)
├── services/
│   └── <model>/
│       ├── <model>.service.ts  # business logic + Prisma
│       └── <model>.schema.ts   # Zod schemas
├── redux/
│   ├── baseApi.ts              # shared RTK Query base
│   └── services/<model>Api.ts  # endpoints per model
├── lib/
│   ├── auth.ts                 # better-auth server config
│   ├── auth-client.ts          # better-auth client
│   ├── prisma.ts               # Prisma client singleton
│   └── generated/prisma/       # generated Prisma client
├── prisma/
│   ├── schema.prisma
│   └── seed.ts                 # mock catalog data
├── scripts/
│   ├── upload-images.ts        # bulk image upload to the bucket
│   └── create-demo-user.ts     # creates the read-only demo account
└── docs/screenshots/           # images used in this README
```

## Quick start

**Prerequisites:** Node.js 20+, a PostgreSQL database ([Neon](https://neon.tech) free tier works well), and an S3-compatible bucket for images.

```bash
# 1. Clone and install
git clone https://github.com/Alireza-Rezapour/online-shop.git
cd online-shop
npm install

# 2. Configure environment (see the table below)
cp .env.example .env

# 3. Create the database schema
npx prisma migrate dev

# 4. (Optional) Upload catalog images to your bucket, then seed mock data
npm run images:list
npm run images:upload
npx prisma db seed

# 5. Create the read-only demo account (powers the "Try the demo" button)
npm run demo:user

# 6. Start the dev server
npm run dev
```

Open http://localhost:3000.

To get an admin account locally, register a normal user and set its `role` to `admin` in the database (the `User.role` column).

## Environment variables

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `BETTER_AUTH_URL` | Public base URL of the app (for example `http://localhost:3000`) |
| `BETTER_AUTH_SECRET` | Long random secret for better-auth (`openssl rand -base64 32`) |
| `NEXT_PUBLIC_STORAGE_PUBLIC_BASE_URL` | Public base URL used to display uploaded images |
| `STORAGE_ACCESS_KEY` | S3 access key |
| `STORAGE_SECRET_KEY` | S3 secret key |
| `STORAGE_BUCKET` | Bucket name |
| `STORAGE_ENDPOINT` | S3 endpoint URL (Arvan Cloud in my deployment) |
| `STORAGE_REGION` | Storage region |

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Generate the Prisma client and build for production |
| `npm run start` | Run the production build |
| `npm run images:list` | List the images the upload script will process |
| `npm run images:upload` | Upload catalog images to the configured bucket |
| `npm run demo:user` | Create or refresh the read-only demo account |

## Deployment

The live demo runs on **Vercel** (Next.js app and route handlers), **Neon** (serverless PostgreSQL) and **Arvan Cloud** (image storage).

1. Create a Neon database and copy its connection string into `DATABASE_URL`.
2. Run the migrations and the seed against it (`npx prisma migrate deploy`, `npx prisma db seed`).
3. Import the repository into Vercel and add every variable from the table above. Set `BETTER_AUTH_URL` to the production URL.
4. Run `npm run demo:user` once against the production database.

## Known limitations and roadmap

I'd rather be upfront about the edges of the project:

- **Payments are simulated.** The checkout uses a fake gateway so the demo is safe. The order and payment services are structured so a real gateway (for example Saman Electronic Payment) plugs into the same verify step, but that integration is not enabled in this deployment.
- **Reservation expiry.** Stock is reserved when a payment starts and released on failure, but a time-based release for abandoned payments (for example after 20 minutes via a scheduled job) is not implemented yet.
- **Automated tests and CI.** There is no test suite or CI pipeline yet. Next up: unit tests for the order, payment and coupon services, and a GitHub Actions workflow for type-check and lint.
- **Admin on mobile.** The admin panel is designed for desktop, and the hero editor shows a notice on small screens.

Planned improvements:

- [ ] Time-based release of reserved stock (scheduled job)
- [ ] Real payment gateway integration
- [ ] Service-level tests and a CI pipeline
- [ ] Transactional emails (order confirmation, shipping updates)
- [ ] Admin panel for managing users and roles

## About the author

**Alireza Rezapour**, full-stack web developer. I designed, built and deployed this project end to end on my own: data modeling, backend services, storefront UI, admin back office and deployment.

I'm open to full-stack opportunities. I'd be glad to walk you through the code.

- Email: [alirezarezapoor33@gmail.com](mailto:alirezarezapoor33@gmail.com)
- GitHub: [github.com/Alireza-Rezapour](https://github.com/Alireza-Rezapour)
- Portfolio: [alirezarezapour.ir](https://alirezarezapour.ir)

---

<div align="center">

If you're reviewing this project, thank you for your time. 🙏

</div>

<div align="center">

# Online Shop | فروشگاه آنلاین

**یک پلتفرم کامل فروشگاه آنلاین پوشاک در سطح پروداکشن، شامل فروشگاه برای مشتری و پنل مدیریت.**

پروژه‌ای که به‌تنهایی و در حدود دو هفته با Next.js 16، React 19، TypeScript، Prisma 7 و PostgreSQL ساخته‌ام.

**[English](README.md)** · **فارسی**

[**دموی زنده**](https://online-shop-theta-lime.vercel.app/) · [<span dir="rtl">امکانات</span>](#features) · [<span dir="rtl">معماری</span>](#architecture) · [<span dir="rtl">تصمیم‌های مهندسی</span>](#decisions) · [<span dir="rtl">راه‌اندازی</span>](#quick-start)

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?logo=postgresql&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-v4-06B6D4?logo=tailwindcss&logoColor=white)

<br />

![صفحه اصلی فروشگاه](docs/screenshots/home-desktop.png)

</div>

---

<div dir="rtl">

## فهرست مطالب

- [مرور کلی](#overview)
- [در ۳۰ ثانیه امتحانش کنید](#try-it)
- [تصاویر](#screenshots)
- [امکانات](#features)
- [تکنولوژی‌ها](#tech-stack)
- [معماری](#architecture)
- [تصمیم‌های کلیدی مهندسی](#decisions)
- [مدل داده](#data-model)
- [ساختار پروژه](#project-structure)
- [راه‌اندازی سریع](#quick-start)
- [متغیرهای محیطی](#environment-variables)
- [اسکریپت‌ها](#scripts)
- [استقرار](#deployment)
- [محدودیت‌ها و نقشه راه](#roadmap)
- [درباره من](#about)

---

<a id="overview"></a>

## مرور کلی

Online Shop یک فروشگاه کامل پوشاک است: یک **فروشگاه برای مشتری** (مرور محصولات، جستجو، علاقه‌مندی‌ها، ثبت نظر و پرداخت) و یک **پنل مدیریت با کنترل دسترسی** (کاتالوگ، سفارش‌ها، ارسال، محتوای بازاریابی و آمار) که روی یک مدل داده رابطه‌ای با بیش از ۳۰ جدول ساخته شده است.

این پروژه را ساختم تا نشان بدهم یک محصول را از ابتدا تا انتها طراحی و تحویل می‌دهم، نه فقط چند صفحه. این‌ها مهم‌ترین تمرکزم بود:

- **درستی در مسیر پول.** قیمت هرگز از سمت کلاینت پذیرفته نمی‌شود، سفارش‌ها داخل تراکنش ساخته می‌شوند و موجودی به‌صورت صریح رزرو و آزاد می‌شود.
- **بک‌اند قابل‌نگهداری.** Route Handlerهای نازک، سرویس‌هایی که منطق کسب‌وکار را نگه می‌دارند و اسکیماهای Zod کنار هر سرویس.
- **پنل مدیریت واقعی.** ویزارد چندمرحله‌ای ساخت محصول، مرتب‌سازی با کشیدن و رها کردن، پیش‌نمایش زنده، نمودارها و ابزار تأیید نظرات.
- **بومی‌سازی اصولی.** کل رابط کاربری **فارسی و راست‌چین** است، با تاریخ **شمسی (جلالی)** و قیمت به **تومان**.

> **برای بررسی‌کنندگانی که فارسی نمی‌خوانند:** رابط کاربری فروشگاه و پنل مدیریت عمداً فارسی است. کد، اسکیما، کامنت‌ها و مستندات به انگلیسی هستند ([README انگلیسی](README.md)).

<a id="try-it"></a>

## در ۳۰ ثانیه امتحانش کنید

**دموی زنده:** https://online-shop-theta-lime.vercel.app/

| می‌خواهید چه ببینید؟ | چطور؟ |
| --- | --- |
| پنل مدیریت | صفحه ورود را باز کنید و روی **Try the demo** بزنید. با یک حساب ادمین **فقط‌خواندنی** وارد می‌شوید؛ همه صفحات قابل مشاهده‌اند و عملیات نوشتن مسدود است. |
| تجربه مشتری | یک حساب معمولی بسازید (ایمیل و رمز عبور)، محصولی به سبد اضافه کنید و مراحل پرداخت را طی کنید. |
| ورود دستی به پنل | `demo@example.com` / `Demo@12345` |

پرداخت در این نسخه با یک **درگاه شبیه‌سازی‌شده** انجام می‌شود، پس هیچ پولی جابه‌جا نمی‌شود. بخش [محدودیت‌ها](#roadmap) را ببینید.

<a id="screenshots"></a>

## تصاویر

| | |
| --- | --- |
| ![ست کامل](docs/screenshots/shop-the-look.png) **ست کامل (Shop the Look)**: اسلایدر لوک‌بوک | ![صفحه محصول](docs/screenshots/product-page.png) **صفحه محصول**: گالری، انتخاب رنگ و سایز، نظرات |
| ![پرداخت](docs/screenshots/checkout.png) **تسویه حساب**: ویزارد ۳ مرحله‌ای (آدرس، مرور سفارش، پرداخت) | ![موبایل](docs/screenshots/home-mobile.png) **نسخه موبایل**: نوار پایین، دراورها، چیدمان آرام |
| ![داشبورد](docs/screenshots/admin-dashboard.png) **داشبورد مدیریت**: آمار فروش و کاتالوگ | ![ویزارد محصول](docs/screenshots/admin-product-wizard.png) **ویزارد محصول**: تنوع‌ها، موجودی، تصاویر |
| ![ویرایشگر هیرو](docs/screenshots/admin-hero-editor.png) **ویرایشگر هیرو**: پیش‌نمایش زنده، زمان‌بندی، نقطه تمرکز | |

<a id="features"></a>

## امکانات

### فروشگاه (سمت مشتری)

- **صفحه اصلی** با اسلایدر هیرو قابل‌تنظیم، شبکه دسته‌بندی‌ها، اسلایدرهای «تازه‌ها» و «پرفروش‌ترین‌ها»، اسلایدر مجموعه‌ها و بخش **Shop the Look** که هر ست به محصولاتش لینک می‌دهد.
- **ناوبری**: نوار بالای دسکتاپ با مگامنو، پیش‌نمایش سبد خرید، نوار پایین موبایل و دراورهای دسته‌بندی و جستجو.
- **جستجو**: پیشنهاد خودکار در نوار بالا به‌علاوه صفحه کامل `/search` که با جستجوی تمام‌متن PostgreSQL کار می‌کند (ستون `tsvector` تولیدشده همراه با ایندکس GIN).
- **صفحه محصول**: گالری تصاویر، انتخاب رنگ و سایز، انتخاب تعداد، تب‌ها و نظرات.
- **مجموعه‌ها** (`/collections/[slug]`): گروه‌های انتخاب‌شده از محصولات با تاریخ شروع و پایان اختیاری.
- **سبد خرید** در Redux. سبد فقط `variantId` و `quantity` دارد و هرگز قیمتی در آن نیست.
- **ویزارد تسویه حساب**: آدرس ارسال، مرور سفارش، پرداخت. شامل دفترچه آدرس با یک آدرس پیش‌فرض و انتخاب شرکت حمل.
- **کد تخفیف**: تخفیف درصدی یا مبلغ ثابت با حداقل مبلغ سفارش، سقف تخفیف، محدودیت کل استفاده و محدودیت استفاده برای هر کاربر و بازه اعتبار.
- **نظرات**: کاربر واردشده می‌تواند برای هر محصول یک‌بار نظر بدهد. نظرات تأیید مدیر می‌خواهند و نشان **خریدار تأییدشده** سمت سرور محاسبه می‌شود.
- **علاقه‌مندی‌ها** (لیست آرزوها).
- **احراز هویت**: ثبت‌نام و ورود با ایمیل و رمز عبور با [better-auth](https://www.better-auth.com/).

### پنل مدیریت

- **داشبورد**: آمار فروش و کاتالوگ با نمودار (Recharts از طریق shadcn chart)، تاریخ شمسی و واحد تومان.
- **مدیریت محصول**: ویزارد چندمرحله‌ای با ذخیره پیش‌نویس بعد از مرحله اول، ماتریس تنوع رنگ × سایز، قیمت و موجودی برای هر تنوع، SKU خودکار و قابل‌ویرایش، ساخت درجا (inline) دسته‌بندی، ویژگی، رنگ و سایز و آپلود تصویر. جدول محصولات هم فیلتر و مدیریت دارد.
- **ساختار کاتالوگ**: درخت دسته‌بندی تودرتو، جدول سایزهای قابل‌استفاده مجدد، ویژگی‌ها به‌ازای هر دسته، رنگ‌ها و مجموعه‌ها.
- **مدیریت سفارش**: لیست و جزئیات سفارش، تغییر وضعیت با انتقال‌های اعتبارسنجی‌شده و پیام خطای واضح برای اقدامات نامعتبر.
- **پرداخت و ارسال**: رکورد پرداخت‌ها، شرکت‌های حمل با هزینه، ثبت مرسوله، کد رهگیری و وضعیت ارسال.
- **مدیریت نظرات**: تأیید، رد، پاسخ و حذف.
- **محتوای بازاریابی**: اسلایدهای هیرو (مرتب‌سازی با کشیدن و رها کردن، فعال/غیرفعال، زمان‌بندی، نقطه تمرکز تصویر، رنگ متن، چیدمان ۹ موقعیتی و پیش‌نمایش زنده)، ویرایشگر Shop the Look با جستجوی محصول و مدیریت کد تخفیف با صفحه‌بندی.
- **کنترل دسترسی**: هر صفحه و هر API مدیریتی نقش کاربر را بررسی می‌کند.

### زیرساخت

- **آپلود مستقیم تصویر به باکت** با آدرس‌های presigned در S3 (Arvan Cloud S3؛ هر ذخیره‌ساز سازگار با S3 جواب می‌دهد).
- **حالت دموی فقط‌خواندنی** تا بشود سایت زنده را با خیال راحت بررسی کرد.
- **واکنش‌گرا و راست‌چین** در کل برنامه، با تم روشن و تیره.

<a id="tech-stack"></a>

## تکنولوژی‌ها

| لایه | تکنولوژی |
| --- | --- |
| فریم‌ورک | **Next.js 16** (App Router و Route Handler)، **React 19** همراه با React Compiler |
| زبان | **TypeScript** |
| پایگاه داده | **PostgreSQL** (در پروداکشن Neon) |
| ORM | **Prisma 7** با درایور آداپتر `@prisma/adapter-pg` |
| احراز هویت | **better-auth** (ایمیل و رمز، پلاگین admin، دسترسی مبتنی بر نقش) |
| مدیریت وضعیت و دریافت داده | **Redux Toolkit** و **RTK Query** (با `injectEndpoints` برای هر مدل) |
| اعتبارسنجی | **Zod** (اسکیماها کنار سرویس‌ها)، **React Hook Form** |
| رابط کاربری | **Tailwind CSS v4**، **shadcn/ui** (Radix)، آیکون‌های Lucide |
| انیمیشن و اسلایدر | **Framer Motion**، **Swiper**، **Embla** |
| نمودار | **Recharts** |
| کشیدن و رها کردن | **dnd-kit** |
| ذخیره فایل | ذخیره‌ساز سازگار با S3 از طریق `@aws-sdk/client-s3` و آدرس‌های presigned |
| میزبانی | **Vercel** (برنامه)، **Neon** (پایگاه داده)، **Arvan Cloud** (تصاویر) |

<a id="architecture"></a>

## معماری

```mermaid
flowchart LR
    B["Browser<br/>React 19 + RTK Query"] -->|"fetch"| R["Route Handlers<br/>/api and /api/admin"]
    R -->|"auth + validate"| S["Services<br/>business logic"]
    S --> P["Prisma Client"]
    P --> D[("PostgreSQL")]
    B -->|"presigned PUT"| O[("S3-compatible bucket")]
    R -->|"issue presigned URL"| O
```

بک‌اند برای همه مدل‌ها از یک الگوی واحد پیروی می‌کند:

| لایه | مسئولیت |
| --- | --- |
| **Route Handler** | احراز هویت، بررسی دسترسی (در صورت نیاز نقش)، اعتبارسنجی ورودی با Zod، فراخوانی سرویس و ساخت پاسخ. هیچ منطق کسب‌وکاری ندارد. |
| **سرویس** (`<model>.service.ts`) | همه قواعد کسب‌وکار و دسترسی به Prisma. نوشتن‌های چندمرحله‌ای داخل `prisma.$transaction` انجام می‌شوند. |
| **اسکیما** (`<model>.schema.ts`) | اسکیماهای Zod برای ورودی‌ها که بین Routeها و فرم‌ها مشترک است. |
| **RTK Query API** (`<model>Api.ts`) | Endpointهای تایپ‌شده سمت کلاینت که در یک base API مشترک تزریق می‌شوند. |

ابزارهای مشترک یکدستی را حفظ می‌کنند: `withErrorHandling` برای پاسخ خطای یکسان و `requireAdmin` برای Routeهای مخصوص مدیر.

### جریان تسویه حساب و پرداخت

```mermaid
sequenceDiagram
    participant C as Customer
    participant API as Route handlers
    participant S as Services
    participant DB as PostgreSQL
    participant G as Gateway (simulated)

    C->>API: Place order (variantId + quantity, address, coupon)
    API->>S: createOrderService
    S->>DB: Transaction: load variants, validate stock, price from DB, apply coupon, create Order + OrderItems (snapshots)
    S-->>C: orderId, total
    C->>API: Start payment
    API->>S: createPaymentService
    S->>DB: Create Payment (PENDING), reserve stock (reservedStock +qty)
    C->>G: Pay
    G->>API: Result callback
    API->>S: verifyPaymentService
    alt success
        S->>DB: Payment SUCCESS, Order PAID, stock -qty, reservedStock -qty
    else failure
        S->>DB: Payment FAILED, reservedStock -qty (order stays PENDING)
    end
```

### چرخه حیات سفارش

```mermaid
stateDiagram-v2
    [*] --> PENDING
    PENDING --> PAID: payment verified
    PENDING --> CANCELLED
    PAID --> PROCESSING
    PAID --> CANCELLED
    PROCESSING --> SHIPPED
    SHIPPED --> DELIVERED
    DELIVERED --> RETURNED
```

<a id="decisions"></a>

## تصمیم‌های کلیدی مهندسی

**۱. پایگاه داده تنها منبع حقیقت برای پول است.**
سبد خرید فقط `variantId` و `quantity` می‌فرستد. جمع جزء، قیمت‌های حراج، تخفیف کد، هزینه ارسال و مبلغ نهایی همگی روی سرور و از روی مقادیر پایگاه داده دوباره محاسبه می‌شوند. کلاینتی که دست‌کاری شده باشد نمی‌تواند مبلغ پرداختی را تغییر بدهد.

**۲. سفارش‌ها اسنپ‌شات‌های تغییرناپذیر هستند.**
هر سفارش نسخه خودش از آدرس ارسال را نگه می‌دارد و برای هر آیتم، SKU، عنوان محصول، رنگ، سایز، قیمت واحد، قیمت حراج، جمع ردیف و تصویر را ذخیره می‌کند. ویرایش بعدی محصول یا حذف آدرس، تاریخچه سفارش را عوض نمی‌کند.

**۳. رزرو صریح موجودی.**
`ProductVariant` هم `stock` دارد و هم `reservedStock`. شروع پرداخت موجودی را رزرو می‌کند، تأیید موفق آن را قطعی می‌کند (هر دو شمارنده کم می‌شوند) و هر شکستی رزرو را آزاد می‌کند. این کار از فروش بیش‌ازحد در بازه پرداخت جلوگیری می‌کند و شکست پرداخت هیچ‌وقت موجودی را گیر نمی‌اندازد.

**۴. تأیید پرداخت امن و قابل‌جایگزینی.**
`verifyPaymentService` به پرداختی که قبلاً `SUCCESS` یا `FAILED` شده دست نمی‌زند، بنابراین فراخوانی‌های تکراری آسیبی نمی‌زنند. درگاه فقط یک فیلد ساده روی `Payment` است، پس می‌شود درگاه شبیه‌سازی‌شده را بدون تغییر منطق سفارش با درگاه واقعی عوض کرد.

**۵. دفاع چندلایه در کنترل دسترسی.**
صفحات مدیریت در layout بررسی می‌شوند (`session.user.role === "admin"`) و هر API مدیریتی هم به‌طور مستقل `requireAdmin` را صدا می‌زند. منابع متعلق به کاربر (آدرس‌ها، نظرات، اعتبارسنجی کد تخفیف) همیشه کاربر را از روی نشست (session) می‌گیرند و هرگز به `userId` ارسالی از کلاینت اعتماد نمی‌کنند.

**۶. Handlerهای نازک، سرویس‌های غنی.**
نگه‌داشتن قواعد کسب‌وکار در سرویس‌ها باعث می‌شود قابل‌استفاده مجدد باشند (مثلاً Callback پرداخت و یک اقدام مدیریتی می‌توانند یک تابع را صدا بزنند) و فهمیدنشان ساده باشد. اسکیماهای Zod کنار سرویس‌هایی هستند که از آن‌ها استفاده می‌کنند.

**۷. جستجوی بومی پایگاه داده.**
جستجوی محصول به‌جای اسکن با `LIKE '%term%'` یا یک سرویس جستجوی جداگانه، از ستون `tsvector` تولیدشده همراه با ایندکس GIN استفاده می‌کند. این کار استک را کوچک و کوئری‌ها را سریع نگه می‌دارد.

**۸. آپلود هرگز از سرور رد نمی‌شود.**
مرورگر با یک آدرس presigned کوتاه‌مدت مستقیم به باکت آپلود می‌کند و سرور فقط آدرس را صادر می‌کند. این کار محدودیت حجم بدنه در محیط serverless را دور می‌زند و زمان اجرای تابع را کم نگه می‌دارد. جدول `StorageObject` با شمارنده ارجاع و دوره مهلت، پیگیری می‌کند کدام فایل‌ها هنوز در حال استفاده‌اند.

**۹. مدل کاتالوگ انعطاف‌پذیر ولی محدودشده.**
دسته‌بندی‌ها درخت تشکیل می‌دهند. جدول‌های سایز قابل‌استفاده مجدد هستند و به دسته‌ها وصل می‌شوند. ویژگی‌ها به‌ازای هر دسته تعریف و به‌صورت مقدار به محصول اختصاص داده می‌شوند. تنوع‌ها به‌ازای `(محصول، رنگ، سایز)` یکتا هستند و این را خود پایگاه داده تضمین می‌کند.

**۱۰. نظرات تأییدشده بدون اعتماد به کلاینت.**
`isVerifiedPurchase` سمت سرور با بررسی وجود سفارش پرداخت‌شده یا تحویل‌شده‌ای که شامل آن محصول باشد محاسبه می‌شود. هر کاربر برای هر محصول یک نظر می‌تواند بدهد و همه نظرات ابتدا از تأیید مدیر می‌گذرند.

**۱۱. دموی عمومی امن.**
سایت زنده یک هویت ادمین فقط‌خواندنی مخصوص دارد که با یک کلیک در دسترس است، تا بررسی‌کنندگان بتوانند کل پنل مدیریت را ببینند بی‌آنکه بتوانند به آن آسیب بزنند. مشتری‌های واقعی هم همچنان می‌توانند ثبت‌نام کنند و از فروشگاه استفاده کنند.

<a id="data-model"></a>

## مدل داده

اسکیمای Prisma بخش‌های احراز هویت، کاتالوگ، سفارش، بازاریابی و ذخیره‌سازی را پوشش می‌دهد. نمای ساده‌شده‌ای از روابط اصلی:

```mermaid
erDiagram
    USER ||--o{ ORDER : places
    USER ||--o{ ADDRESS : has
    USER ||--o{ REVIEW : writes
    USER ||--o{ FAVORITE : saves
    CATEGORY ||--o{ PRODUCT : contains
    CATEGORY }o--o| SIZE_CHART : uses
    SIZE_CHART ||--o{ SIZE : defines
    PRODUCT ||--o{ PRODUCT_VARIANT : has
    PRODUCT ||--o{ PRODUCT_IMAGE : has
    PRODUCT ||--o{ REVIEW : receives
    PRODUCT }o--o{ COLLECTION : "grouped in"
    PRODUCT }o--o{ LOOK : "featured in"
    PRODUCT_VARIANT }o--|| COLOR : "in"
    PRODUCT_VARIANT }o--|| SIZE : "in"
    ORDER ||--|{ ORDER_ITEM : contains
    ORDER ||--o| PAYMENT : "paid by"
    ORDER ||--o| SHIPMENT : "shipped as"
    ORDER }o--o| COUPON : uses
    SHIPMENT }o--|| CARRIER : "carried by"
```

مدل‌های دیگر: `Attribute`، `AttributeValue`، `CategoryAttribute`، `ProductAttribute`، `CouponUser`، `HeroSlide`، `LookItem`، `StorageObject` و جدول‌های better-auth (`Session`، `Account`، `Verification`).

نکات مهم: همه مبالغ به‌صورت عدد صحیح (تومان) ذخیره می‌شوند، وضعیت سفارش، پرداخت، ارسال و نظر با enum مدل شده و ایندکس‌ها مسیرهای پرتکرار کوئری را پوشش می‌دهند (وضعیت، تاریخ ایجاد، کلیدهای خارجی و ایندکس GIN برای جستجو).

<a id="project-structure"></a>

## ساختار پروژه

</div>

```text
.
├── app/
│   ├── (storefront pages)      # home, product, search, collections, checkout, account
│   ├── (admin pages)           # /admin/* back office
│   └── api/                    # public route handlers
│       └── admin/              # role-protected route handlers
├── components/                 # UI components (shadcn/ui, storefront, admin, shared)
├── services/
│   └── <model>/
│       ├── <model>.service.ts  # business logic + Prisma
│       └── <model>.schema.ts   # Zod schemas
├── redux/
│   ├── baseApi.ts              # shared RTK Query base
│   └── services/<model>Api.ts  # endpoints per model
├── lib/
│   ├── auth.ts                 # better-auth server config
│   ├── auth-client.ts          # better-auth client
│   ├── prisma.ts               # Prisma client singleton
│   └── generated/prisma/       # generated Prisma client
├── prisma/
│   ├── schema.prisma
│   └── seed.ts                 # mock catalog data
├── scripts/
│   ├── upload-images.ts        # bulk image upload to the bucket
│   └── create-demo-user.ts     # creates the read-only demo account
└── docs/screenshots/           # images used in this README
```

<div dir="rtl">

<a id="quick-start"></a>

## راه‌اندازی سریع

**پیش‌نیازها:** Node.js نسخه ۲۰ یا بالاتر، یک پایگاه داده PostgreSQL (پلن رایگان [Neon](https://neon.tech) خوب جواب می‌دهد) و یک باکت سازگار با S3 برای تصاویر.

</div>

```bash
# 1. Clone and install
git clone https://github.com/Alireza-Rezapour/online-shop.git
cd online-shop
npm install

# 2. Configure environment (see the table below)
cp .env.example .env

# 3. Create the database schema
npx prisma migrate dev

# 4. (Optional) Upload catalog images to your bucket, then seed mock data
npm run images:list
npm run images:upload
npx prisma db seed

# 5. Create the read-only demo account (powers the "Try the demo" button)
npm run demo:user

# 6. Start the dev server
npm run dev
```

<div dir="rtl">

سپس http://localhost:3000 را باز کنید.

برای داشتن حساب ادمین در محیط لوکال، یک کاربر معمولی ثبت‌نام کنید و ستون `role` آن را در پایگاه داده روی `admin` بگذارید (ستون `User.role`).

<a id="environment-variables"></a>

## متغیرهای محیطی

| متغیر | توضیح |
| --- | --- |
| `DATABASE_URL` | رشته اتصال PostgreSQL |
| `BETTER_AUTH_URL` | آدرس عمومی برنامه (مثلاً `http://localhost:3000`) |
| `BETTER_AUTH_SECRET` | یک کلید تصادفی طولانی برای better-auth (`openssl rand -base64 32`) |
| `NEXT_PUBLIC_STORAGE_PUBLIC_BASE_URL` | آدرس پایه عمومی برای نمایش تصاویر آپلودشده |
| `STORAGE_ACCESS_KEY` | کلید دسترسی S3 |
| `STORAGE_SECRET_KEY` | کلید محرمانه S3 |
| `STORAGE_BUCKET` | نام باکت |
| `STORAGE_ENDPOINT` | آدرس Endpoint ذخیره‌ساز S3 (در استقرار من Arvan Cloud) |
| `STORAGE_REGION` | ریجن ذخیره‌ساز |

<a id="scripts"></a>

## اسکریپت‌ها

| اسکریپت | کاربرد |
| --- | --- |
| `npm run dev` | اجرای سرور توسعه |
| `npm run build` | ساخت کلاینت Prisma و بیلد پروداکشن |
| `npm run start` | اجرای بیلد پروداکشن |
| `npm run images:list` | نمایش تصاویری که اسکریپت آپلود پردازش خواهد کرد |
| `npm run images:upload` | آپلود تصاویر کاتالوگ به باکت تنظیم‌شده |
| `npm run demo:user` | ساخت یا به‌روزرسانی حساب دموی فقط‌خواندنی |

<a id="deployment"></a>

## استقرار

دموی زنده روی **Vercel** (برنامه Next.js و Route Handlerها)، **Neon** (PostgreSQL سرورلس) و **Arvan Cloud** (ذخیره تصاویر) اجرا می‌شود.

1. یک پایگاه داده در Neon بسازید و رشته اتصال آن را در `DATABASE_URL` بگذارید.
2. مایگریشن‌ها و seed را روی آن اجرا کنید (`npx prisma migrate deploy` و `npx prisma db seed`).
3. مخزن را در Vercel وارد (import) کنید و همه متغیرهای جدول بالا را اضافه کنید. `BETTER_AUTH_URL` را روی آدرس پروداکشن بگذارید.
4. یک‌بار `npm run demo:user` را روی پایگاه داده پروداکشن اجرا کنید.

<a id="roadmap"></a>

## محدودیت‌ها و نقشه راه

ترجیح می‌دهم درباره مرزهای پروژه صادق باشم:

- **پرداخت شبیه‌سازی‌شده است.** تسویه حساب از یک درگاه ساختگی استفاده می‌کند تا دمو امن باشد. سرویس‌های سفارش و پرداخت طوری ساخته شده‌اند که یک درگاه واقعی (مثلاً درگاه پرداخت الکترونیک سامان) به همان مرحله تأیید وصل شود، اما این یکپارچگی در این استقرار فعال نیست.
- **انقضای رزرو.** موجودی هنگام شروع پرداخت رزرو و در صورت شکست آزاد می‌شود، اما آزادسازی زمان‌محور برای پرداخت‌های رهاشده (مثلاً بعد از ۲۰ دقیقه با یک job زمان‌بندی‌شده) هنوز پیاده‌سازی نشده است.
- **تست خودکار و CI.** هنوز مجموعه تست یا پایپ‌لاین CI ندارم. قدم بعدی: تست واحد برای سرویس‌های سفارش، پرداخت و کد تخفیف و یک workflow در GitHub Actions برای بررسی type و lint.
- **پنل مدیریت روی موبایل.** پنل برای دسکتاپ طراحی شده و ویرایشگر هیرو روی صفحه‌های کوچک یک اطلاعیه نشان می‌دهد.

بهبودهای برنامه‌ریزی‌شده:

- [ ] آزادسازی زمان‌محور موجودی رزروشده (job زمان‌بندی‌شده)
- [ ] یکپارچگی با درگاه پرداخت واقعی
- [ ] تست سطح سرویس و پایپ‌لاین CI
- [ ] ایمیل‌های تراکنشی (تأیید سفارش، اطلاع‌رسانی ارسال)
- [ ] بخش مدیریت کاربران و نقش‌ها در پنل

<a id="about"></a>

## درباره من

**علیرضا رضاپور**، توسعه‌دهنده وب فول‌استک. این پروژه را به‌تنهایی از ابتدا تا انتها طراحی، پیاده‌سازی و مستقر کرده‌ام: مدل‌سازی داده، سرویس‌های بک‌اند، رابط فروشگاه، پنل مدیریت و استقرار.

برای فرصت‌های فول‌استک آماده همکاری هستم و خوشحال می‌شوم کد را با شما مرور کنم.

- ایمیل: [alirezarezapoor33@gmail.com](mailto:alirezarezapoor33@gmail.com)
- گیت‌هاب: [github.com/Alireza-Rezapour](https://github.com/Alireza-Rezapour)
- وب‌سایت شخصی: [alirezarezapour.ir](https://alirezarezapour.ir)

---

</div>

<div align="center">

اگر در حال بررسی این پروژه هستید، از وقتی که گذاشتید ممنونم. 🙏

</div>
