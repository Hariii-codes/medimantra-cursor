import { Router, Request, Response } from 'express';
import { DatabaseManager } from '../database/database-manager';
import { Logger } from '../utils/logger';

interface MedicalRecord {
  id: string;
  fhir_id: string;
  resource_type: string;
  resource: string;
  version: number;
  created_at: string;
  updated_at: string;
}

interface ObservationRecord {
  id: string;
  fhir_id: string;
  patient_id: string;
  category: string;
  code: string;
  value: string;
  effective_date_time: string;
  created_at: string;
  updated_at: string;
}
import { v4 as uuidv4 } from 'uuid';

export class MedicalRecordController {
  private router: Router;
  private dbManager: DatabaseManager;
  private logger: Logger;

  constructor(dbManager: DatabaseManager) {
    this.router = Router();
    this.dbManager = dbManager;
    this.logger = new Logger('MedicalRecordController');
    this.setupRoutes();
  }

  private setupRoutes(): void {
    // Medical record CRUD operations
    this.router.post('/', this.createMedicalRecord.bind(this));
    this.router.get('/:recordId', this.getMedicalRecord.bind(this));
    this.router.put('/:recordId', this.updateMedicalRecord.bind(this));
    this.router.delete('/:recordId', this.deleteMedicalRecord.bind(this));
    
    // Medical record search
    this.router.get('/', this.searchMedicalRecords.bind(this));
    
    // Observation-specific operations
    this.router.post('/observations', this.createObservation.bind(this));
    this.router.get('/observations/:observationId', this.getObservation.bind(this));
    this.router.get('/observations/patient/:patientId', this.getPatientObservations.bind(this));
  }

