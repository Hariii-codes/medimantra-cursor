import { Router, Request, Response } from 'express';
import { DatabaseManager } from '../database/database-manager';
import { Logger } from '../utils/logger';

export class PatientController {
  private router: Router;
  private dbManager: DatabaseManager;
  private logger: Logger;

  constructor(dbManager: DatabaseManager) {
    this.router = Router();
    this.dbManager = dbManager;
    this.logger = new Logger('PatientController');
    this.setupRoutes();
  }

  private setupRoutes(): void {
    // Patient CRUD operations
    this.router.post('/', this.createPatient.bind(this));
    this.router.get('/:patientId', this.getPatient.bind(this));
    this.router.put('/:patientId', this.updatePatient.bind(this));
    this.router.delete('/:patientId', this.deletePatient.bind(this));
    
    // Patient search
    this.router.get('/', this.searchPatients.bind(this));
    
    // Patient medical records
    this.router.get('/:patientId/medical-records', this.getPatientMedicalRecords.bind(this));
    this.router.get('/:patientId/observations', this.getPatientObservations.bind(this));
    this.router.get('/:patientId/appointments', this.getPatientAppointments.bind(this));
  }

  private async createPatient(req: Request, res: Response): Promise<void> {
    try {
      const patientData = req.body;
      
      // Validate required fields
      if (!patientData.firstName || !patientData.lastName || !patientData.dateOfBirth || !patientData.gender) {
        res.status(400).json({
          success: false,
          error: 'Missing required fields: firstName, lastName, dateOfBirth, gender',
        });
        return;
      }

      const patient = await this.dbManager.createPatient(patientData);
      
      res.status(201).json({
        success: true,
        data: patient,
      });
    } catch (error) {
      this.logger.error('Failed to create patient:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create patient',
      });
    }
  }

  private async getPatient(req: Request, res: Response): Promise<void> {
    try {
      const { patientId } = req.params;
      const patient = await this.dbManager.getPatient(patientId);
      
      if (!patient) {
        res.status(404).json({
          success: false,
          error: 'Patient not found',
        });
        return;
      }

      res.json({
        success: true,
        data: patient,
      });
    } catch (error) {
      this.logger.error(`Failed to get patient ${req.params.patientId}:`, error);
      res.status(500).json({
        success: false,
        error: 'Failed to get patient',
      });
    }
  }

  private async updatePatient(req: Request, res: Response): Promise<void> {
    try {
      const { patientId } = req.params;
      const updateData = req.body;
      
      // Get existing patient
      const existingPatient = await this.dbManager.getPatient(patientId);
      if (!existingPatient) {
        res.status(404).json({
          success: false,
          error: 'Patient not found',
        });
        return;
      }

      // Update patient in database
      const updateSQL = `
        UPDATE patients 
        SET first_name = ?, last_name = ?, phone = ?, address = ?, emergency_contact = ?, updated_at = CURRENT_TIMESTAMP, sync_status = 'pending'
        WHERE patient_id = ?
      `;

      this.dbManager.getDatabase().prepare(updateSQL).run(
        updateData.firstName || existingPatient.firstName,
        updateData.lastName || existingPatient.lastName,
        updateData.phone || existingPatient.phone,
        JSON.stringify(updateData.address || existingPatient.address),
        JSON.stringify(updateData.emergencyContact || existingPatient.emergencyContact),
        patientId
      );

      // Update user record
      const updateUserSQL = `
        UPDATE users 
        SET first_name = ?, last_name = ?, phone = ?, updated_at = CURRENT_TIMESTAMP, sync_status = 'pending'
        WHERE id = ?
      `;

      this.dbManager.getDatabase().prepare(updateUserSQL).run(
        updateData.firstName || existingPatient.firstName,
        updateData.lastName || existingPatient.lastName,
        updateData.phone || existingPatient.phone,
        existingPatient.userId
      );

      // Log sync operation
      await this.dbManager.logSyncOperation('update', 'Patient', patientId, 'pending');

      // Get updated patient
      const updatedPatient = await this.dbManager.getPatient(patientId);
      
      res.json({
        success: true,
        data: updatedPatient,
      });
    } catch (error) {
      this.logger.error(`Failed to update patient ${req.params.patientId}:`, error);
      res.status(500).json({
        success: false,
        error: 'Failed to update patient',
      });
    }
  }

  private async deletePatient(req: Request, res: Response): Promise<void> {
    try {
      const { patientId } = req.params;
      
      // Check if patient exists
      const existingPatient = await this.dbManager.getPatient(patientId);
      if (!existingPatient) {
        res.status(404).json({
          success: false,
          error: 'Patient not found',
        });
        return;
      }

      // Soft delete patient
      const updateSQL = `
        UPDATE patients 
        SET is_active = 0, updated_at = CURRENT_TIMESTAMP, sync_status = 'pending'
        WHERE patient_id = ?
      `;

      this.dbManager.getDatabase().prepare(updateSQL).run(patientId);

      // Log sync operation
      await this.dbManager.logSyncOperation('delete', 'Patient', patientId, 'pending');
      
      res.json({
        success: true,
        message: 'Patient deleted successfully',
      });
    } catch (error) {
      this.logger.error(`Failed to delete patient ${req.params.patientId}:`, error);
      res.status(500).json({
        success: false,
        error: 'Failed to delete patient',
      });
    }
  }

  private async searchPatients(req: Request, res: Response): Promise<void> {
    try {
      const { name, email, phone } = req.query;
      
      let whereClause = 'WHERE p.is_active = 1';
      const queryParams: any[] = [];

      if (name) {
        whereClause += ' AND (p.first_name LIKE ? OR p.last_name LIKE ?)';
        queryParams.push(`%${name}%`, `%${name}%`);
      }

      if (email) {
        whereClause += ' AND u.email LIKE ?';
        queryParams.push(`%${email}%`);
      }

      if (phone) {
        whereClause += ' AND u.phone LIKE ?';
        queryParams.push(`%${phone}%`);
      }

      const selectSQL = `
        SELECT p.*, u.email, u.first_name, u.last_name, u.phone
        FROM patients p
        JOIN users u ON p.user_id = u.id
        ${whereClause}
        ORDER BY p.created_at DESC
      `;

      const patients = this.dbManager.getDatabase().prepare(selectSQL).all(...queryParams);
      
      res.json({
        success: true,
        data: patients,
      });
    } catch (error) {
      this.logger.error('Failed to search patients:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to search patients',
      });
    }
  }

  private async getPatientMedicalRecords(req: Request, res: Response): Promise<void> {
    try {
      const { patientId } = req.params;
      
      const selectSQL = `
        SELECT resource FROM medical_records 
        WHERE patient_id = ? AND is_active = 1
        ORDER BY created_at DESC
      `;

      const records = this.dbManager.getDatabase().prepare(selectSQL).all(patientId);
      const medicalRecords = records.map((record : any)=> JSON.parse(record.resource));
      
      res.json({
        success: true,
        data: medicalRecords,
      });
    } catch (error) {
      this.logger.error(`Failed to get medical records for patient ${req.params.patientId}:`, error);
      res.status(500).json({
        success: false,
        error: 'Failed to get medical records',
      });
    }
  }

  private async getPatientObservations(req: Request, res: Response): Promise<void> {
    try {
      const { patientId } = req.params;
      
      const selectSQL = `
        SELECT * FROM observations 
        WHERE patient_id = ?
        ORDER BY effective_date_time DESC
      `;

      const observations = this.dbManager.getDatabase().prepare(selectSQL).all(patientId);
      
      res.json({
        success: true,
        data: observations,
      });
    } catch (error) {
      this.logger.error(`Failed to get observations for patient ${req.params.patientId}:`, error);
      res.status(500).json({
        success: false,
        error: 'Failed to get observations',
      });
    }
  }

  private async getPatientAppointments(req: Request, res: Response): Promise<void> {
    try {
      const { patientId } = req.params;
      
      const selectSQL = `
        SELECT a.*, d.first_name as doctor_first_name, d.last_name as doctor_last_name
        FROM appointments a
        LEFT JOIN doctors d ON a.doctor_id = d.id
        WHERE a.patient_id = ?
        ORDER BY a.start_time DESC
      `;

      const appointments = this.dbManager.getDatabase().prepare(selectSQL).all(patientId);
      
      res.json({
        success: true,
        data: appointments,
      });
    } catch (error) {
      this.logger.error(`Failed to get appointments for patient ${req.params.patientId}:`, error);
      res.status(500).json({
        success: false,
        error: 'Failed to get appointments',
      });
    }
  }

  getRouter(): Router {
    return this.router;
  }
}

