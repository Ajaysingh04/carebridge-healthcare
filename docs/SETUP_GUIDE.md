# Backend setup

## What is implemented

The Express API now has a versioned `/api/v1` surface with password hashing, revocable bearer sessions, patient registration/sign-in, doctor applications and admin approval, approved-doctor discovery, doctor-managed exact appointment slots, and appointment request/confirm/reject/cancel/complete states. MongoDB is required for these business workflows. The health endpoint remains available while the API is in degraded mode.

This is an MVP backend foundation. The mobile and web screens are not wired to these API endpoints yet. Payments, OTP/email verification, video calls, notification delivery, recurring schedules/time zones, medical records, and production rate limiting are not implemented.

## 1. Prepare MongoDB and secrets

Use a local MongoDB service or a MongoDB Atlas database. For Atlas, create a database user, allow the development machine's IP in Network Access, and copy the SRV connection string. Do not commit credentials.

Copy the root example into the backend workspace:

```powershell
Copy-Item .env.example backend/.env
```

Edit `backend/.env` and set:

- `MONGODB_URI` to your local or Atlas connection string.
- `CLIENT_ORIGINS` to the exact browser origins you use, commonly `http://localhost:5173,http://localhost:5174`.
- `ADMIN_EMAIL` and a unique `ADMIN_PASSWORD` of at least 16 characters.
- Replace all placeholder secrets before any shared or deployed environment.

`backend/.env` is ignored by Git. Expo and Vite need their own app-level environment files later, because their local dev servers do not automatically read `backend/.env`.

## 2. Install and start the API

From the repository root:

```powershell
npm install
npm run dev:backend
```

The API listens on `http://localhost:4000`. Check liveness and database readiness:

```powershell
Invoke-RestMethod http://localhost:4000/api/health/live
Invoke-RestMethod http://localhost:4000/api/health/ready
```

`/live` should return success when the process is running. `/ready` returns HTTP 503 until MongoDB connects. Business routes also return 503 while MongoDB is disconnected; the server retries its initial database connection every five seconds.

## 3. Create the first administrator

In another PowerShell window:

```powershell
npm run seed:admin --workspace backend
```

This creates or resets the configured admin account. Use a different email from any patient or doctor account. There is deliberately no public admin registration endpoint.

## 4. API workflow

Full request/response examples live in [API_REFERENCE.md](./API_REFERENCE.md). The main order is:

1. A patient registers at `POST /api/v1/auth/register` and receives a bearer token.
2. A doctor submits `POST /api/v1/auth/apply-doctor`; the account remains pending.
3. The admin signs in at `POST /api/v1/auth/login`, then reviews `GET /api/v1/admin/doctor-applications` and approves with `PATCH /api/v1/admin/doctor-applications/:id`.
4. The approved doctor signs in and creates exact 30-minute future slots at `POST /api/v1/availability`.
5. The patient discovers doctors and open times, then books an exact slot with `POST /api/v1/appointments`.
6. The doctor confirms or rejects the request. The patient may cancel requested/confirmed visits. Rejected/cancelled future slots are reopened; completed visits remain historical.

Send the login/register token as `Authorization: Bearer <token>`. Appointments are requests until the doctor confirms. The API never charges money; `paymentStatus` stays `unpaid`.

## 5. Android phone API address

On the same Wi-Fi, the phone cannot use `localhost` to reach your computer. Find the computer's LAN IPv4 address with `ipconfig`, then the mobile app's future API setting should use `http://YOUR-LAN-IP:4000/api/v1`. Allow Node.js through Windows Firewall on the private network. Native Expo requests do not use browser CORS, but web panels must have their exact origin in `CLIENT_ORIGINS`.

The patient app and both dashboards currently show demo content and do not call the new API yet. Before adding the app-level base URL, we need to connect sign-in/registration, doctor search, availability, booking, and appointment list/actions to these endpoints.

## 6. Before deployment

Use HTTPS, a managed MongoDB deployment with least-privilege credentials and backups, deployment secrets instead of `.env`, request throttling, email/phone verification, password reset, refresh/session policy, audit logs, payment provider webhooks with signature verification, monitoring, and a privacy/security review. Do not use real patient data in the demo environment.
