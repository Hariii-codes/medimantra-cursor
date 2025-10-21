import { format, parseISO } from 'date-fns'
import { v4 as uuidv4 } from 'uuid'

export interface PatientData {
  id?: string
  patientId: string
  firstName: string
  lastName: string
  dateOfBirth: string
  gender: 'MALE' | 'FEMALE' | 'OTHER' | 'UNKNOWN'
  phone?: string
  email?: string
  address?: any
  emergencyContact?: any
}

export interface ObservationData {
  id?: string
  patientId: string
  category: string
  code: string
  value: any
  effectiveDateTime: string
  status?: string
}

export interface MedicationData {
  id?: string
  patientId: string
  medication: any
  status: string
  authoredOn?: string
}

export interface DiagnosticReportData {
  id?: string
  patientId: string
  category: string
  code: string
  result: any
  effectiveDateTime: string
  status?: string
}

export interface CarePlanData {
  id?: string
  patientId: string
  doctorId?: string
  title: string
  description?: string
  status: string
  startDate: string
  endDate?: string
}

export interface TaskData {
  id?: string
  carePlanId?: string
  patientId: string
  title: string
  description?: string
  status: string
  priority?: string
  dueDate?: string
}

export interface ConsentData {
  id?: string
  patientId: string
  purpose: string
  granted: boolean
  grantedAt?: string
  revokedAt?: string
  expiresAt?: string
}

export interface AppointmentData {
  id?: string
  patientId: string
  doctorId?: string
  hospitalId?: string
  startTime: string
  endTime: string
  status: string
  reason?: string
  notes?: string
}

export class FhirMapper {
  // Patient mapping
  static mapToFhirPatient(data: PatientData): any {
    const fhirId = data.id || uuidv4()
    
    return {
      resourceType: 'Patient',
      id: fhirId,
      identifier: [
        {
          use: 'usual',
          system: 'https://medimantra.com/patient-id',
          value: data.patientId,
        },
      ],
      name: [
        {
          use: 'official',
          family: data.lastName,
          given: [data.firstName],
        },
      ],
      gender: data.gender.toLowerCase(),
      birthDate: data.dateOfBirth,
      telecom: [
        ...(data.phone ? [{
          system: 'phone',
          value: data.phone,
          use: 'mobile',
        }] : []),
        ...(data.email ? [{
          system: 'email',
          value: data.email,
          use: 'home',
        }] : []),
      ],
      address: data.address ? [data.address] : undefined,
      contact: data.emergencyContact ? [data.emergencyContact] : undefined,
      active: true,
    }
  }

  static mapFromFhirPatient(fhirPatient: any): PatientData {
    const name = fhirPatient.name?.[0]
    const identifier = fhirPatient.identifier?.find((id: any) => 
      id.system === 'https://medimantra.com/patient-id'
    )

    return {
      id: fhirPatient.id,
      patientId: identifier?.value || fhirPatient.id,
      firstName: name?.given?.[0] || '',
      lastName: name?.family || '',
      dateOfBirth: fhirPatient.birthDate || '',
      gender: (fhirPatient.gender?.toUpperCase() as any) || 'UNKNOWN',
      phone: fhirPatient.telecom?.find((t: any) => t.system === 'phone')?.value,
      email: fhirPatient.telecom?.find((t: any) => t.system === 'email')?.value,
      address: fhirPatient.address?.[0],
      emergencyContact: fhirPatient.contact?.[0],
    }
  }

  // Observation mapping
  static mapToFhirObservation(data: ObservationData): any {
    const fhirId = data.id || uuidv4()
    
    return {
      resourceType: 'Observation',
      id: fhirId,
      status: data.status || 'final',
      category: [
        {
          coding: [
            {
              system: 'http://terminology.hl7.org/CodeSystem/observation-category',
              code: data.category,
              display: this.getCategoryDisplay(data.category),
            },
          ],
        },
      ],
      code: {
        coding: [
          {
            system: 'http://loinc.org',
            code: data.code,
            display: this.getCodeDisplay(data.code),
          },
        ],
      },
      subject: {
        reference: `Patient/${data.patientId}`,
      },
      effectiveDateTime: data.effectiveDateTime,
      valueQuantity: data.value,
    }
  }

  static mapFromFhirObservation(fhirObservation: any): ObservationData {
    return {
      id: fhirObservation.id,
      patientId: fhirObservation.subject?.reference?.replace('Patient/', '') || '',
      category: fhirObservation.category?.[0]?.coding?.[0]?.code || '',
      code: fhirObservation.code?.coding?.[0]?.code || '',
      value: fhirObservation.valueQuantity || fhirObservation.valueCodeableConcept,
      effectiveDateTime: fhirObservation.effectiveDateTime || '',
      status: fhirObservation.status,
    }
  }

