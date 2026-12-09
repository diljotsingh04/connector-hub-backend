import mongoose from 'mongoose';

let connecting = null;

/**
 * Connects once and reuses the connection. Safe to call on every request, which
 * serverless hosts (e.g. Vercel) need because they never run server.js.
 */
export async function connectDB() {
  if (mongoose.connection.readyState === 1) return;

  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set');

  connecting ??= mongoose
    .connect(uri, {
      dbName: process.env.MONGODB_DB || 'connector_app',
      serverSelectionTimeoutMS: 10000,
    })
    .then(() => console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`))
    .finally(() => {
      connecting = null;
    });

  await connecting;
}
