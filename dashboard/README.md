# Humber Arboretum Dashboard

A web-based environmental monitoring dashboard for the **Humber Arboretum**, built to track water quality data and tree species across the arboretum's monitoring locations. It connects to a REST API backend and provides interactive charts, maps, and PDF reports.

---

## Table of Contents

- [What This Is](#what-this-is)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Features](#features)
- [How It Connects to the Backend](#how-it-connects-to-the-backend)
- [Authentication](#authentication)
- [Running Locally](#running-locally)
- [Building for Production](#building-for-production)
- [Deployment](#deployment)
- [Environment Variables](#environment-variables)

---

## What This Is

This repository is the **frontend dashboard** of a larger system. It is a Single Page Application (SPA) built with React and TypeScript. It displays real-time environmental data collected from IoT sensors placed around the Humber Arboretum — things like pond pH, water temperature, dissolved oxygen, and turbidity — and also lets users browse and log tree species.

The dashboard does **not** collect sensor data itself. It reads data stored in the backend and displays it visually.

---

## Tech Stack

| Category | Library / Tool |
|---|---|
| Language | TypeScript |
| UI Framework | React 19 |
| Build Tool | Vite |
| Routing | React Router v7 |
| UI Components | Material UI (MUI) v9 |
| Icons | Lucide React |
| Charts | Recharts |
| Maps | React Leaflet + Leaflet.heat |
| PDF Generation | jsPDF + jspdf-autotable |
| Linting | ESLint + TypeScript ESLint |
| Containerization | Docker + Nginx |

---

## Project Structure

```
dashboard/
├── public/                      # Static assets served as-is
├── src/
│   ├── main.tsx                 # React entry point — mounts the app
│   ├── App.tsx                  # Root component with routing & layout
│   ├── components/
│   │   ├── Navbar.tsx           # Top bar: logo, theme toggle, logout button
│   │   └── Sidebar.tsx          # Left nav: page links, user profile modal
│   ├── context/
│   │   └── ThemeContext.tsx     # Light/dark theme toggle (React Context)
│   ├── pages/
│   │   ├── Login.tsx            # Login and register forms
│   │   ├── Home.tsx             # Overview dashboard with summary cards & charts
│   │   ├── Water.tsx            # Water quality monitoring with map & trends
│   │   ├── Trees.tsx            # Tree species catalog with search & map
│   │   └── AddData.tsx          # Forms to log new water readings or tree species
│   ├── hooks/
│   │   ├── useWaterData.ts      # Hook to fetch water quality data
│   │   └── useTreeData.ts       # Hook to fetch tree data
│   └── utils/
│       └── generateReport.ts    # Generates a multi-page PDF report
├── assets/
│   └── humber-logo.png          # Humber Arboretum logo
├── Dockerfile                   # Multi-stage build: Node (build) → Nginx (serve)
├── docker-compose.dashboard.yml # Production container configuration
├── nginx.conf.template          # Nginx config: SPA routing + /api proxy
├── vite.config.ts               # Dev server proxy config
└── .gitlab-ci.yml               # CI/CD pipeline (build & deploy)
```

---

## Features

### Home Page
- Personalized greeting using the logged-in user's name
- Quick-access cards to the Water, Trees, and Add Data sections
- Overview charts: average pond pH and dissolved oxygen across all monitored ponds
- Button to download a full PDF environmental report

### Water Quality Monitoring
- Interactive map showing all pond monitoring locations
- Color-coded heatmap overlay based on measured pH values
- Sortable table with each pond's latest readings (pH, dissolved oxygen, temperature, turbidity)
- Status badges (Normal / Alert) based on safe threshold ranges
- 7-day trend line charts per metric
- Heatmap style options: Classic, Colorblind-friendly, High Contrast

### Tree Species Catalog
- Browse all tree species in the arboretum database
- Search by common name, scientific name, habitat type, or description
- Map showing tree monitoring locations across the arboretum
- Summary statistics grouped by habitat type (Forest, Riparian, Garden)

### Add Data
- Tabbed form to log a new water quality reading (pH, dissolved O₂, temperature, turbidity)
- Tabbed form to register a new tree species (name, scientific name, habitat, description, coordinates)
- Input validation with real-time error feedback

### PDF Report
Generated on demand from the Home page. Includes:
- Summary counts (species, locations, readings, active alerts)
- Full tree species table with habitat color-coding
- Monitoring location coordinates table
- Water quality readings with out-of-range values highlighted in red
- Alert detail table showing sensor type, reading, and safe range

**Safe threshold ranges used in the report:**
| Metric | Safe Range |
|---|---|
| pH | 6.5 – 8.5 |
| Temperature | 10 – 25 °C |
| Dissolved Oxygen | 5 – 12 mg/L |

---

## How It Connects to the Backend

The dashboard communicates with the backend exclusively through a REST API. All requests go to paths starting with `/api/`.

### API Endpoints Used

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/users/login` | Log in with email and password |
| POST | `/api/users/register` | Create a new user account |
| GET | `/api/arboretum/trees` | List all tree species |
| POST | `/api/arboretum/trees` | Add a new tree species |
| GET | `/api/arboretum/elements` | List all monitoring locations |
| POST | `/api/arboretum/elements` | Add a new monitoring location |
| GET | `/api/monitoring/indicators` | Fetch water quality readings |
| POST | `/api/monitoring/indicators` | Submit a new water reading |
| GET | `/api/monitoring/alerts` | Fetch active alert rules |

### How the Proxy Works

In **development**, Vite's dev server intercepts any request to `/api/...` and forwards it to `http://localhost:80` (where the backend should be running). This is configured in `vite.config.ts`.

In **production**, Nginx handles the same job: it serves the built React files for all page routes, and proxies `/api/*` requests to the backend container at the address set by the `BACKEND_URL` environment variable.

```
Browser → Nginx (port 80)
            ├── /           → serves index.html  (SPA)
            └── /api/*      → proxies to BACKEND_URL/api/*
```

---

## Authentication

Authentication is session-based using the browser's `localStorage`.

1. User submits email and password on the Login page
2. A POST request is sent to `/api/users/login`
3. On success, the returned user object `{ name, email }` is saved to `localStorage`
4. Every protected route checks for this localStorage entry on load
5. If no user is found, React Router redirects to `/login`
6. Logging out clears localStorage and redirects to `/login`

There are no JWTs or cookies — the session lives entirely in the browser's `localStorage`.

### Protected Routes

```
/login       — Public (redirects to / if already logged in)
/            — Home (protected)
/water       — Water Quality (protected)
/trees       — Tree Species (protected)
/add-data    — Add Data (protected)
```

---

## Running Locally

### Prerequisites
- Node.js 20+
- The backend API running and accessible (default: `http://localhost:80`)

### Steps

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
```

The app will be available at `http://localhost:5173`. API requests are automatically proxied to `http://localhost:80`.

---

## Building for Production

```bash
npm run build
```

This produces a `dist/` folder with optimized static files ready to be served. These files are copied into the Nginx container during the Docker build.

---

## Deployment

The project is deployed automatically via GitLab CI/CD. The pipeline has two stages:

### 1. Build
- Triggered on every push to any branch
- Builds a Docker image using the `Dockerfile`
- Pushes the image to the GitLab Container Registry, tagged with the branch name
- On the `main` branch, also tags the image as `latest`

### 2. Deploy
- Runs only on pushes to the `main` branch
- Copies `docker-compose.dashboard.yml` to the production VM (`172.16.10.30`) via SCP
- SSH into the VM, pulls the latest image, and runs `docker compose up -d`

### Docker Setup

The `Dockerfile` uses a two-stage build:

**Stage 1 — Build:** Uses `node:20-alpine`. Installs dependencies and runs `npm run build`, outputting the static files to `dist/`.

**Stage 2 — Serve:** Copies the `dist/` folder into an `nginx:alpine` image. Nginx serves the SPA and proxies `/api/` calls to the backend at runtime.

---

## Environment Variables

The only environment variable needed by the production container is:

| Variable | Example Value | Description |
|---|---|---|
| `BACKEND_URL` | `http://172.16.20.20:80` | Base URL of the backend API server |

This is set inside `docker-compose.dashboard.yml` and injected into `nginx.conf.template` when the container starts.
