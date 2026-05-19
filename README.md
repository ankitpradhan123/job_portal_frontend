# Navyan Jobs — Frontend

Job portal frontend built with Next.js 15, React 19, and Tailwind CSS 4.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **State**: Zustand (auth), TanStack Query (server state)
- **Forms**: React Hook Form + Zod
- **Auth**: JWT + Google OAuth (`@react-oauth/google`)

## Project Structure

```
app/
  (auth)/login/       # Login page
  (main)/             # Authenticated routes
    page.tsx          # Dashboard
    jobs/             # Job listings & detail
    applications/     # Kanban board
    companies/        # Company listings
    saved/            # Saved jobs
    profile/          # User profile
components/
  applications/       # Kanban board components
  common/             # Avatar, Spinner, Pagination, etc.
  companies/          # Company card
  jobs/               # Job card, filters, search
  layout/             # Navbar
lib/
  api/                # Axios client + API functions
  hooks/              # React Query hooks
  store/              # Zustand auth store
  types/              # TypeScript interfaces
  utils/              # Date & salary formatters
public/
  logos/              # Company logos
```

## Local Development

```bash
# Install dependencies
npm install

# Create env file
cp .env.example .env.local
# Set NEXT_PUBLIC_API_BASE_URL=http://localhost:8000

# Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | Django backend base URL |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google OAuth client ID |

Create `.env.local` for development and `.env.production` on the server (never commit either).

## Production Build

```bash
npm run build
npm start          # runs on port 3000
```

In production, PM2 manages the process:

```bash
pm2 start npm --name "nextjs" -- start
pm2 save
```

## Deployment

The app is deployed on AWS EC2 at [jobs.navyaninstitue.in](http://jobs.navyaninstitue.in).

- **Frontend**: Next.js on port 3000, managed by PM2
- **Backend**: Django + Gunicorn on a Unix socket
- **Reverse proxy**: Nginx routes `/api/*` to Gunicorn, everything else to Next.js

To redeploy after changes:

```bash
cd /home/ubuntu/job_portal_frontend
git pull
npm install
npm run build
pm2 restart nextjs
```

See the deployment guide in the project wiki for full setup instructions (Nginx config, SSL, DNS).
