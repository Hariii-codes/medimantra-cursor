import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import { config } from 'dotenv';
import { ClinicNodeServer } from './server';
import { SyncManager } from './sync/sync-manager';
import { DatabaseManager } from './database/database-manager';
import { Logger } from './utils/logger';

// Load environment variables
config();

const logger = new Logger('ClinicNode');

async function startClinicNode() {
  try {
    logger.info('Starting MediMantra Clinic Node...');

    // Initialize database
    const dbManager = new DatabaseManager();
    await dbManager.initialize();
    logger.info('Database initialized successfully');

    // Initialize sync manager
    const syncManager = new SyncManager(dbManager);
    await syncManager.initialize();
    logger.info('Sync manager initialized successfully');

    // Start sync scheduler
    syncManager.startScheduler();
    logger.info('Sync scheduler started');

    // Initialize and start server
    const app = express();
    const server = new ClinicNodeServer(app, dbManager, syncManager);
    
    await server.initialize();
    const port = process.env.PORT || 3002;
    
    app.listen(port, () => {
      logger.info(`Clinic Node running on port ${port}`);
      logger.info('Offline mode: Ready to serve patients');
    });

    // Graceful shutdown
    process.on('SIGINT', async () => {
      logger.info('Shutting down clinic node...');
      await syncManager.stopScheduler();
      await dbManager.close();
      process.exit(0);
    });

    process.on('SIGTERM', async () => {
      logger.info('Shutting down clinic node...');
      await syncManager.stopScheduler();
      await dbManager.close();
      process.exit(0);
    });

  } catch (error) {
    logger.error('Failed to start clinic node:', error);
    process.exit(1);
  }
}

// Start the clinic node
startClinicNode();

