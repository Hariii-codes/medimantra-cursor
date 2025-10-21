import axios, { AxiosInstance } from 'axios';
import * as cron from 'node-cron';
import { DatabaseManager } from '../database/database-manager';
import { Logger } from '../utils/logger';
import { SyncState } from './sync-types';

interface AppointmentRecord {
  id: string;
  fhir_id: string;
  patient_id: string;
  practitioner_id: string;
  start_time: string;
  end_time: string;
  status: string;
  description: string;
  created_at: string;
  updated_at: string;
}

interface CountResult {
  count: number;
}

interface LastSyncResult {
  last_sync: string;
}

export interface SyncConfig {
  serverUrl: string;
  apiKey: string;
  syncInterval: string; // Cron expression
  maxRetries: number;
  batchSize: number;
}

export class SyncManager {
  private dbManager: DatabaseManager;
  private httpClient: AxiosInstance;
  private config: SyncConfig;
  private logger: Logger;
  private syncTask: cron.ScheduledTask | null = null;
  private isOnline: boolean = false;

  constructor(dbManager: DatabaseManager, config?: Partial<SyncConfig>) {
    this.dbManager = dbManager;
    this.config = {
      serverUrl: process.env.SERVER_URL || 'http://localhost:3001',
      apiKey: process.env.API_KEY || '',
      syncInterval: process.env.SYNC_INTERVAL || '*/5 * * * *', // Every 5 minutes
      maxRetries: parseInt(process.env.MAX_RETRIES || '3'),
      batchSize: parseInt(process.env.BATCH_SIZE || '10'),
      ...config,
    };
    this.logger = new Logger('SyncManager');
    
    this.httpClient = axios.create({
      baseURL: this.config.serverUrl,
      timeout: 30000,
      headers: {
        'Authorization': `Bearer ${this.config.apiKey}`,
        'Content-Type': 'application/json',
      },
    });
  }

  async initialize(): Promise<void> {
    try {
      // Test connectivity
      await this.testConnectivity();
      this.logger.info('Sync manager initialized successfully');
    } catch (error) {
      this.logger.warn('Failed to connect to server, running in offline mode:', error);
    }
  }

  startScheduler(): void {
    if (this.syncTask) {
      this.logger.warn('Sync scheduler is already running');
      return;
    }

    this.syncTask = cron.schedule(this.config.syncInterval, async () => {
      await this.performSync();
    });

    this.logger.info(`Sync scheduler started with interval: ${this.config.syncInterval}`);
  }

  async stopScheduler(): Promise<void> {
    if (this.syncTask) {
      this.syncTask.stop();
      this.syncTask = null;
      this.logger.info('Sync scheduler stopped');
    }
  }

  async performSync(): Promise<void> {
    try {
      // Check connectivity
      await this.testConnectivity();
      
      if (!this.isOnline) {
        this.logger.info('Server is offline, skipping sync');
        return;
      }

      this.logger.info('Starting sync process...');

      // Get pending sync items
      const pendingItems = await this.dbManager.getPendingSyncItems();
      
      if (pendingItems.length === 0) {
        this.logger.info('No pending sync items');
        return;
      }

      this.logger.info(`Found ${pendingItems.length} pending sync items`);

      // Process items in batches
      const batches = this.chunkArray(pendingItems, this.config.batchSize);
      
      for (const batch of batches) {
        await this.processBatch(batch);
      }

      this.logger.info('Sync process completed');
    } catch (error) {
      this.logger.error('Sync process failed:', error);
    }
  }

  private async processBatch(items: any[]): Promise<void> {
    for (const item of items) {
      try {
        await this.syncItem(item);
      } catch (error) {
        this.logger.error(`Failed to sync item ${item.id}:`, error);
        await this.handleSyncError(item, error);
      }
    }
  }

  private async syncItem(item: any): Promise<void> {
    const { operation, resource_type, resource_id } = item;

    try {
      switch (operation) {
        case 'create':
          await this.syncCreate(resource_type, resource_id);
          break;
        case 'update':
          await this.syncUpdate(resource_type, resource_id);
          break;
        case 'delete':
          await this.syncDelete(resource_type, resource_id);
          break;
        default:
          throw new Error(`Unknown operation: ${operation}`);
      }

      await this.dbManager.updateSyncStatus(resource_type, resource_id, 'synced');
      this.logger.info(`Successfully synced ${operation} ${resource_type}/${resource_id}`);
    } catch (error) {
      throw error;
    }
  }

  private async syncCreate(resourceType: string, resourceId: string): Promise<void> {
    // Get the resource from local database
    const resource = await this.dbManager.getResource(resourceType, resourceId);
    if (!resource) {
      throw new Error(`Resource ${resourceType}/${resourceId} not found locally`);
    }

    // Send to server
    const response = await this.httpClient.post(`/api/v1/${resourceType.toLowerCase()}s`, resource);
    
    // Update local record with server ID
    if (response.data.id) {
      await this.updateLocalServerId(resourceType, resourceId, response.data.id);
    }
  }

