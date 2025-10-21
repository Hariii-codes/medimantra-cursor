import { Router, Request, Response } from 'express';
import { DatabaseManager } from '../database/database-manager';
import { Logger } from '../utils/logger';
import { v4 as uuidv4 } from 'uuid';

// Interfaces
interface Appointment {
  id: string;
  patient_id: string;
  doctor_id?: string | null;
  hospital_id?: string | null;
  fhir_id: string;
  start_time: string;
  end_time: string;
  status: string;
  reason?: string | null;
  notes?: string | null;
  telehealth_link?: string | null;
  sync_status?: string;
  created_at?: string;
  updated_at?: string;
}

export class AppointmentController {
  private router: Router;
  private dbManager: DatabaseManager;
  private logger: Logger;

  constructor(dbManager: DatabaseManager) {
    this.router = Router();
    this.dbManager = dbManager;
    this.logger = new Logger('AppointmentController');
    this.setupRoutes();
  }

  private setupRoutes(): void {
    this.router.post('/', this.createAppointment.bind(this));
    this.router.get('/:appointmentId', this.getAppointment.bind(this));
    this.router.put('/:appointmentId', this.updateAppointment.bind(this));
    this.router.delete('/:appointmentId', this.deleteAppointment.bind(this));
    this.router.get('/', this.searchAppointments.bind(this));
    this.router.patch('/:appointmentId/status', this.updateAppointmentStatus.bind(this));
    this.router.patch('/:appointmentId/confirm', this.confirmAppointment.bind(this));
    this.router.patch('/:appointmentId/cancel', this.cancelAppointment.bind(this));
  }

