import Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';
import { Logger } from '../utils/logger';
import { SyncState } from '../sync/sync-types';

export interface DatabaseConfig {
  path: string;
  enableWAL?: boolean;
  enableForeignKeys?: boolean;
}

interface PatientRecord {
  id: string;
  patient_id: string;
  user_id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  date_of_birth: string;
  gender: string;
  address: string;
  emergency_contact: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface MedicalRecord {
  id: string;
  fhir_id: string;
  resource_type: string;
  resource: string;
  version: number;
  created_at: string;
  updated_at: string;
}

export class DatabaseManager {
  private db!: Database.Database;
  private logger: Logger;
  private config: DatabaseConfig;

  constructor(config?: Partial<DatabaseConfig>) {
    this.config = {
      path: config?.path || './data/clinic-node.db',
      enableWAL: config?.enableWAL ?? true,
      enableForeignKeys: config?.enableForeignKeys ?? true,
    };
    this.logger = new Logger('DatabaseManager');
  }

  async initialize(): Promise<void> {
    try {
      // Ensure data directory exists
      const fs = require('fs-extra');
      await fs.ensureDir('./data');

      // Initialize database
      this.db = new Database(this.config.path);
      
      if (this.config.enableWAL) {
        this.db.pragma('journal_mode = WAL');
      }
      
      if (this.config.enableForeignKeys) {
        this.db.pragma('foreign_keys = ON');
      }

      // Create tables
      await this.createTables();
      
      this.logger.info('Database initialized successfully');
    } catch (error) {
      this.logger.error('Failed to initialize database:', error);
      throw error;
    }
  }

  private async createTables(): Promise<void> {
    const createTablesSQL = `
      -- Users table
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        password TEXT,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        phone TEXT,
        avatar TEXT,
        role TEXT NOT NULL DEFAULT 'PATIENT',
        is_active BOOLEAN DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        sync_status TEXT DEFAULT 'pending',
        last_sync_at DATETIME,
        server_id TEXT
      );

      -- Patients table
      CREATE TABLE IF NOT EXISTS patients (
        id TEXT PRIMARY KEY,
        user_id TEXT UNIQUE NOT NULL,
        patient_id TEXT UNIQUE NOT NULL,
        date_of_birth DATE NOT NULL,
        gender TEXT NOT NULL,
        address TEXT, -- JSON
        emergency_contact TEXT, -- JSON
        insurance_id TEXT,
        is_active BOOLEAN DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        sync_status TEXT DEFAULT 'pending',
        last_sync_at DATETIME,
        server_id TEXT,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );

      -- Doctors table
      CREATE TABLE IF NOT EXISTS doctors (
        id TEXT PRIMARY KEY,
        user_id TEXT UNIQUE NOT NULL,
        doctor_id TEXT UNIQUE NOT NULL,
        license_number TEXT NOT NULL,
        specialization TEXT NOT NULL,
        hospital_id TEXT,
        is_active BOOLEAN DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        sync_status TEXT DEFAULT 'pending',
        last_sync_at DATETIME,
        server_id TEXT,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );

      -- Medical records table
      CREATE TABLE IF NOT EXISTS medical_records (
        id TEXT PRIMARY KEY,
        patient_id TEXT NOT NULL,
        fhir_id TEXT UNIQUE NOT NULL,
        resource_type TEXT NOT NULL,
        resource TEXT NOT NULL, -- JSON
        version INTEGER DEFAULT 1,
        is_active BOOLEAN DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        sync_status TEXT DEFAULT 'pending',
        last_sync_at DATETIME,
        server_id TEXT,
        FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
      );

      -- Observations table
      CREATE TABLE IF NOT EXISTS observations (
        id TEXT PRIMARY KEY,
        patient_id TEXT NOT NULL,
        fhir_id TEXT UNIQUE NOT NULL,
        category TEXT NOT NULL,
        code TEXT NOT NULL,
        value TEXT NOT NULL, -- JSON
        effective_date_time DATETIME NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        sync_status TEXT DEFAULT 'pending',
        last_sync_at DATETIME,
        server_id TEXT,
        FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
      );

      -- Appointments table
      CREATE TABLE IF NOT EXISTS appointments (
        id TEXT PRIMARY KEY,
        patient_id TEXT NOT NULL,
        doctor_id TEXT,
        hospital_id TEXT,
        fhir_id TEXT UNIQUE NOT NULL,
        start_time DATETIME NOT NULL,
        end_time DATETIME NOT NULL,
        status TEXT DEFAULT 'scheduled',
        reason TEXT,
        notes TEXT,
        telehealth_link TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        sync_status TEXT DEFAULT 'pending',
        last_sync_at DATETIME,
        server_id TEXT,
        FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
        FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE SET NULL
      );

      -- Sync log table
      CREATE TABLE IF NOT EXISTS sync_log (
        id TEXT PRIMARY KEY,
        operation TEXT NOT NULL, -- 'create', 'update', 'delete'
        resource_type TEXT NOT NULL,
        resource_id TEXT NOT NULL,
        status TEXT NOT NULL, -- 'pending', 'synced', 'failed'
        error_message TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        synced_at DATETIME,
        retry_count INTEGER DEFAULT 0
      );

      -- Create indexes
      CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
      CREATE INDEX IF NOT EXISTS idx_users_sync_status ON users(sync_status);
      CREATE INDEX IF NOT EXISTS idx_patients_user_id ON patients(user_id);
      CREATE INDEX IF NOT EXISTS idx_patients_sync_status ON patients(sync_status);
      CREATE INDEX IF NOT EXISTS idx_doctors_user_id ON doctors(user_id);
      CREATE INDEX IF NOT EXISTS idx_doctors_sync_status ON doctors(sync_status);
      CREATE INDEX IF NOT EXISTS idx_medical_records_patient_id ON medical_records(patient_id);
      CREATE INDEX IF NOT EXISTS idx_medical_records_sync_status ON medical_records(sync_status);
      CREATE INDEX IF NOT EXISTS idx_observations_patient_id ON observations(patient_id);
      CREATE INDEX IF NOT EXISTS idx_observations_sync_status ON observations(sync_status);
      CREATE INDEX IF NOT EXISTS idx_appointments_patient_id ON appointments(patient_id);
      CREATE INDEX IF NOT EXISTS idx_appointments_sync_status ON appointments(sync_status);
      CREATE INDEX IF NOT EXISTS idx_sync_log_status ON sync_log(status);
      CREATE INDEX IF NOT EXISTS idx_sync_log_created_at ON sync_log(created_at);
    `;

    this.db.exec(createTablesSQL);
  }

