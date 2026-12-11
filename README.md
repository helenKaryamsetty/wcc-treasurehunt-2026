# WccTreasurehunt2026

This project was generated with [Angular CLI](https://github.com/angular/angular-cli) version 18.2.21.

## Development server

Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The application will automatically reload if you change any of the source files.

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory.

## Deploying to Cloudflare Pages

This project deploys as a static Angular site. The Cloudflare Pages configuration is in `wrangler.toml`; it points to the browser output and does not deploy the Express SSR server.

For a Git-connected Pages project, use these build settings:

- **Build command:** `npm run build:cloudflare`
- **Build output directory:** `dist/wcc-treasurehunt-2026/browser`
- **Root directory:** `/`

Connect the repository in Cloudflare Pages and trigger a deployment. The build script explicitly uses Angular's production configuration.

## Running unit tests

Run `ng test` to execute the unit tests via [Karma](https://karma-runner.github.io).

## Running end-to-end tests

Run `ng e2e` to execute the end-to-end tests via a platform of your choice. To use this command, you need to first add a package that implements end-to-end testing capabilities.

## Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
