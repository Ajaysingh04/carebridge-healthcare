# Database schema plan

MongoDB is the shared database, accessed through Mongoose. Phase 1 only establishes the connection boundary; models are introduced with their owning workflows in later phases.

Planned collections: Users, FamilyMembers, Doctors, Clinics, Specialties, DoctorSchedules, TimeSlots, Appointments, Payments, Subscriptions, Prescriptions, PatientRecords, Reviews, Notifications, Transactions, PlatformSettings, ChatSessions, ChatMessages, OTPVerifications, and AuditLogs.

Use ObjectId references, timestamps, validation, and indexes for ownership, lookup, and uniqueness. Appointment slot claims must be atomic. Medical records must be scoped to the patient and care relationship; payment records must not contain card data. Add soft deletion where retention rules allow it.
