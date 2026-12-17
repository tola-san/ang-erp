# miniERP

A standalone Angular workspace for everyday product, customer, and order management.

## Run locally

```sh
npm ci
npm start
```

Open http://localhost:4200. Use `npm run build` for a production build and `npm test -- --watch=false` for the test suite.

## Features

- Overview with completed sales, inventory value, customer count, pending orders, recent orders, and low-stock products.
- Product CRUD with unique SKUs, USD prices, and stock on hand.
- Customer CRUD with unique email addresses and optional phone numbers.
- Single-product order CRUD with customer, quantity, status, and creation date.
- Search, input validation, deletion confirmation, and protection for records referenced by orders.
- Browser persistence with saved-data validation and error messages when storage is unavailable.
- Responsive navigation, forms, and tables.
- SimUI / Spartan buttons, inputs, native selects, cards, badges, alerts, and tables.

## UI components

The UI follows [SimUI's copy-paste model](https://simui.dev/introduction/), using the same Spartan Helm primitives as its button, card, input, native select, badge, and alert examples. SimUI is a collection of examples, so there is no simui runtime package to install. Accessible behavior comes from `@spartan-ng/brain` 1.8.0.

Copied source lives in `src/app/ui`; imports use `@spartan-ng/helm/*`. The upstream commit and MIT license are retained under `licenses`. `components.json` records the local Helm source location. Cards use `rounded-sm` by default, including their headers, footers, and image corners.

The application uses Tailwind utilities and semantic theme tokens. `src/styles.css` imports the Spartan Tailwind preset and defines the central light/dark theme. Native selects use the Helm control value accessor, with Angular form bindings on `hlm-native-select`. The ERP data model and persistence are independent of the UI components.

## Data behavior

The workspace starts empty. Add products and customers before creating orders. Each order saves its unit price when created; changing a product's catalog price does not change existing orders. Choosing another product while editing an order uses that product's current price. Completed sales are the sum of completed order totals.

Stock is edited independently in Products. Orders do not reserve or deduct stock. All amounts use USD. This version has no backend, authentication, multi-user synchronization, tax calculation, or accounting ledger. Records are saved only in this browser's localStorage; clearing site data removes them. Avoid editing the same workspace in multiple tabs.

## Routes and code map

| URL        | Page source                                  |
| ---------- | -------------------------------------------- |
| /overview  | src/app/features/overview/overview.page.ts   |
| /products  | src/app/features/products/products.page.ts   |
| /customers | src/app/features/customers/customers.page.ts |
| /orders    | src/app/features/orders/orders.page.ts       |

Each feature owns its template, form draft, search, and deletion state. Pages load lazily. The root URL and unknown URLs redirect to /overview. Browser history, deep links, and refresh work through Angular Router; configure a production server to serve index.html for application routes.

- `src/app/app.ts` and `app.html`: shared navigation shell and router outlet.
- `src/app/app.routes.ts`: URLs, page titles, redirects, and lazy page loading.
- `src/app/features`: page components, forms, and feature tables.
- `src/app/shared/components`: page header, record feedback/deletion confirmation, and order status badge.
- `src/app/shared/state/record-page-state.ts`: page-local editor, search, and feedback state.
- `src/app/erp/erp.service.ts`: product/customer/order validation, CRUD commands, and relationship rules.
- `src/app/erp/erp.store.ts`: typed records, signal state, saved-data validation, and browser persistence.
- `src/app/ui`: SimUI / Spartan Helm component source.
- `src/app/app.spec.ts`: routed CRUD workflows, direct navigation, redirects, and history checks.
- `src/app/erp/erp.store.spec.ts`: persistence and saved-data protection checks.

The component style budget uses the Angular defaults: a 4 kB warning and an 8 kB error.

## Telegram Mini App

`src/app/core/telegram/telegram.service.ts` connects the npm SDK (`@tma.js/sdk` 3.x). The app shell calls it after Angular's first render. It detects Telegram launch parameters, initializes once, restores raw init data, signals readiness, and expands the view when supported. Ordinary browser sessions skip Telegram initialization. The SDK is loaded dynamically; a CDN script is not needed.

The service exposes read-only Angular signals: `status`, `initData`, and `error`. Launch detection is for UI behavior only. For authentication, send `initData()` to a backend and validate its Telegram signature and age there. Never place a bot token in the Angular app.

To test inside Telegram, deploy the app at an HTTPS URL and configure that URL as the bot's Mini App/menu button in BotFather. Desktop browser tests use a mocked SDK; testing the real Telegram client requires this deployment setup.