  private async createMedicalRecord(req: Request, res: Response): Promise<void> {
    try {
      const recordData = req.body;
      
      // Validate required fields
      if (!recordData.resourceType || !recordData.resource) {
        res.status(400).json({
          success: false,
          error: 'Missing required fields: resourceType, resource',
        });
        return;
      }

      const recordId = uuidv4();
      const fhirId = recordData.resource.id || `${recordData.resourceType.toLowerCase()}-${Date.now()}`;

      // Create medical record
      const insertSQL = `
        INSERT INTO medical_records (
          id, patient_id, fhir_id, resource_type, resource, sync_status
        ) VALUES (?, ?, ?, ?, ?, ?)
      `;

      this.dbManager.getDatabase().prepare(insertSQL).run(
        recordId,
        recordData.patientId || null,
        fhirId,
        recordData.resourceType,
        JSON.stringify(recordData.resource),
        'pending'
      );

      // Log sync operation
      await this.dbManager.logSyncOperation('create', recordData.resourceType, fhirId, 'pending');

      res.status(201).json({
        success: true,
        data: {
          id: recordId,
          fhirId,
          resourceType: recordData.resourceType,
          resource: recordData.resource,
        },
      });
    } catch (error) {
      this.logger.error('Failed to create medical record:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create medical record',
      });
    }
  }

  private async getMedicalRecord(req: Request, res: Response): Promise<void> {
    try {
      const { recordId } = req.params;
      
      const selectSQL = `
        SELECT * FROM medical_records WHERE id = ?
      `;

      const record = this.dbManager.getDatabase().prepare(selectSQL).get(recordId) as MedicalRecord | undefined;
      
      if (!record) {
        res.status(404).json({
          success: false,
          error: 'Medical record not found',
        });
        return;
      }

      res.json({
        success: true,
        data: {
          id: record.id,
          fhirId: record.fhir_id,
          resourceType: record.resource_type,
          resource: JSON.parse(record.resource),
          version: record.version,
          createdAt: record.created_at,
          updatedAt: record.updated_at,
        },
      });
    } catch (error) {
      this.logger.error(`Failed to get medical record ${req.params.recordId}:`, error);
      res.status(500).json({
        success: false,
        error: 'Failed to get medical record',
      });
    }
  }

  private async updateMedicalRecord(req: Request, res: Response): Promise<void> {
    try {
      const { recordId } = req.params;
      const updateData = req.body;
      
      // Get existing record
      const selectSQL = `
        SELECT * FROM medical_records WHERE id = ?
      `;
      
      const existingRecord = this.dbManager.getDatabase().prepare(selectSQL).get(recordId) as MedicalRecord | undefined;
      if (!existingRecord) {
        res.status(404).json({
          success: false,
          error: 'Medical record not found',
        });
        return;
      }

      // Update record
      const updateSQL = `
        UPDATE medical_records 
        SET resource = ?, version = version + 1, updated_at = CURRENT_TIMESTAMP, sync_status = 'pending'
        WHERE id = ?
      `;

      this.dbManager.getDatabase().prepare(updateSQL).run(
        JSON.stringify(updateData.resource),
        recordId
      );

      // Log sync operation
      await this.dbManager.logSyncOperation('update', existingRecord.resource_type, existingRecord.fhir_id, 'pending');

      // Get updated record
      const updatedRecord = this.dbManager.getDatabase().prepare(selectSQL).get(recordId) as MedicalRecord | undefined;
      
      if (!updatedRecord) {
        res.status(500).json({
          success: false,
          error: 'Failed to retrieve updated record',
        });
        return;
      }
      
      res.json({
        success: true,
        data: {
          id: updatedRecord.id,
          fhirId: updatedRecord.fhir_id,
          resourceType: updatedRecord.resource_type,
          resource: JSON.parse(updatedRecord.resource),
          version: updatedRecord.version,
          createdAt: updatedRecord.created_at,
          updatedAt: updatedRecord.updated_at,
        },
      });
    } catch (error) {
      this.logger.error(`Failed to update medical record ${req.params.recordId}:`, error);
      res.status(500).json({
        success: false,
        error: 'Failed to update medical record',
      });
    }
  }

  private async deleteMedicalRecord(req: Request, res: Response): Promise<void> {
    try {
      const { recordId } = req.params;
      
      // Get existing record
      const selectSQL = `
        SELECT * FROM medical_records WHERE id = ?
      `;
      
      const existingRecord = this.dbManager.getDatabase().prepare(selectSQL).get(recordId) as MedicalRecord | undefined;
      if (!existingRecord) {
        res.status(404).json({
          success: false,
          error: 'Medical record not found',
        });
        return;
      }

      // Soft delete record
      const updateSQL = `
        UPDATE medical_records 
        SET is_active = 0, updated_at = CURRENT_TIMESTAMP, sync_status = 'pending'
        WHERE id = ?
      `;

      this.dbManager.getDatabase().prepare(updateSQL).run(recordId);

      // Log sync operation
      await this.dbManager.logSyncOperation('delete', existingRecord.resource_type, existingRecord.fhir_id, 'pending');
      
      res.json({
        success: true,
        message: 'Medical record deleted successfully',
      });
    } catch (error) {
      this.logger.error(`Failed to delete medical record ${req.params.recordId}:`, error);
      res.status(500).json({
        success: false,
        error: 'Failed to delete medical record',
      });
    }
  }

  private async searchMedicalRecords(req: Request, res: Response): Promise<void> {
    try {
      const { patientId, resourceType, limit = 50, offset = 0 } = req.query;
      
      let whereClause = 'WHERE is_active = 1';
      const queryParams: any[] = [];

      if (patientId) {
        whereClause += ' AND patient_id = ?';
        queryParams.push(patientId);
      }

      if (resourceType) {
        whereClause += ' AND resource_type = ?';
        queryParams.push(resourceType);
      }

      const selectSQL = `
        SELECT * FROM medical_records 
        ${whereClause}
        ORDER BY created_at DESC
        LIMIT ? OFFSET ?
      `;

      queryParams.push(parseInt(limit as string), parseInt(offset as string));

      const records = this.dbManager.getDatabase().prepare(selectSQL).all(...queryParams);
      
      const medicalRecords = records.map((record: any)=> ({
        id: record.id,
        fhirId: record.fhir_id,
        resourceType: record.resource_type,
        resource: JSON.parse(record.resource),
        version: record.version,
        createdAt: record.created_at,
        updatedAt: record.updated_at,
      }));
      
      res.json({
        success: true,
        data: medicalRecords,
      });
    } catch (error) {
      this.logger.error('Failed to search medical records:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to search medical records',
      });
    }
  }

  private async createObservation(req: Request, res: Response): Promise<void> {
    try {
      const observationData = req.body;
      
      // Validate required fields
      if (!observationData.patientId || !observationData.category || !observationData.code || !observationData.value) {
        res.status(400).json({
          success: false,
          error: 'Missing required fields: patientId, category, code, value',
        });
        return;
      }

      const observationId = uuidv4();
      const fhirId = `observation-${Date.now()}`;

      // Create observation record
      const insertSQL = `
        INSERT INTO observations (
          id, patient_id, fhir_id, category, code, value, 
          effective_date_time, sync_status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `;

      this.dbManager.getDatabase().prepare(insertSQL).run(
        observationId,
        observationData.patientId,
        fhirId,
        observationData.category,
        observationData.code,
        JSON.stringify(observationData.value),
        observationData.effectiveDateTime || new Date().toISOString(),
        'pending'
      );

      // Create FHIR Observation resource
      const fhirObservation = {
        resourceType: 'Observation',
        id: fhirId,
        status: 'final',
        category: [
          {
            coding: [
              {
                system: 'http://terminology.hl7.org/CodeSystem/observation-category',
                code: observationData.category,
                display: this.getCategoryDisplay(observationData.category),
              },
            ],
          },
        ],
        code: {
          coding: [
            {
              system: 'http://loinc.org',
              code: observationData.code,
              display: this.getCodeDisplay(observationData.code),
            },
          ],
        },
        subject: {
          reference: `Patient/${observationData.patientId}`,
        },
        effectiveDateTime: observationData.effectiveDateTime || new Date().toISOString(),
        valueQuantity: observationData.value,
      };

      await this.dbManager.createResource('Observation', fhirObservation);

      // Log sync operation
      await this.dbManager.logSyncOperation('create', 'Observation', fhirId, 'pending');

      res.status(201).json({
        success: true,
        data: {
          id: observationId,
          fhirId,
          ...observationData,
        },
      });
    } catch (error) {
      this.logger.error('Failed to create observation:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create observation',
      });
    }
  }

  private async getObservation(req: Request, res: Response): Promise<void> {
    try {
      const { observationId } = req.params;
      
      const selectSQL = `
        SELECT * FROM observations WHERE id = ?
      `;

      const observation = this.dbManager.getDatabase().prepare(selectSQL).get(observationId) as ObservationRecord | undefined;
      
      if (!observation) {
        res.status(404).json({
          success: false,
          error: 'Observation not found',
        });
        return;
      }

      res.json({
        success: true,
        data: {
          id: observation.id,
          fhirId: observation.fhir_id,
          patientId: observation.patient_id,
          category: observation.category,
          code: observation.code,
          value: JSON.parse(observation.value),
          effectiveDateTime: observation.effective_date_time,
          createdAt: observation.created_at,
        },
      });
    } catch (error) {
      this.logger.error(`Failed to get observation ${req.params.observationId}:`, error);
      res.status(500).json({
        success: false,
        error: 'Failed to get observation',
      });
    }
  }

  private async getPatientObservations(req: Request, res: Response): Promise<void> {
    try {
      const { patientId } = req.params;
      const { category, code, limit = 50, offset = 0 } = req.query;
      
      let whereClause = 'WHERE patient_id = ?';
      const queryParams: any[] = [patientId];

      if (category) {
        whereClause += ' AND category = ?';
        queryParams.push(category);
      }

      if (code) {
        whereClause += ' AND code = ?';
        queryParams.push(code);
      }

      const selectSQL = `
        SELECT * FROM observations 
        ${whereClause}
        ORDER BY effective_date_time DESC
        LIMIT ? OFFSET ?
      `;

      queryParams.push(parseInt(limit as string), parseInt(offset as string));

      const observations = this.dbManager.getDatabase().prepare(selectSQL).all(...queryParams);
      
      const formattedObservations = observations.map((obs : any) => ({
        id: obs.id,
        fhirId: obs.fhir_id,
        patientId: obs.patient_id,
        category: obs.category,
        code: obs.code,
        value: JSON.parse(obs.value),
        effectiveDateTime: obs.effective_date_time,
        createdAt: obs.created_at,
      }));
      
      res.json({
        success: true,
        data: formattedObservations,
      });
    } catch (error) {
      this.logger.error(`Failed to get observations for patient ${req.params.patientId}:`, error);
      res.status(500).json({
        success: false,
        error: 'Failed to get patient observations',
      });
    }
  }

  private getCategoryDisplay(category: string): string {
    const categoryMap: Record<string, string> = {
      'vital-signs': 'Vital Signs',
      'laboratory': 'Laboratory',
      'imaging': 'Imaging',
      'procedure': 'Procedure',
      'survey': 'Survey',
      'exam': 'Exam',
      'therapy': 'Therapy',
    };
    return categoryMap[category] || category;
  }

  private getCodeDisplay(code: string): string {
    const codeMap: Record<string, string> = {
      '33747-0': 'Blood glucose',
      '8302-2': 'Height',
      '29463-7': 'Weight',
      '8480-6': 'Systolic blood pressure',
      '8462-4': 'Diastolic blood pressure',
      '8310-5': 'Body temperature',
    };
    return codeMap[code] || code;
  }

  getRouter(): Router {
    return this.router;
  }
}

