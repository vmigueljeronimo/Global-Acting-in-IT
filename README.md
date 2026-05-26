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

The app is a **React SPA (Single Page Application)** served by Nginx inside a Docker container. It communicates with a separate backend API for all data — fish species, arboretum elements, and **live monitoring indicators**.

It is designed to be used on a **mobile phone** (portrait, touch-first) but also works on desktop.

Key capabilities:
- Browse and explore **aquatic fish species** with photos, descriptions, habitat, and type
- View an **interactive satellite/street map** of the arboretum with real backend location markers
- Submit **ecosystem reports** (sightings, water quality, etc.)
- **Live Environmental Stats** — Real-time averages for pH, Dissolved O₂, and Temperature fetched from station logs.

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

## Screens & Features

### Explore Screen `/explore`
Displays general information about the arboretum — a short description, key stats, and **live water health summaries**.
- **Real-Time Data:** The stats for pH, Oxygen, and Temperature are no longer hardcoded. The app automatically fetches the latest data from the backend's `/api/monitoring/indicators` endpoint and calculates current averages across all monitored ponds.
- **Interactive Map:** Live markers fetched from `/api/arboretum/elements`.

### Fish Screen `/fish`
A swipeable card browser for aquatic fish species. Each card shows:
- The fish name on top (with frosted-glass pill)
- A circular photo frame with a 3D parallax effect
- A floating halo shadow below the photo
- An **info button** that opens a bottom sheet
- A live camera feed that can be toggled on (AR mode)

Fish data is fetched from `/api/arboretum/fish` on load.

### Add Fish Screen `/fish/add`
A form to add a new fish species to the backend, including photo upload support.

### Reports Screen `/reports`
A horizontally swipeable carousel of ecosystem reports by year.

---

## Backend & API

### Endpoints Used

| Method | Endpoint | Used By | Description |
|---|---|---|---|
| `GET` | `/api/arboretum/fish` | FishScreen | Fetch all fish species |
| `POST` | `/api/arboretum/fish` | AddFishScreen | Create a new fish species |
| `GET` | `/api/arboretum/elements` | ExploreScreen | Fetch map location markers |
| `GET` | `/api/monitoring/indicators` | ExploreScreen | Fetch live station logs |
| `POST` | `/api/pictures/` | AddFishScreen | Upload a photo |

---

## Running Locally

Requires Node.js 18+ and a running instance of the backend API at `localhost:80`.

```bash
cd humber-arboretum
npm install
npm start
```
