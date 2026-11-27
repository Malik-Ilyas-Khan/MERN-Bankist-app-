
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import app from './app.js';

dotenv.config({ path: './configue.env' });

const DB = process.env.DATABASE.replace(
  '<PASSWORD>',
  process.env.DATABASE_PASSWORD
);

const PORT = process.env.PORT || 8000;

const startServer = async () => {
  try {
    await mongoose.connect(DB);

    console.log('MongoDB connected successfully');

    const server = app.listen(PORT, () => {
      console.log(`Bankist API server running on port ${PORT}`);
    });

    process.on('unhandledRejection', (err) => {
      console.log(err.name, err.message);
      console.log('UNHANDLED REJECTION: Shutting down...');

      server.close(() => {
        process.exit(1);
      });
    });

  } catch (err) {
    console.error('Server startup failed:', err.message);
    process.exit(1);
  }
};

process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION:', err);
  process.exit(1);
});

startServer();
