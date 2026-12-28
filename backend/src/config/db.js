import mongoose from 'mongoose';

export async function connectDB(uri) {
  await mongoose.connect(uri);

  const { host, name } = mongoose.connection;
  console.log(`MongoDB connected: ${host}/${name}`);

  return mongoose.connection;
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
