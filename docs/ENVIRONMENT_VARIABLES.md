# Environment variables

Copy `.env.example` to `.env`; never commit real credentials.

| Variable | Purpose |
| --- | --- |
| `NODE_ENV` | Runtime mode |
| `PORT` | API listen port |
| `MONGODB_URI` | MongoDB connection string |
| `CLIENT_ORIGINS` | Comma-separated web origins allowed by CORS |
| `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` | Reserved for later authentication phases |
| `MSG91_AUTH_KEY` | Reserved MSG91 OTP integration |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | Reserved Razorpay integration |
| `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` | Reserved Firebase messaging integration |
| `GOOGLE_MAPS_API_KEY` | Reserved maps integration |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Reserved private media integration |
| `AI_API_KEY` | Reserved assistant provider integration |
