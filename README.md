# Simcoe County Web Viewer Config

A Next.js application for creating and managing map configurations for the Simcoe County Web Viewer. It uses Azure AD (NextAuth) for sign-in and PostgreSQL (Prisma) for storage.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (include `NEXT_PUBLIC_BASE_PATH` if you set one).

## Configuration

Create a `.env.local` file (it is git-ignored). Never commit it.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `NEXTAUTH_URL` | Full URL of the NextAuth endpoints, including the base path |
| `NEXTAUTH_SECRET` | NextAuth JWT secret |
| `AZURE_AD_CLIENT_ID`, `AZURE_AD_CLIENT_SECRET`, `AZURE_AD_TENANT_ID` | Azure AD application used for sign-in |
| `NEXT_PUBLIC_BASE_PATH` | Optional base path when hosted under a sub-path (for example `/config`) |
| `NEXT_PUBLIC_MAP_URL_UNSECURE` | URL of the web viewer used by the Preview button |
| `NEXT_PUBLIC_ESRI_APP_ID`, `NEXT_PUBLIC_ESRI_PORTAL_URL` | Optional ArcGIS OAuth app and portal used to preview secured layers |
| `APP_ENV` | Set to `prod` to show the production environment label |

Database scripts are in [scripts/](./scripts).

## Docker

The Config app runs as the `config` service of the `SimcoeCountyWebViewerNextJS` demo stack (`docker-compose.demo.yml`; clone both repositories side by side). It is built with [Dockerfile.compose](./Dockerfile.compose) (the plain `Dockerfile` only packages a pre-built `.next/standalone` for the pipelines) and shares the viewer's PostgreSQL `tabular` database.

```bash
cd ../SimcoeCountyWebViewerNextJS
npm run docker:demo   # then open http://localhost:3100/config
```

Configure it with the `CONFIG_*` values in the viewer's `.env.demo` (non-secret defaults) and `.env` (secrets: `CONFIG_AZURE_AD_CLIENT_SECRET`, `CONFIG_NEXTAUTH_SECRET`). Sign-in needs an Azure AD app registration with the redirect URI `http://localhost:3100/config/api/auth/callback/azure-ad`, and your account must be in an Azure AD group mapped to `admin` or `editor` (set `SEED_ADMIN_GROUP_ID` before the first start). See the "Config app" section of the viewer's README for details.

This project's own `.env*` files are excluded from the image by [.dockerignore](./.dockerignore).

## Scripts

- `npm run dev` - start the development server
- `npm run build` - production build
- `npm test` - run the Jest tests
- `npm run lint` - run ESLint
