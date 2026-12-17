# Healthcare Platform

JavaScript monorepo foundation for a patient mobile application, doctor panel, admin panel, and shared Express/MongoDB API.

## Current milestone

The foundation includes a patient app preview with home, doctor discovery, profile, appointment, family, and demo booking screens. Doctor and admin panels have responsive navigation and interactive demo data. The Express API exposes `GET /api/health`; authentication, records, real appointments, payments, subscriptions, and provider integrations are still planned workflows. Sample data is labeled and does not represent real patients or doctors.

## Workspaces

- `patient-app/` — Expo / React Native
- `doctor-panel/` — React / Vite
- `admin-panel/` — React / Vite
- `backend/` — Express / Mongoose
- `docs/` — architecture, API, schema, roadmap, and setup references

## Quick start

1. Install Node.js 24 or a supported Node.js LTS release and npm.
2. Copy `.env.example` to `.env` and set `MONGODB_URI` when MongoDB is available.
3. Run `npm install` once from this repository root.
4. Start an app with `npm run dev:patient`, `npm run dev:doctor`, `npm run dev:admin`, or `npm run dev:backend`.
5. The API health response is at `http://localhost:4000/api/health` and reports MongoDB status.

For Android preview, install an Expo Go build matching SDK 52. Run `adb reverse tcp:8081 tcp:8081` for a USB-connected phone, or put phone and computer on the same Wi-Fi and open the Expo URL in Expo Go. See [docs/SETUP_GUIDE.md](docs/SETUP_GUIDE.md) for the complete setup.

## Project status

See [docs/DEVELOPMENT_ROADMAP.md](docs/DEVELOPMENT_ROADMAP.md) for completed foundation work and remaining milestones.

## Publish this repository to GitHub

Create an empty repository on GitHub, then run these commands from this project directory. Replace the URL with your repository URL:

```bash
git status
git add .
git commit -m "Build healthcare platform foundation and UI previews"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

Never commit `.env`, credentials, patient data, `node_modules`, APKs, or build output. `.gitignore` excludes these. For later updates, use `git add .`, `git commit -m "Describe your change"`, and `git push`.
