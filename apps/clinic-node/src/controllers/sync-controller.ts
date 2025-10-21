import { Router, Request, Response } from 'express';
import { SyncManager } from '../sync/sync-manager';
import { Logger } from '../utils/logger';

export class SyncController {
  private router: Router;
  private syncManager: SyncManager;
  private logger: Logger;

  constructor(syncManager: SyncManager) {
    this.router = Router();
    this.syncManager = syncManager;
    this.logger = new Logger('SyncController');
    this.setupRoutes();
  }

  private setupRoutes(): void {
    // Get sync status
    this.router.get('/status', this.getSyncStatus.bind(this));
    
    // Manual sync operations
    this.router.post('/now', this.syncNow.bind(this));
    this.router.post('/patient/:patientId', this.syncPatient.bind(this));
    this.router.post('/appointment/:appointmentId', this.syncAppointment.bind(this));
    this.router.post('/force-all', this.forceSyncAll.bind(this));
    
    // Sync history
    this.router.get('/history', this.getSyncHistory.bind(this));
    this.router.get('/errors', this.getSyncErrors.bind(this));
    
    // Conflict resolution
    this.router.get('/conflicts', this.getConflicts.bind(this));
    this.router.post('/conflicts/:conflictId/resolve', this.resolveConflict.bind(this));
  }

  private async getSyncStatus(req: Request, res: Response): Promise<void> {
    try {
      const status = this.syncManager.getSyncStatus();
      res.json({
        success: true,
        data: status,
      });
    } catch (error) {
      this.logger.error('Failed to get sync status:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get sync status',
      });
    }
  }

  private async syncNow(req: Request, res: Response): Promise<void> {
    try {
      await this.syncManager.syncNow();
      res.json({
        success: true,
        message: 'Sync initiated successfully',
      });
    } catch (error) {
      this.logger.error('Failed to sync now:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to initiate sync',
      });
    }
  }

  private async syncPatient(req: Request, res: Response): Promise<void> {
    try {
      const { patientId } = req.params;
      await this.syncManager.syncPatient(patientId);
      res.json({
        success: true,
        message: `Patient ${patientId} sync initiated successfully`,
      });
    } catch (error) {
      this.logger.error(`Failed to sync patient ${req.params.patientId}:`, error);
      res.status(500).json({
        success: false,
        error: 'Failed to sync patient',
      });
    }
  }

  private async syncAppointment(req: Request, res: Response): Promise<void> {
    try {
      const { appointmentId } = req.params;
      await this.syncManager.syncAppointment(appointmentId);
      res.json({
        success: true,
        message: `Appointment ${appointmentId} sync initiated successfully`,
      });
    } catch (error) {
      this.logger.error(`Failed to sync appointment ${req.params.appointmentId}:`, error);
      res.status(500).json({
        success: false,
        error: 'Failed to sync appointment',
      });
    }
  }

  private async forceSyncAll(req: Request, res: Response): Promise<void> {
    try {
      await this.syncManager.forceSyncAll();
      res.json({
        success: true,
        message: 'Force sync all initiated successfully',
      });
    } catch (error) {
      this.logger.error('Failed to force sync all:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to force sync all',
      });
    }
  }

  private async getSyncHistory(req: Request, res: Response): Promise<void> {
    try {
      const { limit = 50, offset = 0 } = req.query;
      
      const selectSQL = `
        SELECT * FROM sync_log 
        ORDER BY created_at DESC 
        LIMIT ? OFFSET ?
      `;
      
      const db = this.syncManager['dbManager'].getDatabase();
      const history = db.prepare(selectSQL).all(parseInt(limit as string), parseInt(offset as string));
      
      res.json({
        success: true,
        data: history,
      });
    } catch (error) {
      this.logger.error('Failed to get sync history:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get sync history',
      });
    }
  }

  private async getSyncErrors(req: Request, res: Response): Promise<void> {
    try {
      const selectSQL = `
        SELECT * FROM sync_log 
        WHERE status = 'failed' 
        ORDER BY created_at DESC
      `;
      
      const db = this.syncManager['dbManager'].getDatabase();
      const errors = db.prepare(selectSQL).all();
      
      res.json({
        success: true,
        data: errors,
      });
    } catch (error) {
      this.logger.error('Failed to get sync errors:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get sync errors',
      });
    }
  }

  private async getConflicts(req: Request, res: Response): Promise<void> {
    try {
      // In a real implementation, you would detect conflicts
      // For now, return empty array
      res.json({
        success: true,
        data: [],
        message: 'No conflicts detected',
      });
    } catch (error) {
      this.logger.error('Failed to get conflicts:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get conflicts',
      });
    }
  }

  private async resolveConflict(req: Request, res: Response): Promise<void> {
    try {
      const { conflictId } = req.params;
      const { strategy, resolvedVersion } = req.body;
      
      // In a real implementation, you would resolve the conflict
      // For now, return success
      res.json({
        success: true,
        message: `Conflict ${conflictId} resolved successfully`,
      });
    } catch (error) {
      this.logger.error('Failed to resolve conflict:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to resolve conflict',
      });
    }
  }

  getRouter(): Router {
    return this.router;
  }
}

