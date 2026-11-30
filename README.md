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

## Scripts

- `npm run dev` - start the development server
- `npm run build` - production build
- `npm test` - run the Jest tests
- `npm run lint` - run ESLint
