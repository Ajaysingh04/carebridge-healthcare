# Project overview

Healthcare Appointment Booking & Management Platform is a JavaScript monorepo for a patient mobile app, doctor web panel, admin web panel, and shared API. Phase 1 establishes the structure, tooling, local configuration contract, and service entry points. It does not implement authentication or booking workflows.

## Applications

- `patient-app`: Expo and React Native application.
- `doctor-panel`: React and Vite doctor workspace.
- `admin-panel`: React and Vite platform administration workspace.
- `backend`: Express API and MongoDB connection.

All clients are intended to use the centralized backend. Integrations must use environment configuration and clearly labeled demo adapters until provider credentials and verification are available.
