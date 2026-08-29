# storySCAN-CMS (Directus 9 Monorepo)

## 🚀 Development Mode (Hot Reload / HMR)

To see frontend changes in real-time in the browser without running `pnpm build` every time, run the backend API and
frontend app dev server in two separate terminals.

### 1. Terminal 1: Backend API

Runs the Directus API server on **Port 8055**:

```powershell
node .\directus\cli.js start
```

_(or `pnpm dev:api`)_

### 2. Terminal 2: Frontend App (Vite Dev Server)

Runs the Vite development server with Hot Module Replacement (HMR) on **Port 8080**:

```powershell
pnpm dev:app
```

_(or `pnpm --filter @wbce-d9/app dev`)_

### 3. Open the Browser

Access the CMS admin panel at: 👉 **[http://localhost:8080/admin/](http://localhost:8080/admin/)**

> **Note:** Vite is configured to automatically proxy all API requests (`/auth`, `/users`, `/items`, etc.) to the API
> running on `http://127.0.0.1:8055/`. Any changes made inside `app/src/` will reflect immediately in the browser.

---

## 🛠️ First-Time Setup & Database Bootstrap

To initialize the database schema and admin user:

```powershell
node .\directus\cli.js bootstrap
```

---

## 📦 Production Build

To build all packages for production:

```powershell
pnpm build
```

To run the production build (serves the static frontend bundle from `app/dist` directly through the API):

```powershell
node .\directus\cli.js start
```

Access at: **[http://localhost:8055/admin](http://localhost:8055/admin)**

---

## 📜 Available Scripts

| Command                            | Description                                                 |
| :--------------------------------- | :---------------------------------------------------------- |
| `pnpm dev:app`                     | Start Vite frontend dev server with instant HMR (port 8080) |
| `pnpm dev:api`                     | Start backend API in dev mode (port 8055)                   |
| `node .\directus\cli.js start`     | Start backend API server                                    |
| `node .\directus\cli.js bootstrap` | Initialize database schema and admin account                |
| `pnpm build`                       | Build all packages across the monorepo                      |
| `pnpm lint`                        | Lint codebase with ESLint                                   |
| `pnpm format`                      | Format files with Prettier                                  |
