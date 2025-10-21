export type SyncState = 'pending' | 'synced' | 'failed';

export interface SyncItem {
  id: string;
  operation: 'create' | 'update' | 'delete';
  resourceType: string;
  resourceId: string;
  status: SyncState;
  errorMessage?: string;
  createdAt: Date;
  syncedAt?: Date;
  retryCount: number;
}

export interface SyncConfig {
  serverUrl: string;
  apiKey: string;
  syncInterval: string;
  maxRetries: number;
  batchSize: number;
}

export interface SyncStatusInfo {
  isOnline: boolean;
  lastSync: Date | null;
  pendingItems: number;
  failedItems: number;
}

export interface ConflictResolution {
  strategy: 'local' | 'remote' | 'merge' | 'manual';
  localVersion: any;
  remoteVersion: any;
  resolvedVersion?: any;
}

export interface SyncError {
  code: string;
  message: string;
  resourceType: string;
  resourceId: string;
  timestamp: Date;
  retryable: boolean;
}
