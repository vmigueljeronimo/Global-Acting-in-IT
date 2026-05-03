# Humber Arboretum — AR App

A mobile-first web application built for the **Humber Arboretum & Centre for Urban Ecology** (Toronto, Canada). It allows visitors and staff to explore the arboretum's aquatic species, view an interactive map of the grounds, and submit ecosystem reports — all from a phone browser.

---

## Table of Contents

1. [Overview](#overview)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Screens & Features](#screens--features)
5. [Backend & API](#backend--api)
6. [Settings & Internationalisation](#settings--internationalisation)
7. [Running Locally](#running-locally)
8. [Deployment](#deployment)
9. [CI/CD Pipeline](#cicd-pipeline)
10. [Architecture Diagram](#architecture-diagram)

---

## Overview

The app is a **React SPA (Single Page Application)** served by Nginx inside a Docker container. It communicates with a separate backend API (running at a fixed IP on the internal network) for all data — fish species, arboretum elements, monitoring indicators, and image uploads.

It is designed to be used on a **mobile phone** (portrait, touch-first) but also works on desktop.

Key capabilities:
- Browse and explore **aquatic fish species** with photos, descriptions, habitat, and type
- View an **interactive satellite/street map** of the arboretum with real backend location markers
- Submit **ecosystem reports** (sightings, water quality, etc.)
- **Camera integration** for AR-style live view behind the fish cards
- Multi-language support: **English, Portuguese, French, Spanish**

---

## Tech Stack

| Layer | Technology |
|---|---|
| UI Framework | React 18 (JSX, functional components, hooks) |
| Routing | React Router v6 |
| Maps | Leaflet + React-Leaflet |
| Styling | CSS Modules (scoped per component) |
| Build Tool | Create React App (react-scripts 5) |
| Reverse Proxy | Nginx |
| Containerisation | Docker + Docker Compose |
| CI/CD | GitLab CI/CD |
| Backend | External REST API (separate repo) |

---

## Project Structure

```
ar-app/
├── humber-arboretum/          # React application
│   ├── public/
│   │   ├── index.html
│   │   └── humber-logo.png
│   ├── src/
│   │   ├── App.js             # Route definitions
│   │   ├── index.js           # Entry point
│   │   ├── index.css          # Global styles + CSS variables
│   │   ├── components/
│   │   │   ├── ArboretumMap.jsx   # Leaflet map component
│   │   │   └── Icons.jsx          # SVG icon components
│   │   ├── contexts/
│   │   │   └── SettingsContext.jsx  # Global settings + translations
│   │   └── screens/
│   │       ├── HomeScreen.jsx
│   │       ├── ExploreScreen.jsx
│   │       ├── FishScreen.jsx
│   │       ├── AddFishScreen.jsx
│   │       ├── ReportScreen.jsx
│   │       └── SettingsScreen.jsx
│   ├── Dockerfile
│   ├── nginx.conf.template
│   └── package.json
├── docker-compose.ar.yml      # Production compose file
├── .gitlab-ci.yml             # CI/CD pipeline
└── README.md
```

---

## Screens & Features

### Home Screen `/`
The landing page. Displays the Humber Arboretum logo, a hero title, and a subtitle. Two bottom navigation buttons take the user to the Fish screen and the Reports screen. A settings button sits in the top-right corner.

### Explore Screen `/explore`
Displays general information about the arboretum — a short description, key stats (100+ acres, 3000+ species, founded 1977), tree species tags, and water quality readings.

The centrepiece is an **interactive Leaflet map** that:
- Shows a satellite or street tile layer (toggleable)
- Outlines the exact arboretum boundary with a green dashed polygon
- Fetches location markers live from `/api/arboretum/elements` and pins them on the map
- Supports fullscreen mode

### Fish Screen `/fish`
A swipeable card browser for aquatic fish species. Each card shows:
- The fish name on top (with frosted-glass pill)
- A circular photo frame with a 3D parallax effect that reacts to device tilt and mouse movement
- A floating halo shadow below the photo (with left/right arrow buttons) to indicate swipe navigation
- An **info button** that opens a bottom sheet with: name, scientific name, description, type, and habitat
- A live camera feed that can be toggled on to view the fish card overlaid on the real world (AR mode)

Fish data is fetched from `/api/arboretum/fish` on load.

### Add Fish Screen `/fish/add`
A form to add a new fish species to the backend. Fields:
- Common name, scientific name
- Size, habitat, conservation status (IUCN)
- Description
- Photo upload (uploaded to `/api/pictures/`, then linked via POST to `/api/arboretum/fish`)

### Reports Screen `/reports`
A horizontally swipeable carousel of ecosystem reports by year, each containing a summary, key statistics, and contributing factors. Supports touch swipe and mouse drag.

### Settings Screen `/settings`
User preferences stored in `localStorage`:
- **Brightness** — screen brightness slider (0–100%, default 100%)
- **Language** — cycles between English, Portuguese, French, Spanish
- **High Contrast** — accessible colour palette toggle
- **Text Size** — Small / Medium / Large

---

## Backend & API

The frontend never talks to a database directly. All data flows through a **REST API** running on the internal network. In production the backend is at `http://172.16.20.20:80`. In development, the React proxy in `package.json` forwards `/api/*` requests to `http://localhost`.

### Endpoints Used

| Method | Endpoint | Used By | Description |
|---|---|---|---|
| `GET` | `/api/arboretum/fish` | FishScreen | Fetch all fish species |
| `POST` | `/api/arboretum/fish` | AddFishScreen | Create a new fish species |
| `GET` | `/api/arboretum/elements` | ExploreScreen | Fetch map location markers |
| `POST` | `/api/pictures/` | AddFishScreen | Upload a photo |

### Response Field Mapping

**Fish** (`/api/arboretum/fish`):
```json
{
  "speciesID": 1,
  "commonName": "Rainbow Trout",
  "scientificName": "Oncorhynchus mykiss",
  "description": "...",
  "habitatType": "Cold rivers",
  "typeName": "Salmonid",
  "imageFileName": "trout.jpg"
}
```

**Elements** (`/api/arboretum/elements`):
```json
{
  "elementID": 3,
  "elementName": "Wetland Pond",
  "latitude": 43.7248,
  "longitude": -79.6082
}
```

---

## Settings & Internationalisation

All user-facing text lives in `SettingsContext.jsx` under a `TRANSLATIONS` object keyed by language code (`en`, `pt`, `fr`, `es`). Every screen reads strings from `useSettings().strings`, so switching language in the settings screen instantly re-renders the whole app without a reload.

Settings are persisted in `localStorage` under the key `humber-arboretum-settings`.

---

## Running Locally

### Prerequisites
- Node.js 18+
- A running instance of the backend API (or a mock at `localhost:80`)

### Steps

```bash
# 1. Clone the repository
git clone <repo-url>
cd ar-app/humber-arboretum

# 2. Install dependencies
npm install

# 3. Start the development server
npm start
# → Opens http://localhost:3000

# 4. For HTTPS (required for camera on mobile)
HTTPS=true npm start
# → Opens https://localhost:3000
```

To test on a **phone** over HTTPS, use the VS Code Dev Tunnel:
1. Start the app with `HTTPS=true npm start`
2. In VS Code → **Ports** tab → **Forward a Port** → `3000`
3. Set visibility to **Public** → copy the `https://xxx.devtunnels.ms` URL

---

## Deployment

The app is packaged as a Docker image. Nginx serves the built React files and proxies `/api/*` requests to the backend.

### Environment Variable

| Variable | Description | Example |
|---|---|---|
| `BACKEND_URL` | URL of the backend API | `http://172.16.20.20:80` |

### Build & Run Manually

```bash
cd humber-arboretum
docker build -t ar-app .
docker run -p 80:80 -e BACKEND_URL=http://<backend-ip>:80 ar-app
```

### Docker Compose (production)

```bash
docker compose -f docker-compose.ar.yml up -d
```

---

## CI/CD Pipeline

The GitLab CI pipeline has two stages:

### `build` — runs on every push
1. Logs into the GitLab container registry
2. Builds the Docker image from `humber-arboretum/Dockerfile`
3. Tags it with the branch slug (e.g., `feature-my-branch`)
4. If the branch is `main`, also tags it as `latest` and pushes that tag

### `deploy` — runs only on `main`
1. Copies `docker-compose.ar.yml` to the AR-app VM via `scp`
2. SSH into the VM → pulls the fresh `latest` image → restarts the container with `docker compose up -d`

The deploy target VM is `172.16.10.20`. Credentials are stored as GitLab CI/CD secret variables (`SSH_PASSWORD`, registry tokens).

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────┐
│                  User's Phone                   │
│          (browser — https://...)                │
└────────────────────┬────────────────────────────┘
                     │ HTTPS
┌────────────────────▼────────────────────────────┐
│           Docker Container (Nginx)              │
│                                                 │
│  /            → React SPA (built files)         │
│  /api/*       → proxy → Backend API             │
└────────────┬────────────────────┬───────────────┘
             │                   │
    Static   │           /api/*  │
    files    │                   │
   (React)   │    ┌──────────────▼──────────────┐ │
             │    │   Backend API               │ │
             │    │   172.16.20.20:80           │ │
             │    │                             │ │
             │    │  /api/arboretum/fish        │ │
             │    │  /api/arboretum/elements    │ │
             │    │  /api/pictures/             │ │
             │    └─────────────────────────────┘ │
             └───────────────────────────────────┘
```

---

*Built as part of the Global Acting in IT programme — Humber Arboretum & Centre for Urban Ecology, Toronto.*