  // Generic resource operations
  async createResource(resourceType: string, resource: any): Promise<any> {
    const id = uuidv4();
    const fhirId = resource.id || uuidv4();
    
    const resourceData = {
      ...resource,
      id: fhirId,
      meta: {
        ...resource.meta,
        versionId: '1',
        lastUpdated: new Date().toISOString(),
      },
    };

    const insertSQL = `
      INSERT INTO medical_records (id, patient_id, fhir_id, resource_type, resource, sync_status)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    const patientId = this.extractPatientId(resource);
    
    this.db.prepare(insertSQL).run(
      id,
      patientId,
      fhirId,
      resourceType,
      JSON.stringify(resourceData),
      'pending'
    );

    // Log sync operation
    this.logSyncOperation('create', resourceType, fhirId, 'pending');

    return resourceData;
  }

  async getResource(resourceType: string, id: string): Promise<any | null> {
    const selectSQL = `
      SELECT resource FROM medical_records 
      WHERE resource_type = ? AND fhir_id = ?
    `;

    const row = this.db.prepare(selectSQL).get(resourceType, id) as MedicalRecord | undefined;
    return row ? JSON.parse(row.resource) : null;
  }

  async updateResource(resourceType: string, id: string, resource: any): Promise<any> {
    const existingResource = await this.getResource(resourceType, id);
    if (!existingResource) {
      throw new Error(`Resource ${resourceType}/${id} not found`);
    }

    const updatedResource = {
      ...resource,
      id,
      meta: {
        ...existingResource.meta,
        versionId: (parseInt(existingResource.meta?.versionId || '1') + 1).toString(),
        lastUpdated: new Date().toISOString(),
      },
    };

    const updateSQL = `
      UPDATE medical_records 
      SET resource = ?, updated_at = CURRENT_TIMESTAMP, sync_status = 'pending'
      WHERE resource_type = ? AND fhir_id = ?
    `;

    this.db.prepare(updateSQL).run(
      JSON.stringify(updatedResource),
      resourceType,
      id
    );

    // Log sync operation
    this.logSyncOperation('update', resourceType, id, 'pending');

    return updatedResource;
  }

  async deleteResource(resourceType: string, id: string): Promise<void> {
    const deleteSQL = `
      DELETE FROM medical_records 
      WHERE resource_type = ? AND fhir_id = ?
    `;

    const result = this.db.prepare(deleteSQL).run(resourceType, id);
    if (result.changes === 0) {
      throw new Error(`Resource ${resourceType}/${id} not found`);
    }

    // Log sync operation
    this.logSyncOperation('delete', resourceType, id, 'pending');
  }

  async searchResources(resourceType: string, params: any): Promise<any> {
    let whereClause = 'WHERE resource_type = ?';
    const queryParams: any[] = [resourceType];

    // Add search parameters
    if (params.patient) {
      whereClause += ' AND patient_id = ?';
      queryParams.push(params.patient);
    }

    if (params._count) {
      const limit = parseInt(params._count as string) || 10;
      whereClause += ` LIMIT ${limit}`;
    }

    const selectSQL = `
      SELECT resource FROM medical_records 
      ${whereClause}
      ORDER BY created_at DESC
    `;

    const rows = this.db.prepare(selectSQL).all(...queryParams);
    const resources = rows.map((row : any ) => JSON.parse(row.resource));

    return {
      resourceType: 'Bundle',
      type: 'searchset',
      total: resources.length,
      entry: resources.map((resource : any) => ({
        resource,
        search: {
          mode: 'match',
        },
      })),
    };
  }

  // Patient-specific operations
  async createPatient(patientData: any): Promise<any> {
    const id = uuidv4();
    const patientId = `patient-${Date.now()}`;
    const userId = uuidv4();

    // Create user record
    const insertUserSQL = `
      INSERT INTO users (id, email, password, first_name, last_name, phone, role, sync_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    this.db.prepare(insertUserSQL).run(
      userId,
      patientData.email || '',
      patientData.password || null,
      patientData.firstName || '',
      patientData.lastName || '',
      patientData.phone || null,
      'PATIENT',
      'pending'
    );

    // Create patient record
    const insertPatientSQL = `
      INSERT INTO patients (id, user_id, patient_id, date_of_birth, gender, address, emergency_contact, sync_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    this.db.prepare(insertPatientSQL).run(
      id,
      userId,
      patientId,
      patientData.dateOfBirth,
      patientData.gender,
      JSON.stringify(patientData.address || {}),
      JSON.stringify(patientData.emergencyContact || {}),
      'pending'
    );

    // Create FHIR Patient resource
    const fhirPatient = {
      resourceType: 'Patient',
      id: patientId,
      name: [
        {
          use: 'official',
          family: patientData.lastName,
          given: [patientData.firstName],
        },
      ],
      gender: patientData.gender.toLowerCase(),
      birthDate: patientData.dateOfBirth,
      active: true,
    };

    await this.createResource('Patient', fhirPatient);

    return {
      id,
      patientId,
      userId,
      ...patientData,
    };
  }

  async getPatient(patientId: string): Promise<any | null> {
    const selectSQL = `
      SELECT p.*, u.email, u.first_name, u.last_name, u.phone
      FROM patients p
      JOIN users u ON p.user_id = u.id
      WHERE p.patient_id = ?
    `;

    const row = this.db.prepare(selectSQL).get(patientId) as PatientRecord | undefined;
    return row ? {
      id: row.id,
      patientId: row.patient_id,
      userId: row.user_id,
      email: row.email,
      firstName: row.first_name,
      lastName: row.last_name,
      phone: row.phone,
      dateOfBirth: row.date_of_birth,
      gender: row.gender,
      address: JSON.parse(row.address || '{}'),
      emergencyContact: JSON.parse(row.emergency_contact || '{}'),
      isActive: row.is_active,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    } : null;
  }

  // Sync operations
  async getPendingSyncItems(): Promise<any[]> {
    const selectSQL = `
      SELECT * FROM sync_log 
      WHERE status = 'pending' 
      ORDER BY created_at ASC
    `;

    return this.db.prepare(selectSQL).all();
  }

  async updateSyncStatus(resourceType: string, resourceId: string, status: SyncState, errorMessage?: string): Promise<void> {
    const updateSQL = `
      UPDATE sync_log 
      SET status = ?, error_message = ?, synced_at = CURRENT_TIMESTAMP
      WHERE resource_type = ? AND resource_id = ?
    `;

    this.db.prepare(updateSQL).run(status, errorMessage || null, resourceType, resourceId);
  }

  async logSyncOperation(operation: string, resourceType: string, resourceId: string, status: SyncState, errorMessage?: string): Promise<void> {
    const insertSQL = `
      INSERT INTO sync_log (id, operation, resource_type, resource_id, status, error_message)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    this.db.prepare(insertSQL).run(
      uuidv4(),
      operation,
      resourceType,
      resourceId,
      status,
      errorMessage || null
    );
  }

  // Utility methods
  private extractPatientId(resource: any): string | null {
    if (resource.subject?.reference) {
      const match = resource.subject.reference.match(/Patient\/(.+)/);
      return match ? match[1] : null;
    }
    return null;
  }

  async close(): Promise<void> {
    if (this.db) {
      this.db.close();
    }
  }

  getDatabase(): Database.Database {
    return this.db;
  }
}