  // MedicationRequest mapping
  static mapToFhirMedicationRequest(data: MedicationData): any {
    const fhirId = data.id || uuidv4()
    
    return {
      resourceType: 'MedicationRequest',
      id: fhirId,
      status: data.status,
      intent: 'order',
      medicationCodeableConcept: data.medication,
      subject: {
        reference: `Patient/${data.patientId}`,
      },
      authoredOn: data.authoredOn || new Date().toISOString(),
    }
  }

  static mapFromFhirMedicationRequest(fhirMedicationRequest: any): MedicationData {
    return {
      id: fhirMedicationRequest.id,
      patientId: fhirMedicationRequest.subject?.reference?.replace('Patient/', '') || '',
      medication: fhirMedicationRequest.medicationCodeableConcept,
      status: fhirMedicationRequest.status,
      authoredOn: fhirMedicationRequest.authoredOn,
    }
  }

  // DiagnosticReport mapping
  static mapToFhirDiagnosticReport(data: DiagnosticReportData): any {
    const fhirId = data.id || uuidv4()
    
    return {
      resourceType: 'DiagnosticReport',
      id: fhirId,
      status: data.status || 'final',
      category: [
        {
          coding: [
            {
              system: 'http://terminology.hl7.org/CodeSystem/v2-0074',
              code: data.category,
              display: this.getCategoryDisplay(data.category),
            },
          ],
        },
      ],
      code: {
        coding: [
          {
            system: 'http://loinc.org',
            code: data.code,
            display: this.getCodeDisplay(data.code),
          },
        ],
      },
      subject: {
        reference: `Patient/${data.patientId}`,
      },
      effectiveDateTime: data.effectiveDateTime,
      result: data.result,
    }
  }

  static mapFromFhirDiagnosticReport(fhirDiagnosticReport: any): DiagnosticReportData {
    return {
      id: fhirDiagnosticReport.id,
      patientId: fhirDiagnosticReport.subject?.reference?.replace('Patient/', '') || '',
      category: fhirDiagnosticReport.category?.[0]?.coding?.[0]?.code || '',
      code: fhirDiagnosticReport.code?.coding?.[0]?.code || '',
      result: fhirDiagnosticReport.result,
      effectiveDateTime: fhirDiagnosticReport.effectiveDateTime || '',
      status: fhirDiagnosticReport.status,
    }
  }

  // CarePlan mapping
  static mapToFhirCarePlan(data: CarePlanData): any {
    const fhirId = data.id || uuidv4()
    
    return {
      resourceType: 'CarePlan',
      id: fhirId,
      status: data.status,
      intent: 'plan',
      title: data.title,
      description: data.description,
      subject: {
        reference: `Patient/${data.patientId}`,
      },
      author: data.doctorId ? {
        reference: `Practitioner/${data.doctorId}`,
      } : undefined,
      period: {
        start: data.startDate,
        end: data.endDate,
      },
    }
  }

  static mapFromFhirCarePlan(fhirCarePlan: any): CarePlanData {
    return {
      id: fhirCarePlan.id,
      patientId: fhirCarePlan.subject?.reference?.replace('Patient/', '') || '',
      doctorId: fhirCarePlan.author?.reference?.replace('Practitioner/', ''),
      title: fhirCarePlan.title || '',
      description: fhirCarePlan.description,
      status: fhirCarePlan.status,
      startDate: fhirCarePlan.period?.start || '',
      endDate: fhirCarePlan.period?.end,
    }
  }

  // Task mapping
  static mapToFhirTask(data: TaskData): any {
    const fhirId = data.id || uuidv4()
    
    return {
      resourceType: 'Task',
      id: fhirId,
      status: data.status,
      intent: 'order',
      description: data.description,
      for: {
        reference: `Patient/${data.patientId}`,
      },
      partOf: data.carePlanId ? {
        reference: `CarePlan/${data.carePlanId}`,
      } : undefined,
      priority: data.priority || 'routine',
      executionPeriod: data.dueDate ? {
        start: data.dueDate,
      } : undefined,
    }
  }

  static mapFromFhirTask(fhirTask: any): TaskData {
    return {
      id: fhirTask.id,
      carePlanId: fhirTask.partOf?.reference?.replace('CarePlan/', ''),
      patientId: fhirTask.for?.reference?.replace('Patient/', '') || '',
      title: fhirTask.description || '',
      description: fhirTask.description,
      status: fhirTask.status,
      priority: fhirTask.priority,
      dueDate: fhirTask.executionPeriod?.start,
    }
  }

