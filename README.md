# WccTreasurehunt2026

This project was generated with [Angular CLI](https://github.com/angular/angular-cli) version 18.2.21.

## Development server

Run `npm start` for local development. It starts the registration Worker on `http://localhost:8787` and the Angular dev server on `http://localhost:4200/`; the dev server proxies `/api` to the Worker (see `proxy.conf.json`), so registration works on port 4200 and reloads on changes. Running plain `ng serve` alone does not start the Worker, so registration would fail with a proxy error.

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory.

## Deploying to Cloudflare Workers

The Cloudflare Worker serves the Angular site and forwards registration requests to Google Apps Script. It does not deploy the Express SSR server.

### Payment screenshot setup

1. In the Google Apps Script project bound to the registration spreadsheet, replace its code with `google-apps-script/Code.gs`. Deploy a **new version** of the existing web app, configured to execute as the owner and accessible to anyone. Grant the requested Sheets permission. Keep the existing deployment URL or update `SCRIPT_URL` in `wrangler.toml`.
2. Each registration is a row in the `Registrations` sheet. The payment screenshot is placed as an image anchored to that row in column E, so it stays with the person's details. Existing registrations remain in place.
3. Confirm the QR image in `public/assets/payment-qr.jpeg` works with a payment app and shows the intended payee before accepting payments.
4. Deploy the Worker and test a registration with a real screenshot. The Worker refuses submissions until the new Apps Script version is live.

The form accepts PNG or JPEG screenshots up to 2 MB. A screenshot is required, but the app does **not** verify that a payment was made; organizers must check the payment and screenshot themselves. The form places no limit on a screenshot's width or height. Before sending, the browser converts it to a JPEG and, only if it is above about 0.9 megapixels (Google Sheets rejects larger images), scales it down proportionally. Screenshot data is sent to Google Apps Script and stored in the spreadsheet.

To test the production build locally, use Node.js 20 or later, run `npm run build`, then `npx wrangler dev` and open `http://localhost:8787/`. Rebuild after changing the Angular app. The configured Apps Script still receives real submissions, so use a separate test deployment and spreadsheet for testing.

For a Git-connected Worker, use these build settings:

- **Build command:** `npm run build`
- **Deploy command:** `npx wrangler deploy`
- **Root directory:** `/`

Connect the repository to the Worker and trigger a deployment. The build uses Angular's production configuration by default.

## Running unit tests

Run `ng test` to execute the unit tests via [Karma](https://karma-runner.github.io).

## Running end-to-end tests

Run `ng e2e` to execute the end-to-end tests via a platform of your choice. To use this command, you need to first add a package that implements end-to-end testing capabilities.

## Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
