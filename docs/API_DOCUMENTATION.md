# API documentation

Base URL for local development: `http://localhost:4000/api`.

## Foundation endpoint

`GET /health` returns a consistent success envelope with API status and MongoDB connection state. It is an operational endpoint and does not expose patient data.

Business endpoints are added in their roadmap milestone. All such routes must validate input, enforce authentication and role permissions, scope medical data, and use consistent JSON errors and pagination where appropriate.
