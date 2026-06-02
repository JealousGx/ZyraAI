import mongoose from 'mongoose';

let _memoryServer: import('mongodb-memory-server').MongoMemoryServer | null = null;

export async function connectDB(): Promise<void> {
  let uri = process.env.MONGO_URI;

  if (!uri) {
    // No external MongoDB configured — spin up an in-process instance for dev/demo
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    _memoryServer = await MongoMemoryServer.create();
    uri = _memoryServer.getUri();
    console.log('No MONGO_URI set — using in-process MongoDB (data resets on restart)');
  }

  await mongoose.connect(uri);
  console.log('MongoDB connected');
}

export async function disconnectDB(): Promise<void> {
  await mongoose.disconnect();
  await _memoryServer?.stop();
}
