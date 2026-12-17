import 'dotenv/config';
import app from './app.js';
import mongoose from 'mongoose';
import { connectDatabase } from './config/database.js';

const port = Number(process.env.PORT || 4000);

const server = app.listen(port, () => console.info(`Healthcare API listening on port ${port}`));

async function connectWithRetry() {
  try {
    await connectDatabase();
  } catch (error) {
    console.error(`MongoDB is unavailable; retrying in 5 seconds: ${error.message}`);
    const timer = setTimeout(connectWithRetry, 5000);
    timer.unref();
  }
}
void connectWithRetry();

const shutdown = () => server.close(async () => {
  await mongoose.disconnect();
  process.exit(0);
});
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
