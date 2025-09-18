import mongoose from 'mongoose';

export async function initDb(uri: string) {
  try {
    await mongoose.connect(uri, { dbName: 'sigment_app' });
    console.log('MongoDB connected');
  } catch (err) {
    console.error('MongoDB connection error', err);
    process.exit(1);
  }
}
