import express, { Express, Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import compression from 'compression';
import cors from 'cors';
import { DatabaseManager } from './database/database-manager';
import { SyncManager } from './sync/sync-manager';
import { PatientController } from './controllers/patient-controller';
import { AppointmentController } from './controllers/appointment-controller';
import { MedicalRecordController } from './controllers/medical-record-controller';
import { SyncController } from './controllers/sync-controller';
import { Logger } from './utils/logger';

export class ClinicNodeServer {
  private app: Express;
  private dbManager: DatabaseManager;
  private syncManager: SyncManager;
  private logger: Logger;

  constructor(app: Express, dbManager: DatabaseManager, syncManager: SyncManager) {
    this.app = app;
    this.dbManager = dbManager;
    this.syncManager = syncManager;
    this.logger = new Logger('ClinicNodeServer');
  }

  async initialize(): Promise<void> {
    // Middleware
    this.app.use(helmet());
    this.app.use(compression());
    this.app.use(cors());
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true }));

    // Request logging
    this.app.use((req: Request, res: Response, next: NextFunction) => {
      this.logger.info(`${req.method} ${req.path}`, {
        ip: req.ip,
        userAgent: req.get('User-Agent'),
      });
      next();
    });

    // Health check endpoint
    this.app.get('/health', (req: Request, res: Response) => {
      res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        version: process.env.npm_package_version || '1.0.0',
        offline: true,
      });
    });

    // Simple authentication endpoints for demo purposes
    this.app.post('/auth/login', (req: Request, res: Response) => {
      const { email, password } = req.body;
      
      // Simple demo authentication - accept any email/password for now
      if (email && password) {
        res.json({
          success: true,
          user: {
            id: 'demo-user-1',
            email: email,
            firstName: 'Demo',
            lastName: 'User',
            role: 'DOCTOR'
          },
          access_token: 'demo-token-' + Date.now()
        });
      } else {
        res.status(400).json({
          success: false,
          error: 'Email and password are required'
        });
      }
    });

    // Auth me endpoint for token validation
    this.app.get('/auth/me', (req: Request, res: Response) => {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
          success: false,
          error: 'No token provided'
        });
      }

      const token = authHeader.substring(7);
      
      // Simple demo validation - accept any token that starts with 'demo-token-'
      if (token.startsWith('demo-token-')) {
        res.json({
          success: true,
          user: {
            id: 'demo-user-1',
            email: 'demo@example.com',
            firstName: 'Demo',
            lastName: 'User',
            role: 'DOCTOR'
          }
        });
      } else {
        res.status(401).json({
          success: false,
          error: 'Invalid token'
        });
      }
    });

    this.app.post('/auth/register', (req: Request, res: Response) => {
      const { email, password, firstName, lastName } = req.body;
      
      if (email && password && firstName && lastName) {
        res.json({
          success: true,
          user: {
            id: 'demo-user-' + Date.now(),
            email: email,
            firstName: firstName,
            lastName: lastName,
            role: 'DOCTOR'
          },
          access_token: 'demo-token-' + Date.now()
        });
      } else {
        res.status(400).json({
          success: false,
          error: 'All fields are required'
        });
      }
    });

    this.app.get('/auth/me', (req: Request, res: Response) => {
      // Simple demo user info
      res.json({
        success: true,
        user: {
          id: 'demo-user-1',
          email: 'demo@clinic.com',
          firstName: 'Demo',
          lastName: 'User',
          role: 'DOCTOR'
        }
      });
    });

    // Initialize controllers
    const patientController = new PatientController(this.dbManager);
    const appointmentController = new AppointmentController(this.dbManager);
    const medicalRecordController = new MedicalRecordController(this.dbManager);
    const syncController = new SyncController(this.syncManager);

    // API routes
    this.app.use('/api/v1/patients', patientController.getRouter());
    this.app.use('/api/v1/appointments', appointmentController.getRouter());
    this.app.use('/api/v1/medical-records', medicalRecordController.getRouter());
    this.app.use('/api/v1/sync', syncController.getRouter());

    // FHIR endpoints
    this.app.use('/fhir', this.createFhirRouter());

    // Error handling middleware
    this.app.use((error: any, req: Request, res: Response, next: NextFunction) => {
      this.logger.error('Unhandled error:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong',
      });
    });

    // 404 handler
    this.app.use('*', (req: Request, res: Response) => {
      res.status(404).json({
        error: 'Not found',
        message: `Route ${req.originalUrl} not found`,
      });
    });
  }

  private createFhirRouter() {
    const router = express.Router();

    // FHIR metadata
    router.get('/metadata', (req: Request, res: Response) => {
      res.json({
        resourceType: 'CapabilityStatement',
        id: 'clinic-node-fhir',
        status: 'active',
        date: new Date().toISOString(),
        publisher: 'MediMantra Clinic Node',
        kind: 'instance',
        fhirVersion: '4.0.1',
        format: ['application/fhir+json'],
        rest: [
          {
            mode: 'server',
            resource: [
              {
                type: 'Patient',
                interaction: [
                  { code: 'read' },
                  { code: 'search-type' },
                  { code: 'create' },
                  { code: 'update' },
                ],
              },
              {
                type: 'Observation',
                interaction: [
                  { code: 'read' },
                  { code: 'search-type' },
                  { code: 'create' },
                  { code: 'update' },
                ],
              },
              {
                type: 'Appointment',
                interaction: [
                  { code: 'read' },
                  { code: 'search-type' },
                  { code: 'create' },
                  { code: 'update' },
                ],
              },
            ],
          },
        ],
      });
    });

    // Generic FHIR resource handler
    router.all('/:resourceType/:id?', async (req: Request, res: Response) => {
      try {
        const { resourceType, id } = req.params;
        const method = req.method;

        switch (method) {
          case 'GET':
            if (id) {
              // Read resource
              const resource = await this.dbManager.getResource(resourceType, id);
              if (!resource) {
                return res.status(404).json({
                  resourceType: 'OperationOutcome',
                  issue: [
                    {
                      severity: 'error',
                      code: 'not-found',
                      diagnostics: `Resource ${resourceType}/${id} not found`,
                    },
                  ],
                });
              }
              res.json(resource);
            } else {
              // Search resources
              const results = await this.dbManager.searchResources(resourceType, req.query);
              res.json(results);
            }
            break;

          case 'POST':
            // Create resource
            const createdResource = await this.dbManager.createResource(resourceType, req.body);
            res.status(201).json(createdResource);
            break;

          case 'PUT':
            if (!id) {
              return res.status(400).json({
                resourceType: 'OperationOutcome',
                issue: [
                  {
                    severity: 'error',
                    code: 'invalid',
                    diagnostics: 'ID required for PUT operation',
                  },
                ],
              });
            }
            // Update resource
            const updatedResource = await this.dbManager.updateResource(resourceType, id, req.body);
            res.json(updatedResource);
            break;

          case 'DELETE':
            if (!id) {
              return res.status(400).json({
                resourceType: 'OperationOutcome',
                issue: [
                  {
                    severity: 'error',
                    code: 'invalid',
                    diagnostics: 'ID required for DELETE operation',
                  },
                ],
              });
            }
            // Delete resource
            await this.dbManager.deleteResource(resourceType, id);
            res.status(204).send();
            break;

          default:
            res.status(405).json({
              resourceType: 'OperationOutcome',
              issue: [
                {
                  severity: 'error',
                  code: 'not-supported',
                  diagnostics: `Method ${method} not supported`,
                },
              ],
            });
        }
      } catch (error) {
        this.logger.error('FHIR operation error:', error);
        res.status(500).json({
          resourceType: 'OperationOutcome',
          issue: [
            {
              severity: 'error',
              code: 'exception',
              diagnostics: error instanceof Error ? error.message : 'Unknown error',
            },
          ],
        });
      }
    });

    return router;
  }
}

