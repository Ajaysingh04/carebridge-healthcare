# API reference (MVP)

Base URL: `http://localhost:4000/api/v1`. JSON responses use `{ "success": true, "data": ... }`; errors use `{ "success": false, "error": { "code": "...", "message": "..." } }`. Protected routes require `Authorization: Bearer <token>`.

## Health

- `GET /api/health/live` — process liveness.
- `GET /api/health/ready` — readiness; HTTP 503 when MongoDB is disconnected.
- `GET /api/health` — compatibility endpoint with current database state.

## Authentication

- `POST /auth/register` — patient only. Body: `{ "name", "email", "password", "phone?" }`. Password length: 10–128. Returns user and seven-day opaque session token.
- `POST /auth/apply-doctor` — body includes name/email/password, specialty, consultationFee, and optional qualifications, experienceYears, clinicName, city, phone. Creates a pending application; it does not return a session.
- `POST /auth/login` — `{ "email", "password" }`. Pending/suspended accounts cannot sign in.
- `GET /auth/me` — current account.
- `POST /auth/logout` — revokes the current session token.

Passwords are salted and hashed with Node's scrypt; raw passwords are never returned or stored. The session token is random and only its SHA-256 hash is stored. There is no refresh-token flow yet.

## Doctor directory and availability

- `GET /doctors?specialty=Cardiology&city=Delhi&limit=20` — approved doctors only. Returned `id` is the doctor profile ID; `userId` is the account ID.
- `GET /doctors/:id` — approved doctor profile.
- `GET /doctors/:id/availability?from=<ISO>&to=<ISO>` — open slots, defaulting to the next 14 days; max range 31 days.
- `POST /availability` — doctor only; body `{ "slots": ["2030-01-10T04:30:00.000Z"] }`. Creates exact future 30-minute slots.
- `DELETE /availability/:id` — doctor may remove their own open future slot. Booked slots cannot be deleted.

## Doctor application review

Admin only:

- `GET /admin/doctor-applications`
- `PATCH /admin/doctor-applications/:id` with `{ "decision": "approve" }` or `{ "decision": "reject" }`.

Bootstrap the first admin with `npm run seed:admin --workspace backend` after setting `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env`.

## Appointments

- `POST /appointments` — patient only. Body `{ "doctorId": "<doctor-profile-id>", "startsAt": "<exact-open-slot-ISO>", "mode": "in_person", "reason": "optional" }`. Slot reservation is atomic, so concurrent patients cannot reserve the same open slot. The new appointment is `requested`, fee is snapshotted, and payment remains `unpaid`.
- `GET /appointments` — patient's own or doctor's own appointments.
- `PATCH /appointments/:id/cancel` — owning patient; only requested/confirmed appointments.
- `PATCH /appointments/:id/status` — owning doctor; allowed transitions are requested → confirmed/rejected and confirmed → completed.

Rejecting or cancelling a future appointment reopens its slot. Confirmed/completed visits are not reopened. A fixed 30-minute duration is used. The API does not yet support recurring availability, doctor time-zone rules, patient rescheduling, admin-wide appointment reporting, payment processing, or notification delivery.
