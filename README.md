# UCAL HR Workspace

Full-stack HR analytics workspace with **Google / Gmail Single Sign-On (OAuth 2.0 + PKCE S256)**, saved Gmail account picker (dev mode), and aggregated FY 2025-26 dashboards.

## Tech Stack

- **Frontend:** React, Vite, TypeScript, React Router, Tailwind CSS, Recharts, Lucide
- **Backend:** Node.js, Express, TypeScript, Drizzle ORM (**Neon PostgreSQL** via `pg`)

## Running in VS Code

Open two terminals in VS Code (`Terminal -> New Terminal`):

### 1. Backend (`http://localhost:4000`)

```powershell
cd backend
npm run dev
```

### 2. Frontend (`http://localhost:5173`)

```powershell
cd frontend
npm run dev
```

Open **http://localhost:5173** in your browser. Vite proxies `/api/*` requests to `http://localhost:4000`.

## Enabling Live Gmail SSO (Google OAuth 2.0 + PKCE S256)

The backend already implements full **Authorization Code + PKCE (S256)** with CSRF `state` verification and `HttpOnly` session cookies.

1. Go to [Google Cloud Console — Credentials](https://console.cloud.google.com/apis/credentials).
2. Create an **OAuth 2.0 Client ID** (Application type: **Web application**).
3. Configure:
   - **Authorized JavaScript origin:** `http://localhost:5173`
   - **Authorized redirect URI:** `http://localhost:4000/api/auth/google/callback`
4. Add your credentials to `backend/.env`:

   ```env
   GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=your-client-secret
   ```

5. *(Optional)* Restrict login to specific domains (leave blank to allow any Gmail/Google account):

   ```env
   ALLOWED_EMAIL_DOMAINS=gmail.com,ucal.com
   ```

6. Restart the backend (`npm run dev`). Clicking **Sign in with Gmail (SSO)** will launch live Google OAuth 2.0 + PKCE authentication.

*(Before adding Google keys, local dev runs with `ENABLE_DEMO_LOGIN=true` so you can test the saved Gmail account picker, Create new account flow, and all 8 HR Workspace tabs immediately.)*

## Useful Drizzle Commands

From `backend/`:

```powershell
npm run db:generate   # Generate SQL migrations
npm run db:push       # Push schema changes to Neon PostgreSQL
npm run db:studio     # Inspect users, sessions, and HR tables in Drizzle Studio
```
