import mongoose from 'mongoose';
import { ENV } from './env';
import { logger } from '../utils/logger';

export const connectDatabase = async (): Promise<void> => {
  mongoose.set('strictQuery', false);

  try {
    const conn = await mongoose.connect(ENV.MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
    });
    logger.info(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error: any) {
    logger.error(`MongoDB connection failed: ${error.message}`);
    if (ENV.NODE_ENV === 'development') {
      logger.info('Tip: check your MONGO_URI in .env, and that your IP is whitelisted in Atlas > Network Access.');
    }
    throw error;
  }

  mongoose.connection.on('disconnected', () => {
    logger.warn('MongoDB disconnected');
  });

  mongoose.connection.on('error', (err) => {
    logger.error(`MongoDB connection error: ${err}`);
  });
};