  private async syncUpdate(resourceType: string, resourceId: string): Promise<void> {
    // Get the resource from local database
    const resource = await this.dbManager.getResource(resourceType, resourceId);
    if (!resource) {
      throw new Error(`Resource ${resourceType}/${resourceId} not found locally`);
    }

    // Send to server
    await this.httpClient.put(`/api/v1/${resourceType.toLowerCase()}s/${resourceId}`, resource);
  }

  private async syncDelete(resourceType: string, resourceId: string): Promise<void> {
    // Send delete request to server
    await this.httpClient.delete(`/api/v1/${resourceType.toLowerCase()}s/${resourceId}`);
  }

  private async updateLocalServerId(resourceType: string, localId: string, serverId: string): Promise<void> {
    const updateSQL = `
      UPDATE medical_records 
      SET server_id = ? 
      WHERE resource_type = ? AND fhir_id = ?
    `;

    this.dbManager.getDatabase().prepare(updateSQL).run(serverId, resourceType, localId);
  }

  private async handleSyncError(item: any, error: any): Promise<void> {
    const retryCount = item.retry_count || 0;
    
    if (retryCount >= this.config.maxRetries) {
      this.logger.error(`Max retries exceeded for item ${item.id}, marking as failed`);
      await this.dbManager.updateSyncStatus(
        item.resource_type,
        item.resource_id,
        'failed',
        error.message
      );
    } else {
      // Increment retry count
      const updateSQL = `
        UPDATE sync_log 
        SET retry_count = retry_count + 1 
        WHERE id = ?
      `;
      
      this.dbManager.getDatabase().prepare(updateSQL).run(item.id);
      
      this.logger.warn(`Sync failed for item ${item.id}, will retry (attempt ${retryCount + 1}/${this.config.maxRetries})`);
    }
  }

  private async testConnectivity(): Promise<void> {
    try {
      const response = await this.httpClient.get('/health', { timeout: 5000 });
      this.isOnline = response.status === 200;
    } catch (error) {
      this.isOnline = false;
      throw error;
    }
  }

  private chunkArray<T>(array: T[], size: number): T[][] {
    const chunks: T[][] = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  }

  // Manual sync methods
  async syncNow(): Promise<void> {
    this.logger.info('Manual sync requested');
    await this.performSync();
  }

  async syncPatient(patientId: string): Promise<void> {
    const patient = await this.dbManager.getPatient(patientId);
    if (!patient) {
      throw new Error(`Patient ${patientId} not found`);
    }

    // Sync patient data
    await this.syncItem({
      operation: 'create',
      resource_type: 'Patient',
      resource_id: patientId,
    });
  }

  async syncAppointment(appointmentId: string): Promise<void> {
    // Get appointment from local database
    const selectSQL = `
      SELECT * FROM appointments WHERE id = ?
    `;
    
    const appointment = this.dbManager.getDatabase().prepare(selectSQL).get(appointmentId) as AppointmentRecord | undefined;
    if (!appointment) {
      throw new Error(`Appointment ${appointmentId} not found`);
    }

    // Sync appointment
    await this.syncItem({
      operation: 'create',
      resource_type: 'Appointment',
      resource_id: appointment.fhir_id,
    });
  }

  // Status methods
  getSyncStatus(): {
    isOnline: boolean;
    lastSync: Date | null;
    pendingItems: number;
    failedItems: number;
  } {
    const pendingItems = (this.dbManager.getDatabase()
      .prepare('SELECT COUNT(*) as count FROM sync_log WHERE status = ?')
      .get('pending') as CountResult | undefined)?.count || 0;

    const failedItems = (this.dbManager.getDatabase()
      .prepare('SELECT COUNT(*) as count FROM sync_log WHERE status = ?')
      .get('failed') as CountResult | undefined)?.count || 0;

    const lastSync = (this.dbManager.getDatabase()
      .prepare('SELECT MAX(synced_at) as last_sync FROM sync_log WHERE status = ?')
      .get('synced') as LastSyncResult | undefined)?.last_sync;

    return {
      isOnline: this.isOnline,
      lastSync: lastSync ? new Date(lastSync) : null,
      pendingItems,
      failedItems,
    };
  }

  // Force sync all data
  async forceSyncAll(): Promise<void> {
    this.logger.info('Force sync all data requested');
    
    // Reset all sync statuses to pending
    const resetSQL = `
      UPDATE sync_log 
      SET status = 'pending', retry_count = 0, error_message = NULL
      WHERE status = 'failed'
    `;
    
    this.dbManager.getDatabase().prepare(resetSQL).run();
    
    // Perform sync
    await this.performSync();
  }
}

