import Client from 'fhir-kit-client'
import axios, { AxiosInstance } from 'axios'

export interface FhirClientConfig {
  baseUrl: string
  username?: string
  password?: string
  token?: string
  timeout?: number
}

export class FhirClient {
  private client: Client
  private axiosInstance: AxiosInstance
  private config: FhirClientConfig

  constructor(config: FhirClientConfig) {
    this.config = config
    this.axiosInstance = axios.create({
      baseURL: config.baseUrl,
      timeout: config.timeout || 30000,
      headers: {
        'Content-Type': 'application/fhir+json',
        'Accept': 'application/fhir+json',
      },
    })

    // Add authentication
    if (config.token) {
      this.axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${config.token}`
    } else if (config.username && config.password) {
      this.axiosInstance.defaults.auth = {
        username: config.username,
        password: config.password,
      }
    }

    this.client = new Client({
      baseUrl: config.baseUrl,
      customHeaders: {
        'Content-Type': 'application/fhir+json',
        'Accept': 'application/fhir+json',
      },
    })
  }

  // Patient operations
  async createPatient(patient: any): Promise<any> {
    return this.client.create({
      resourceType: 'Patient',
      body: patient,
    })
  }

  async getPatient(id: string): Promise<any> {
    return this.client.read({
      resourceType: 'Patient',
      id,
    })
  }

  async updatePatient(id: string, patient: any): Promise<any> {
    return this.client.update({
      resourceType: 'Patient',
      id,
      body: patient,
    })
  }

  async deletePatient(id: string): Promise<any> {
    return this.client.delete({
      resourceType: 'Patient',
      id,
    })
  }

  async searchPatients(params: any = {}): Promise<any> {
    return this.client.resourceSearch({
      resourceType: 'Patient',
      searchParams: params,
    })
  }

  // Observation operations
  async createObservation(observation: any): Promise<any> {
    return this.client.create({
      resourceType: 'Observation',
      body: observation,
    })
  }

  async getObservation(id: string): Promise<any> {
    return this.client.read({
      resourceType: 'Observation',
      id,
    })
  }

  async updateObservation(id: string, observation: any): Promise<any> {
    return this.client.update({
      resourceType: 'Observation',
      id,
      body: observation,
    })
  }

  async searchObservations(params: any = {}): Promise<any> {
    return this.client.resourceSearch({
      resourceType: 'Observation',
      searchParams: params,
    })
  }

  // MedicationRequest operations
  async createMedicationRequest(medicationRequest: any): Promise<any> {
    return this.client.create({
      resourceType: 'MedicationRequest',
      body: medicationRequest,
    })
  }

  async getMedicationRequest(id: string): Promise<any> {
    return this.client.read({
      resourceType: 'MedicationRequest',
      id,
    })
  }

  async updateMedicationRequest(id: string, medicationRequest: any): Promise<any> {
    return this.client.update({
      resourceType: 'MedicationRequest',
      id,
      body: medicationRequest,
    })
  }

  async searchMedicationRequests(params: any = {}): Promise<any> {
    return this.client.resourceSearch({
      resourceType: 'MedicationRequest',
      searchParams: params,
    })
  }

  // DiagnosticReport operations
  async createDiagnosticReport(diagnosticReport: any): Promise<any> {
    return this.client.create({
      resourceType: 'DiagnosticReport',
      body: diagnosticReport,
    })
  }

  async getDiagnosticReport(id: string): Promise<any> {
    return this.client.read({
      resourceType: 'DiagnosticReport',
      id,
    })
  }

  async updateDiagnosticReport(id: string, diagnosticReport: any): Promise<any> {
    return this.client.update({
      resourceType: 'DiagnosticReport',
      id,
      body: diagnosticReport,
    })
  }

  async searchDiagnosticReports(params: any = {}): Promise<any> {
    return this.client.resourceSearch({
      resourceType: 'DiagnosticReport',
      searchParams: params,
    })
  }

  // CarePlan operations
  async createCarePlan(carePlan: any): Promise<any> {
    return this.client.create({
      resourceType: 'CarePlan',
      body: carePlan,
    })
  }

  async getCarePlan(id: string): Promise<any> {
    return this.client.read({
      resourceType: 'CarePlan',
      id,
    })
  }

  async updateCarePlan(id: string, carePlan: any): Promise<any> {
    return this.client.update({
      resourceType: 'CarePlan',
      id,
      body: carePlan,
    })
  }

  async searchCarePlans(params: any = {}): Promise<any> {
    return this.client.resourceSearch({
      resourceType: 'CarePlan',
      searchParams: params,
    })
  }

  // Task operations
  async createTask(task: any): Promise<any> {
    return this.client.create({
      resourceType: 'Task',
      body: task,
    })
  }

  async getTask(id: string): Promise<any> {
    return this.client.read({
      resourceType: 'Task',
      id,
    })
  }

  async updateTask(id: string, task: any): Promise<any> {
    return this.client.update({
      resourceType: 'Task',
      id,
      body: task,
    })
  }

  async searchTasks(params: any = {}): Promise<any> {
    return this.client.resourceSearch({
      resourceType: 'Task',
      searchParams: params,
    })
  }

  // Consent operations
  async createConsent(consent: any): Promise<any> {
    return this.client.create({
      resourceType: 'Consent',
      body: consent,
    })
  }

  async getConsent(id: string): Promise<any> {
    return this.client.read({
      resourceType: 'Consent',
      id,
    })
  }

  async updateConsent(id: string, consent: any): Promise<any> {
    return this.client.update({
      resourceType: 'Consent',
      id,
      body: consent,
    })
  }

  async searchConsents(params: any = {}): Promise<any> {
    return this.client.resourceSearch({
      resourceType: 'Consent',
      searchParams: params,
    })
  }

  // Appointment operations
  async createAppointment(appointment: any): Promise<any> {
    return this.client.create({
      resourceType: 'Appointment',
      body: appointment,
    })
  }

  async getAppointment(id: string): Promise<any> {
    return this.client.read({
      resourceType: 'Appointment',
      id,
    })
  }

  async updateAppointment(id: string, appointment: any): Promise<any> {
    return this.client.update({
      resourceType: 'Appointment',
      id,
      body: appointment,
    })
  }

  async searchAppointments(params: any = {}): Promise<any> {
    return this.client.resourceSearch({
      resourceType: 'Appointment',
      searchParams: params,
    })
  }

  // Practitioner operations
  async createPractitioner(practitioner: any): Promise<any> {
    return this.client.create({
      resourceType: 'Practitioner',
      body: practitioner,
    })
  }

  async getPractitioner(id: string): Promise<any> {
    return this.client.read({
      resourceType: 'Practitioner',
      id,
    })
  }

  async updatePractitioner(id: string, practitioner: any): Promise<any> {
    return this.client.update({
      resourceType: 'Practitioner',
      id,
      body: practitioner,
    })
  }

  async searchPractitioners(params: any = {}): Promise<any> {
    return this.client.resourceSearch({
      resourceType: 'Practitioner',
      searchParams: params,
    })
  }

  // Organization operations
  async createOrganization(organization: any): Promise<any> {
    return this.client.create({
      resourceType: 'Organization',
      body: organization,
    })
  }

  async getOrganization(id: string): Promise<any> {
    return this.client.read({
      resourceType: 'Organization',
      id,
    })
  }

  async updateOrganization(id: string, organization: any): Promise<any> {
    return this.client.update({
      resourceType: 'Organization',
      id,
      body: organization,
    })
  }

  async searchOrganizations(params: any = {}): Promise<any> {
    return this.client.resourceSearch({
      resourceType: 'Organization',
      searchParams: params,
    })
  }

  // Generic operations
  async create(resourceType: string, resource: any): Promise<any> {
    return this.client.create({
      resourceType,
      body: resource,
    })
  }

  async read(resourceType: string, id: string): Promise<any> {
    return this.client.read({
      resourceType,
      id,
    })
  }

  async update(resourceType: string, id: string, resource: any): Promise<any> {
    return this.client.update({
      resourceType,
      id,
      body: resource,
    })
  }

  async delete(resourceType: string, id: string): Promise<any> {
    return this.client.delete({
      resourceType,
      id,
    })
  }

  async search(resourceType: string, params: any = {}): Promise<any> {
    return this.client.resourceSearch({
      resourceType,
      searchParams: params,
    })
  }

  // Batch operations
  async batch(bundle: any): Promise<any> {
    return this.client.batch({
      body: bundle,
    })
  }

  async transaction(bundle: any): Promise<any> {
    return this.client.transaction({
      body: bundle,
    })
  }

  // Capability statement
  async getCapabilityStatement(): Promise<any> {
    return this.client.capabilityStatement()
  }

  // History operations
  async getHistory(resourceType: string, id?: string): Promise<any> {
    return this.client.history({
      resourceType,
      id,
    })
  }

  // Get the underlying axios instance for custom requests
  getAxiosInstance(): AxiosInstance {
    return this.axiosInstance
  }
}