  // Consent mapping
  static mapToFhirConsent(data: ConsentData): any {
    const fhirId = data.id || uuidv4()
    
    return {
      resourceType: 'Consent',
      id: fhirId,
      status: data.granted ? 'active' : 'inactive',
      scope: {
        coding: [
          {
            system: 'http://terminology.hl7.org/CodeSystem/consentscope',
            code: 'patient-privacy',
            display: 'Patient Privacy',
          },
        ],
      },
      category: [
        {
          coding: [
            {
              system: 'http://terminology.hl7.org/CodeSystem/consentcategorycodes',
              code: data.purpose,
              display: this.getPurposeDisplay(data.purpose),
            },
          ],
        },
      ],
      patient: {
        reference: `Patient/${data.patientId}`,
      },
      dateTime: data.grantedAt || new Date().toISOString(),
      period: data.expiresAt ? {
        end: data.expiresAt,
      } : undefined,
    }
  }

  static mapFromFhirConsent(fhirConsent: any): ConsentData {
    return {
      id: fhirConsent.id,
      patientId: fhirConsent.patient?.reference?.replace('Patient/', '') || '',
      purpose: fhirConsent.category?.[0]?.coding?.[0]?.code || '',
      granted: fhirConsent.status === 'active',
      grantedAt: fhirConsent.dateTime,
      revokedAt: fhirConsent.status === 'inactive' ? fhirConsent.dateTime : undefined,
      expiresAt: fhirConsent.period?.end,
    }
  }

  // Appointment mapping
  static mapToFhirAppointment(data: AppointmentData): any {
    const fhirId = data.id || uuidv4()
    
    return {
      resourceType: 'Appointment',
      id: fhirId,
      status: data.status,
      serviceCategory: [
        {
          coding: [
            {
              system: 'http://terminology.hl7.org/CodeSystem/service-category',
              code: 'general',
              display: 'General',
            },
          ],
        },
      ],
      start: data.startTime,
      end: data.endTime,
      participant: [
        {
          actor: {
            reference: `Patient/${data.patientId}`,
          },
          status: 'accepted',
        },
        ...(data.doctorId ? [{
          actor: {
            reference: `Practitioner/${data.doctorId}`,
          },
          status: 'accepted',
        }] : []),
        ...(data.hospitalId ? [{
          actor: {
            reference: `Organization/${data.hospitalId}`,
          },
          status: 'accepted',
        }] : []),
      ],
      reasonCode: data.reason ? [
        {
          text: data.reason,
        },
      ] : undefined,
      description: data.notes,
    }
  }

  static mapFromFhirAppointment(fhirAppointment: any): AppointmentData {
    const patientParticipant = fhirAppointment.participant?.find((p: any) => 
      p.actor?.reference?.startsWith('Patient/')
    )
    const doctorParticipant = fhirAppointment.participant?.find((p: any) => 
      p.actor?.reference?.startsWith('Practitioner/')
    )
    const hospitalParticipant = fhirAppointment.participant?.find((p: any) => 
      p.actor?.reference?.startsWith('Organization/')
    )

    return {
      id: fhirAppointment.id,
      patientId: patientParticipant?.actor?.reference?.replace('Patient/', '') || '',
      doctorId: doctorParticipant?.actor?.reference?.replace('Practitioner/', ''),
      hospitalId: hospitalParticipant?.actor?.reference?.replace('Organization/', ''),
      startTime: fhirAppointment.start || '',
      endTime: fhirAppointment.end || '',
      status: fhirAppointment.status,
      reason: fhirAppointment.reasonCode?.[0]?.text,
      notes: fhirAppointment.description,
    }
  }

  // Helper methods
  private static getCategoryDisplay(category: string): string {
    const categoryMap: Record<string, string> = {
      'vital-signs': 'Vital Signs',
      'laboratory': 'Laboratory',
      'imaging': 'Imaging',
      'procedure': 'Procedure',
      'survey': 'Survey',
      'exam': 'Exam',
      'therapy': 'Therapy',
    }
    return categoryMap[category] || category
  }

  private static getCodeDisplay(code: string): string {
    const codeMap: Record<string, string> = {
      '33747-0': 'Blood glucose',
      '8302-2': 'Height',
      '29463-7': 'Weight',
      '8480-6': 'Systolic blood pressure',
      '8462-4': 'Diastolic blood pressure',
      '8310-5': 'Body temperature',
    }
    return codeMap[code] || code
  }

  private static getPurposeDisplay(purpose: string): string {
    const purposeMap: Record<string, string> = {
      'treatment': 'Treatment',
      'research': 'Research',
      'marketing': 'Marketing',
      'analytics': 'Analytics',
    }
    return purposeMap[purpose] || purpose
  }
}

