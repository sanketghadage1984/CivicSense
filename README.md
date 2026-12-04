# CivicSense 🏛️

> **Empowering citizens to report, track, and resolve civic issues — together.**

![CivicSense Banner](https://placehold.co/1200x400/1e40af/ffffff?text=CivicSense+%E2%80%94+Civic+Issue+Reporting+Platform)

[![Node.js](https://img.shields.io/badge/Node.js-20-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://reactjs.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-7-47A248?logo=mongodb&logoColor=white)](https://mongodb.com)
[![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)](https://expressjs.com)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)](https://vitejs.dev)
[![Supabase](https://img.shields.io/badge/Supabase-Auth-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com)
[![Cloudinary](https://img.shields.io/badge/Cloudinary-Media-3448C5?logo=cloudinary&logoColor=white)](https://cloudinary.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Screenshots](#-screenshots)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Prerequisites](#-prerequisites)
- [Local Development Setup](#-local-development-setup)
- [Supabase Auth Setup](#-supabase-auth-setup)
- [API Documentation](#-api-documentation)
- [Production Deployment](#-production-deployment)
- [Environment Variables](#-environment-variables)
- [Seed Data](#-seed-data)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🌐 Overview

**CivicSense** is a full-stack MERN (MongoDB, Express, React, Node.js) web application that bridges the gap between citizens and local government. Citizens can report potholes, broken streetlights, garbage overflow, water leaks, and hundreds of other civic issues — complete with photos and geolocation — and track them through to resolution.

Municipal officials get a dedicated dashboard to triage, update, and close issues. Administrators manage users, categories, and system-wide settings.

---

## 🖼️ Screenshots

> _Replace the placeholders below with actual screenshots once the app is running._

| Page | Screenshot |
|------|------------|
| Home / Feed | ![Home](https://placehold.co/800x450/f1f5f9/475569?text=Home+Feed) |
| Report an Issue | ![Report](https://placehold.co/800x450/f1f5f9/475569?text=Report+Issue+Form) |
| Issue Detail | ![Detail](https://placehold.co/800x450/f1f5f9/475569?text=Issue+Detail+Page) |
| Admin Dashboard | ![Admin](https://placehold.co/800x450/f1f5f9/475569?text=Admin+Dashboard) |

---

## ✨ Features

### Citizens
- 📍 **Geo-tagged reports** — pin issues on an interactive map
- 📸 **Photo uploads** — attach up to 5 images via Cloudinary
- 🏷️ **Categories** — Potholes, Streetlights, Garbage, Water, Electricity, etc.
- 🔔 **Status tracking** — Open → In Progress → Resolved → Closed
- 👍 **Upvote / comment** — show support and discuss issues
- 🔎 **Search & filter** — by category, status, ward, or keyword

### Officials
- 🗂️ **Triage dashboard** — view all reports in their jurisdiction
- ✏️ **Status updates** — move issues through the workflow
- 💬 **Official comments** — provide public updates to citizens

### Administrators
- 👥 **User management** — promote users to official or admin
- 🏷️ **Category management** — create and edit issue categories
- 📊 **Analytics** — reports by category, status, and area
- 🔑 **Role assignment** — via Supabase Dashboard or CLI script

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite 5, Tailwind CSS, React Router v6 |
| **Backend** | Node.js 20, Express 4 |
| **Database** | MongoDB 7 (Mongoose ODM) |
| **Authentication** | Supabase Auth (email/password, JWT) |
| **Media Storage** | Cloudinary |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                      USER'S BROWSER                      │
└───────────┬─────────────────────────────┬───────────────┘
            │ Static SPA                  │ REST API (/api/*)
            ▼                             ▼
┌──────────────────────┐         ┌────────────────────┐
│  React + Vite SPA    │         │  Express Server     │
│  (port 3000)         │────────▶│  (port 5000)        │
└──────────────────────┘         │  • REST API routes  │
                                 │  • Supabase JWT     │
                                 │  • Cloudinary SDK   │
                                 └────────┬────────────┘
                                          │
                        ┌─────────────────┼─────────────────┐
                        │                 │                  │
                        ▼                 ▼                  ▼
               ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
               │   MongoDB    │  │  Supabase    │  │  Cloudinary  │
               │   Atlas      │  │    Auth      │  │  (images)    │
               └──────────────┘  └──────────────┘  └──────────────┘
```

---

## 📦 Prerequisites

Make sure you have the following installed on your machine:

| Tool | Version | Notes |
|------|---------|-------|
| [Node.js](https://nodejs.org) | ≥ 20 LTS | Includes npm |
| [MongoDB](https://mongodb.com/try/download/community) | ≥ 7 | Or use MongoDB Atlas |
| [Git](https://git-scm.com) | latest | |

You will also need free accounts on:
- [Supabase](https://supabase.com) — for authentication
- [Cloudinary](https://cloudinary.com) — for image storage

---

## 🚀 Local Development Setup

### Step 1 — Clone the repository

```bash
git clone https://github.com/your-username/civicsense.git
cd civicsense
```

---

### Step 2 — Set up Supabase

> Supabase provides the authentication layer (email/password + JWT) used by CivicSense.

1. Go to [https://supabase.com](https://supabase.com) and sign in (or create a free account).
2. Click **New Project**, choose a name (e.g. `civicsense`), pick a region, and set a strong database password. Click **Create new project**.
3. Wait for the project to finish provisioning (~1 minute).
4. In the left sidebar go to **Authentication → Providers** and confirm **Email** is enabled.
5. In **Authentication → URL Configuration**, add the following to **Redirect URLs**:
   ```
   http://localhost:5173/auth/callback
   ```
   Add any additional redirect URLs for staging/production as needed.
6. Go to **Project Settings → API** and note down:
   - **Project URL** → `SUPABASE_URL`
   - **anon / public key** → `VITE_SUPABASE_ANON_KEY` (client) and `SUPABASE_ANON_KEY` (server)
   - **service_role / secret key** → `SUPABASE_SERVICE_ROLE_KEY` (**keep this secret — server only**)

---

### Step 3 — Set up Cloudinary

1. Go to [https://cloudinary.com](https://cloudinary.com) and create a free account.
2. From the **Dashboard**, note down:
   - **Cloud name** → `CLOUDINARY_CLOUD_NAME`
   - **API Key** → `CLOUDINARY_API_KEY`
   - **API Secret** → `CLOUDINARY_API_SECRET`

---

### Step 4 — Configure environment files

#### `server/.env`

Create the file `server/.env` (copy from `server/.env.example` if it exists):

```env
# Server
PORT=5000
NODE_ENV=development

# MongoDB
MONGO_URI=mongodb://localhost:27017/civicsense

# Supabase
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key   # KEEP SECRET

# Cloudinary
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# JWT (used to verify Supabase tokens)
JWT_SECRET=your-supabase-jwt-secret   # From Supabase Settings > API > JWT Secret
```

#### `client/.env`

Create the file `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

> **Important:** Never commit `.env` files. They are already listed in `.gitignore`.

---

### Step 5 — Install dependencies

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

---

### Step 6 — Run MongoDB

**Option A — Local MongoDB:**
```bash
# macOS (Homebrew)
brew services start mongodb-community

# Windows
net start MongoDB

# Linux (systemd)
sudo systemctl start mongod
```

**Option B — MongoDB Atlas:**
Create a free cluster at [https://cloud.mongodb.com](https://cloud.mongodb.com), whitelist your IP, create a database user, and update `MONGO_URI` in `server/.env` with the connection string Atlas provides.

---

### Step 7 — Seed the database

```bash
cd server
npm run seed
```

This populates the database with:
- Default issue categories (Potholes, Streetlights, Garbage, Water, Electricity, Other)
- Sample admin user (see [Seed Data](#-seed-data) below)
- Sample civic issues across multiple categories and statuses

---

### Step 8 — Start the backend server

```bash
cd server
npm run dev
```

The Express API will be available at **http://localhost:5000**.

---

### Step 9 — Start the frontend

Open a new terminal:

```bash
cd client
npm run dev
```

The React app will be available at **http://localhost:5173**.

---

## 🔐 Supabase Auth Setup (Detailed)

### Email / Password Authentication

CivicSense uses Supabase's built-in email/password provider. No additional configuration is required beyond enabling the provider (step 2.4 above).

### Assigning the Admin Role

There are two ways to promote a user to admin:

#### Method A — Supabase Dashboard

1. Open the [Supabase Dashboard](https://app.supabase.com).
2. Navigate to **Authentication → Users**.
3. Find the user by email and click on their row.
4. Click **Edit** (or the three-dot menu → **Edit user**).
5. Under **App Metadata**, update the JSON to:
   ```json
   {
     "role": "admin"
   }
   ```
6. Click **Save**.

#### Method B — CLI Script (recommended for automation)

The `server/scripts/assignAdmin.js` script updates both Supabase and MongoDB atomically:

```bash
cd server
node scripts/assignAdmin.js user@example.com
```

The user will receive admin privileges on their **next login or token refresh**.

### How Role Checks Work

1. Supabase issues a signed JWT containing the user's `app_metadata.role`.
2. The Express middleware (`server/middleware/auth.js`) verifies the JWT and attaches the decoded payload to `req.user`.
3. Route guards check `req.user.app_metadata.role` for `"admin"` or `"official"`.
4. The React client reads the role from the Supabase session object to render the correct UI.

---

## 📡 API Documentation

All API routes are prefixed with `/api`. Protected routes require a valid Supabase JWT in the `Authorization: Bearer <token>` header.

### Authentication

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/sync` | ✅ Required | Sync Supabase user to MongoDB after first login |
| GET | `/api/auth/me` | ✅ Required | Get current user profile |

### Issues

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/issues` | ❌ Public | List all issues (supports `?category`, `?status`, `?ward`, `?q`) |
| GET | `/api/issues/:id` | ❌ Public | Get a single issue by ID |
| POST | `/api/issues` | ✅ Required | Create a new issue |
| PUT | `/api/issues/:id` | ✅ Required | Update an issue (owner, official, or admin) |
| DELETE | `/api/issues/:id` | ✅ Admin | Delete an issue |
| POST | `/api/issues/:id/upvote` | ✅ Required | Upvote / un-upvote an issue |
| GET | `/api/issues/my` | ✅ Required | Get issues reported by current user |

### Comments

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/issues/:id/comments` | ❌ Public | Get comments for an issue |
| POST | `/api/issues/:id/comments` | ✅ Required | Add a comment |
| DELETE | `/api/issues/:id/comments/:commentId` | ✅ Required | Delete own comment (or admin) |

### Categories

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/categories` | ❌ Public | List all categories |
| POST | `/api/categories` | ✅ Admin | Create a category |
| PUT | `/api/categories/:id` | ✅ Admin | Update a category |
| DELETE | `/api/categories/:id` | ✅ Admin | Delete a category |

### Users

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/users` | ✅ Admin | List all users |
| GET | `/api/users/:id` | ✅ Admin | Get a user by ID |
| PUT | `/api/users/:id/role` | ✅ Admin | Update a user's role |
| DELETE | `/api/users/:id` | ✅ Admin | Delete a user |

### Media

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/upload` | ✅ Required | Upload image(s) to Cloudinary (multipart/form-data, field: `images`) |

---

## ☁️ Production Deployment

### Frontend — Vercel

1. Push your repo to GitHub.
2. Go to [https://vercel.com](https://vercel.com) and import the repository.
3. Set the **Root Directory** to `client`.
4. Add environment variables:
   - `VITE_API_URL` → your production backend URL (e.g. `https://civicsense-api.railway.app/api`)
   - `VITE_SUPABASE_URL` → your Supabase project URL
   - `VITE_SUPABASE_ANON_KEY` → your Supabase anon key
5. Deploy. Vercel handles SPA routing automatically.

### Backend — Railway / Render

#### Railway
1. Go to [https://railway.app](https://railway.app) and create a new project.
2. Connect your GitHub repo and select the `server` directory as the root.
3. Add all `server/.env` variables as Railway environment variables.
4. Railway will detect the `package.json` and deploy automatically.

#### Render
1. Go to [https://render.com](https://render.com) and create a **Web Service**.
2. Connect your repo, set Root Directory to `server`, and Build Command to `npm install`.
3. Set Start Command to `node server.js`.
4. Add all environment variables.

### Database — MongoDB Atlas

1. Create a free cluster at [https://cloud.mongodb.com](https://cloud.mongodb.com).
2. Whitelist `0.0.0.0/0` (or your specific server IPs) under **Network Access**.
3. Create a database user under **Database Access**.
4. Click **Connect → Connect your application** and copy the connection string.
5. Set `MONGO_URI` in your backend's environment variables.

### Add Supabase Redirect URL for Production

In **Supabase → Authentication → URL Configuration**, add your production frontend URL:
```
https://your-app.vercel.app/auth/callback
```

---

## 🔧 Environment Variables

### Server (`server/.env`)

| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | No | Port to listen on (default: `5000`) |
| `NODE_ENV` | No | `development` or `production` |
| `MONGO_URI` | ✅ | MongoDB connection string |
| `SUPABASE_URL` | ✅ | Supabase project URL |
| `SUPABASE_ANON_KEY` | ✅ | Supabase public anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | Supabase service role key (secret) |
| `JWT_SECRET` | ✅ | Supabase JWT secret (for token verification) |
| `CLOUDINARY_CLOUD_NAME` | ✅ | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | ✅ | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | ✅ | Cloudinary API secret |

### Client (`client/.env`)

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_API_URL` | ✅ | Backend API base URL (e.g. `http://localhost:5000/api`) |
| `VITE_SUPABASE_URL` | ✅ | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | ✅ | Supabase public anon key |

> **Never** expose `SUPABASE_SERVICE_ROLE_KEY` or `CLOUDINARY_API_SECRET` to the client.

---

## 🌱 Seed Data

Running `npm run seed` (inside `server/`) populates the database with:

| Collection | Records | Description |
|------------|---------|-------------|
| **Categories** | 6 | Potholes, Streetlights, Garbage, Water, Electricity, Other |
| **Users** | 3 | 1 admin, 1 official, 1 citizen (demo accounts) |
| **Issues** | 15 | Sample issues across all categories and statuses |
| **Comments** | ~30 | Sample citizen and official comments |

### Demo Accounts

> These accounts are only created in the database seed. You must also register them through Supabase Auth (or update the seed to call the Supabase Admin API) for the login to work.

| Role | Email | Notes |
|------|-------|-------|
| Admin | `admin@civicsense.dev` | Full access |
| Official | `official@civicsense.dev` | Can triage and update issues |
| Citizen | `citizen@civicsense.dev` | Can report and upvote issues |

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. **Fork** the repository and create your branch:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes** and write/update tests where applicable.

3. **Lint and format** your code:
   ```bash
   # Backend
   cd server && npm run lint

   # Frontend
   cd client && npm run lint
   ```

4. **Commit** with a clear message following [Conventional Commits](https://www.conventionalcommits.org):
   ```bash
   git commit -m "feat: add ward-based filtering to issue list"
   ```

5. **Push** and open a **Pull Request** against `main`.

### Code Style

- Backend: ESLint + Prettier (config in `server/.eslintrc.js`)
- Frontend: ESLint + Prettier (config in `client/.eslintrc.js`)
- Commits: Conventional Commits enforced via `commitlint`

### Reporting Bugs

Open an issue at [GitHub Issues](https://github.com/your-username/civicsense/issues) with:
- Steps to reproduce
- Expected vs actual behaviour
- Node.js version, OS, browser

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

Made with ❤️ for better cities

**[Report a Bug](https://github.com/your-username/civicsense/issues)** · **[Request a Feature](https://github.com/your-username/civicsense/issues)**

</div>
