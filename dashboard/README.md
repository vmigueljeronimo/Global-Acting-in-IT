# Humber Arboretum Dashboard

A web-based environmental monitoring dashboard for the **Humber Arboretum**, built to track water quality data, tree species, and fish populations across the arboretum's monitoring locations. It connects to a REST API backend and provides interactive charts, maps, and PDF reports.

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

This repository is the **frontend dashboard** of a larger system. It is a Single Page Application (SPA) built with React and TypeScript. It displays real-time environmental data collected from IoT sensors placed around the Humber Arboretum — things like pond pH, air/water temperature, dissolved oxygen, humidity, and turbidity — and provides administrative tools for managing the park's biological assets.

---

## Tech Stack

| Category | Library / Tool |
|---|---|
| Language | TypeScript |
| UI Framework | React 19 |
| Build Tool | Vite |
| Icons | Lucide React |
| Charts | Recharts |
| Maps | React Leaflet + Leaflet.heat |
| PDF Generation | jsPDF + jspdf-autotable |

---

## Project Structure

```
dashboard/
├── src/
│   ├── components/
│   │   ├── Navbar.tsx           # Logo, theme toggle, logout
│   │   └── Sidebar.tsx          # Navigation links
│   ├── context/
│   │   └── ThemeContext.tsx     # Light/dark theme state
│   ├── pages/
│   │   ├── Home.tsx             # Overview charts & global report
│   │   ├── Water.tsx            # Live map, trends, & location history
│   │   ├── Trees.tsx            # Tree species catalogue
│   │   ├── DataManagement.tsx   # Admin: View/Edit/Delete all assets (Trees, Fish, Water, Locations)
│   │   └── AddData.tsx          # Admin: Log new readings, species, or fish
│   ├── hooks/
│   │   └── useWaterData.ts      # Fetches & maps latest station logs
│   └── utils/
│       └── generateReport.ts    # PDF report generation logic
├── Dockerfile                   # Multi-stage production build
├── docker-compose.yml           # Local dev compose
└── nginx.conf.template          # Nginx production proxy config
```

---

## Features

### Water Quality & IoT Monitoring
- **Interactive Map:** Shows all station locations with real-time popup summaries.
- **Location History:** Click any station to view **Historical Line Graphs** for specific metrics (pH, Temp, etc.).
- **Custom Timeframes:** Toggle between a **Live Feed** or enter a **Custom Day Range** (e.g., last 30 days) to see long-term trends.
- **Dashed Gap Visualization:** Clearly distinguishes between actual recorded readings and periods where sensors were offline using dashed line styling.
- **Split Temperature:** Separate tracking for **Air Temperature** and **Water Temperature**.
- **Humidity Tracking:** Live atmospheric humidity monitoring at all stations.
- **Heatmap Overlay:** Dynamic pH intensity visualization across the park.

### Administrative Asset Management
- **Unified Management:** The `Data Management` section allows admins to browse, search, and **Edit/Delete** any record in the system.
- **Fish Population:** Full CRUD for fish species, including **Image Uploads** to provide visual identification for the AR app.
- **Tree Catalogue:** Management of tree species and their specific physical locations in the park.
- **Location Control:** Add or modify the physical GPS coordinates and QR tokens for arboretum elements.

### Data Entry
- **Log Water Data:** Manual override or entry for station parameters.
- **Register Species:** Step-by-step forms for adding new trees or fish to the arboretum's digital brain.

### PDF Report
Generates a comprehensive snapshot of the arboretum's health, including:
- Summary counts and active alert status.
- Detailed tables for Tree species and Physical Locations.
- Water quality logs with **Air/Water Temp** and **Humidity** columns.
- Visual highlighting for values outside safe ranges.

---

## How It Connects to the Backend

The dashboard proxies all requests starting with `/api/` to the backend REST API.

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/monitoring/indicators` | Fetch all logs (supports `?days=X`) |
| GET | `/api/monitoring/indicators/element/{id}` | Fetch history for one location |
| POST | `/api/monitoring/indicators` | Create a new log entry |
| POST | `/api/pictures` | Upload species identification photos |
| GET | `/api/arboretum/trees` | List tree species catalogue |
| GET | `/api/arboretum/fish` | List fish species catalogue |

---

## Running Locally

Requires Node.js 20+ and the backend API running at `http://localhost:80`.

```bash
npm install
npm run dev
```

App available at `http://localhost:5173`.