  private async createAppointment(req: Request, res: Response): Promise<Response> {
    try {
      const appointmentData: Partial<Appointment> = req.body;

      if (!appointmentData.patient_id || !appointmentData.start_time || !appointmentData.end_time) {
        return res.status(400).json({
          success: false,
          error: 'Missing required fields: patient_id, start_time, end_time',
        });
      }

      const appointmentId = uuidv4();
      const fhirId = `appointment-${Date.now()}`;

      const insertSQL = `
        INSERT INTO appointments (
          id, patient_id, doctor_id, hospital_id, fhir_id, 
          start_time, end_time, status, reason, notes, 
          telehealth_link, sync_status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      this.dbManager.getDatabase().prepare(insertSQL).run(
        appointmentId,
        appointmentData.patient_id,
        appointmentData.doctor_id || null,
        appointmentData.hospital_id || null,
        fhirId,
        appointmentData.start_time,
        appointmentData.end_time,
        appointmentData.status || 'scheduled',
        appointmentData.reason || null,
        appointmentData.notes || null,
        appointmentData.telehealth_link || null,
        'pending'
      );

      const fhirAppointment = {
        resourceType: 'Appointment',
        id: fhirId,
        status: appointmentData.status || 'scheduled',
        start: appointmentData.start_time,
        end: appointmentData.end_time,
        participant: [
          {
            actor: { reference: `Patient/${appointmentData.patient_id}` },
            status: 'accepted',
          },
          ...(appointmentData.doctor_id ? [{
            actor: { reference: `Practitioner/${appointmentData.doctor_id}` },
            status: 'accepted',
          }] : []),
        ],
        reasonCode: appointmentData.reason ? [{ text: appointmentData.reason }] : undefined,
        description: appointmentData.notes,
      };

      await this.dbManager.createResource('Appointment', fhirAppointment);
      await this.dbManager.logSyncOperation('create', 'Appointment', fhirId, 'pending');

      return res.status(201).json({
        success: true,
        data: { id: appointmentId, fhirId, ...appointmentData },
      });
    } catch (error) {
      this.logger.error('Failed to create appointment:', error);
      return res.status(500).json({ success: false, error: 'Failed to create appointment' });
    }
  }

  private async getAppointment(req: Request, res: Response): Promise<Response> {
    try {
      const { appointmentId } = req.params;
      const selectSQL = `
        SELECT a.*, p.first_name as patient_first_name, p.last_name as patient_last_name,
               d.first_name as doctor_first_name, d.last_name as doctor_last_name
        FROM appointments a
        LEFT JOIN patients p ON a.patient_id = p.id
        LEFT JOIN doctors d ON a.doctor_id = d.id
        WHERE a.id = ?
      `;
      const appointment = this.dbManager.getDatabase().prepare(selectSQL).get(appointmentId) as Appointment;

      if (!appointment) {
        return res.status(404).json({ success: false, error: 'Appointment not found' });
      }

      return res.json({ success: true, data: appointment });
    } catch (error) {
      this.logger.error(`Failed to get appointment ${req.params.appointmentId}:`, error);
      return res.status(500).json({ success: false, error: 'Failed to get appointment' });
    }
  }

  private async updateAppointment(req: Request, res: Response): Promise<Response> {
    try {
      const { appointmentId } = req.params;
      const updateData: Partial<Appointment> = req.body;

      const selectSQL = `SELECT * FROM appointments WHERE id = ?`;
      const existingAppointment = this.dbManager.getDatabase().prepare(selectSQL).get(appointmentId) as Appointment;

      if (!existingAppointment) {
        return res.status(404).json({ success: false, error: 'Appointment not found' });
      }

      const updateSQL = `
        UPDATE appointments 
        SET start_time = ?, end_time = ?, status = ?, reason = ?, notes = ?, 
            telehealth_link = ?, updated_at = CURRENT_TIMESTAMP, sync_status = 'pending'
        WHERE id = ?
      `;

      this.dbManager.getDatabase().prepare(updateSQL).run(
        updateData.start_time || existingAppointment.start_time,
        updateData.end_time || existingAppointment.end_time,
        updateData.status || existingAppointment.status,
        updateData.reason || existingAppointment.reason,
        updateData.notes || existingAppointment.notes,
        updateData.telehealth_link || existingAppointment.telehealth_link,
        appointmentId
      );

      await this.dbManager.logSyncOperation('update', 'Appointment', existingAppointment.fhir_id, 'pending');
      const updatedAppointment = this.dbManager.getDatabase().prepare(selectSQL).get(appointmentId) as Appointment;

      return res.json({ success: true, data: updatedAppointment });
    } catch (error) {
      this.logger.error(`Failed to update appointment ${req.params.appointmentId}:`, error);
      return res.status(500).json({ success: false, error: 'Failed to update appointment' });
    }
  }

  private async deleteAppointment(req: Request, res: Response): Promise<Response> {
    try {
      const { appointmentId } = req.params;
      const selectSQL = `SELECT * FROM appointments WHERE id = ?`;
      const existingAppointment = this.dbManager.getDatabase().prepare(selectSQL).get(appointmentId) as Appointment;

      if (!existingAppointment) {
        return res.status(404).json({ success: false, error: 'Appointment not found' });
      }

      const updateSQL = `
        UPDATE appointments 
        SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP, sync_status = 'pending'
        WHERE id = ?
      `;
      this.dbManager.getDatabase().prepare(updateSQL).run(appointmentId);

      await this.dbManager.logSyncOperation('delete', 'Appointment', existingAppointment.fhir_id, 'pending');

      return res.json({ success: true, message: 'Appointment cancelled successfully' });
    } catch (error) {
      this.logger.error(`Failed to delete appointment ${req.params.appointmentId}:`, error);
      return res.status(500).json({ success: false, error: 'Failed to delete appointment' });
    }
  }

  private async searchAppointments(req: Request, res: Response): Promise<Response> {
    try {
      const { patientId, doctorId, status, startDate, endDate } = req.query;
      let whereClause = 'WHERE 1=1';
      const queryParams: any[] = [];

      if (patientId) { whereClause += ' AND a.patient_id = ?'; queryParams.push(patientId); }
      if (doctorId) { whereClause += ' AND a.doctor_id = ?'; queryParams.push(doctorId); }
      if (status) { whereClause += ' AND a.status = ?'; queryParams.push(status); }
      if (startDate) { whereClause += ' AND a.start_time >= ?'; queryParams.push(startDate); }
      if (endDate) { whereClause += ' AND a.start_time <= ?'; queryParams.push(endDate); }

      const selectSQL = `
        SELECT a.*, p.first_name as patient_first_name, p.last_name as patient_last_name,
               d.first_name as doctor_first_name, d.last_name as doctor_last_name
        FROM appointments a
        LEFT JOIN patients p ON a.patient_id = p.id
        LEFT JOIN doctors d ON a.doctor_id = d.id
        ${whereClause}
        ORDER BY a.start_time DESC
      `;

      const appointments = this.dbManager.getDatabase().prepare(selectSQL).all(...queryParams) as Appointment[];

      return res.json({ success: true, data: appointments });
    } catch (error) {
      this.logger.error('Failed to search appointments:', error);
      return res.status(500).json({ success: false, error: 'Failed to search appointments' });
    }
  }

  private async updateAppointmentStatus(req: Request, res: Response): Promise<Response> {
    try {
      const { appointmentId } = req.params;
      const { status } = req.body;

      if (!status) return res.status(400).json({ success: false, error: 'Status is required' });

      const validStatuses = ['scheduled', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ success: false, error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
      }

      const updateSQL = `
        UPDATE appointments 
        SET status = ?, updated_at = CURRENT_TIMESTAMP, sync_status = 'pending'
        WHERE id = ?
      `;
      const result = this.dbManager.getDatabase().prepare(updateSQL).run(status, appointmentId);

      if (result.changes === 0) return res.status(404).json({ success: false, error: 'Appointment not found' });

      const selectSQL = `SELECT fhir_id FROM appointments WHERE id = ?`;
      const appointment = this.dbManager.getDatabase().prepare(selectSQL).get(appointmentId) as Appointment;
      if (appointment) await this.dbManager.logSyncOperation('update', 'Appointment', appointment.fhir_id, 'pending');

      return res.json({ success: true, message: `Appointment status updated to ${status}` });
    } catch (error) {
      this.logger.error(`Failed to update appointment status ${req.params.appointmentId}:`, error);
      return res.status(500).json({ success: false, error: 'Failed to update appointment status' });
    }
  }

  private async confirmAppointment(req: Request, res: Response): Promise<Response> {
    try {
      const { appointmentId } = req.params;
      const updateSQL = `
        UPDATE appointments 
        SET status = 'confirmed', updated_at = CURRENT_TIMESTAMP, sync_status = 'pending'
        WHERE id = ?
      `;
      const result = this.dbManager.getDatabase().prepare(updateSQL).run(appointmentId);
      if (result.changes === 0) return res.status(404).json({ success: false, error: 'Appointment not found' });

      const selectSQL = `SELECT fhir_id FROM appointments WHERE id = ?`;
      const appointment = this.dbManager.getDatabase().prepare(selectSQL).get(appointmentId) as Appointment;
      if (appointment) await this.dbManager.logSyncOperation('update', 'Appointment', appointment.fhir_id, 'pending');

      return res.json({ success: true, message: 'Appointment confirmed successfully' });
    } catch (error) {
      this.logger.error(`Failed to confirm appointment ${req.params.appointmentId}:`, error);
      return res.status(500).json({ success: false, error: 'Failed to confirm appointment' });
    }
  }

  private async cancelAppointment(req: Request, res: Response): Promise<Response> {
    try {
      const { appointmentId } = req.params;
      const { reason } = req.body;

      const updateSQL = `
        UPDATE appointments 
        SET status = 'cancelled', reason = ?, updated_at = CURRENT_TIMESTAMP, sync_status = 'pending'
        WHERE id = ?
      `;
      const result = this.dbManager.getDatabase().prepare(updateSQL).run(reason || 'Cancelled by user', appointmentId);
      if (result.changes === 0) return res.status(404).json({ success: false, error: 'Appointment not found' });

      const selectSQL = `SELECT fhir_id FROM appointments WHERE id = ?`;
      const appointment = this.dbManager.getDatabase().prepare(selectSQL).get(appointmentId) as Appointment;
      if (appointment) await this.dbManager.logSyncOperation('update', 'Appointment', appointment.fhir_id, 'pending');

      return res.json({ success: true, message: 'Appointment cancelled successfully' });
    } catch (error) {
      this.logger.error(`Failed to cancel appointment ${req.params.appointmentId}:`, error);
      return res.status(500).json({ success: false, error: 'Failed to cancel appointment' });
    }
  }

  getRouter(): Router {
    return this.router;
  }
}
